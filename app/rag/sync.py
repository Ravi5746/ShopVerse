"""
MongoDB → Qdrant Sync Pipeline
Fetches ALL products from Node.js backend and ingests them into Qdrant.
Uses the new /get-all endpoint for efficient bulk fetching.
"""
import logging
import httpx
from typing import Optional
from qdrant_client.models import PointStruct
from db.qdrant import qdrant_client, COLLECTION
from rag.embedder import embed, build_embedding_text
from config.settings import settings
import uuid

logger = logging.getLogger(__name__)


def _point_id(product_id: str) -> str:
    """Deterministic UUID5 for idempotent upserts."""
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"shopverse:product:{product_id}"))


async def fetch_all_products_from_server(
    include_unpublished: bool = False
) -> dict:
    """
    Fetch ALL products from Node.js backend using /get-all endpoint.
    Returns: {"data": [...], "totalCount": N}
    """
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{settings.NODE_API_BASE_URL}/api/product/get-all",
            json={"includeUnpublished": include_unpublished},
            timeout=60.0,
        )
        response.raise_for_status()
        return response.json()


def _prepare_ingest_payload(product: dict) -> dict:
    """Transform MongoDB product to ingest format."""
    return {
        "_id": product.get("_id") or product.get("product_id"),
        "name": product.get("name", ""),
        "category": (
            product.get("category", [{}])[0].get("name")
            if isinstance(product.get("category"), list) and product.get("category")
            else product.get("category", "")
        ),
        "subCategory": (
            product.get("subCategory", [{}])[0].get("name")
            if isinstance(product.get("subCategory"), list) and product.get("subCategory")
            else product.get("subCategory", "")
        ),
        "price": float(product.get("price", 0)),
        "discount": float(product.get("discount", 0)),
        "stock": int(product.get("stock", 0)),
        "unit": product.get("unit", ""),
        "images": product.get("image", []),
        "description": product.get("description", ""),
        "publish": product.get("publish", True),
    }


def ingest_single_product(payload: dict) -> dict:
    """Ingest a single product into Qdrant."""
    product_id = payload.get("_id")
    if not product_id:
        return {"status": "error", "message": "Missing product_id"}

    point_id = _point_id(product_id)

    # Unpublish — delete from Qdrant
    if payload.get("publish") is False:
        try:
            qdrant_client.delete(
                collection_name=COLLECTION,
                points_selector=[point_id],
            )
            logger.info(f"Deleted product {product_id}")
            return {"status": "deleted", "product_id": product_id}
        except Exception as e:
            logger.error(f"Failed to delete {product_id}: {e}")
            return {"status": "error", "product_id": product_id, "message": str(e)}

    # Compute effective price
    price = payload.get("price", 0)
    discount = payload.get("discount", 0)
    effective_price = round(price * (1 - discount / 100), 2) if discount else price

    try:
        # Build embedding text
        enriched = {**payload, "effective_price": effective_price}
        text = build_embedding_text(enriched)
        vector = embed(text)

        # Build metadata
        metadata = {
            "product_id": product_id,
            "name": payload.get("name", ""),
            "category": payload.get("category", ""),
            "subCategory": payload.get("subCategory", ""),
            "price": price,
            "effective_price": effective_price,
            "discount": discount,
            "unit": payload.get("unit", ""),
            "stock": payload.get("stock", 0),
            "image": (payload.get("images") or [""])[0],
            "product_url": f"/product/{product_id}",
            "description": payload.get("description", "")[:300],
        }

        # Upsert into Qdrant
        qdrant_client.upsert(
            collection_name=COLLECTION,
            points=[PointStruct(id=point_id, vector=vector, payload=metadata)],
        )

        logger.info(f"Upserted {product_id}")
        return {"status": "upserted", "product_id": product_id}

    except Exception as e:
        logger.error(f"Failed to ingest {product_id}: {e}")
        return {"status": "error", "product_id": product_id, "message": str(e)}


async def sync_all_products(include_unpublished: bool = False) -> dict:
    """
    Full pipeline: fetch ALL products from MongoDB and sync to Qdrant.
    
    Args:
        include_unpublished: Include unpublished products (default: False)
    
    Returns:
        Summary stats
    """
    stats = {
        "total_fetched": 0,
        "total_upserted": 0,
        "total_deleted": 0,
        "total_errors": 0,
    }

    try:
        logger.info(f"Fetching all products (includeUnpublished={include_unpublished})...")
        result = await fetch_all_products_from_server(include_unpublished=include_unpublished)

        products = result.get("data", [])
        total_count = result.get("totalCount", 0)

        if not products:
            logger.info("No products to sync")
            return stats

        stats["total_fetched"] = len(products)
        logger.info(f"Fetched {stats['total_fetched']} products from MongoDB")

        # Ingest each product
        for idx, product in enumerate(products, 1):
            try:
                payload = _prepare_ingest_payload(product)
                ingest_result = ingest_single_product(payload)

                if ingest_result["status"] == "upserted":
                    stats["total_upserted"] += 1
                elif ingest_result["status"] == "deleted":
                    stats["total_deleted"] += 1
                elif ingest_result["status"] == "error":
                    stats["total_errors"] += 1

                # Log progress every 50 products
                if idx % 50 == 0:
                    logger.info(
                        f"Progress: {idx}/{stats['total_fetched']} | "
                        f"Upserted: {stats['total_upserted']}, "
                        f"Deleted: {stats['total_deleted']}, "
                        f"Errors: {stats['total_errors']}"
                    )

            except Exception as e:
                logger.error(f"Error ingesting product {product.get('_id')}: {e}")
                stats["total_errors"] += 1

        logger.info(
            f"Sync complete: "
            f"Total={stats['total_fetched']}, "
            f"Upserted={stats['total_upserted']}, "
            f"Deleted={stats['total_deleted']}, "
            f"Errors={stats['total_errors']}"
        )

        return stats

    except Exception as e:
        logger.error(f"Sync failed: {e}")
        stats["total_errors"] += 1
        raise
