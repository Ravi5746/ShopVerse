"""
POST /embed/ingest — receives a product payload from Node.js webhook,
embeds it, and upserts into Qdrant.

POST /embed/sync — bulk ingest from MongoDB via Node.js backend

Auth: X-Service-Token header must match INTERNAL_SERVICE_TOKEN env var.
"""
import uuid
import logging
from fastapi import APIRouter, HTTPException, Header, Depends
from qdrant_client.models import PointStruct
from db.qdrant import qdrant_client, COLLECTION
from rag.embedder import embed, build_embedding_text
from rag.sync import sync_all_products
from config.settings import settings

router = APIRouter()
logger = logging.getLogger(__name__)


def _point_id(product_id: str) -> str:
    """Deterministic uuid5 — ensures upsert idempotency (GAP-4)."""
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"shopverse:product:{product_id}"))


def verify_service_token(x_service_token: str = Header(...)):
    if x_service_token != settings.INTERNAL_SERVICE_TOKEN:
        raise HTTPException(status_code=403, detail="Invalid service token")


@router.post("/embed/ingest")
async def ingest(payload: dict, _=Depends(verify_service_token)):
    """
    Upsert a single product into Qdrant.
    Also handles unpublish (soft delete) if publish=false.
    """
    product_id = payload.get("_id") or payload.get("product_id")
    if not product_id:
        raise HTTPException(status_code=422, detail="Missing _id or product_id")

    point_id = _point_id(product_id)

    # Unpublish — delete from Qdrant
    if payload.get("publish") is False:
        qdrant_client.delete(
            collection_name=COLLECTION,
            points_selector=[point_id],
        )
        logger.info(f"Deleted product {product_id} from Qdrant")
        return {"status": "deleted", "product_id": product_id}

    # Compute effective price
    price = float(payload.get("price", 0))
    discount = float(payload.get("discount", 0))
    effective_price = round(price * (1 - discount / 100), 2) if discount else price

    # Build embedding text
    enriched = {**payload, "effective_price": effective_price}
    text = build_embedding_text(enriched)
    vector = embed(text)

    # Build metadata (stored in Qdrant payload, returned to frontend)
    metadata = {
        "product_id":     product_id,
        "name":           payload.get("name", ""),
        "category":       payload.get("category", ""),
        "subCategory":    payload.get("subCategory", ""),
        "price":          price,
        "effective_price": effective_price,
        "discount":       discount,
        "unit":           payload.get("unit", ""),
        "stock":          int(payload.get("stock", 0)),
        "image":          (payload.get("images") or [""])[0],
        "product_url":    f"/product/{product_id}",
        "description":    payload.get("description", "")[:300],
    }

    # Upsert into Qdrant (upsert = insert or update)
    qdrant_client.upsert(
        collection_name=COLLECTION,
        points=[PointStruct(id=point_id, vector=vector, payload=metadata)],
    )

    logger.info(f"Upserted product {product_id} ({payload.get('name', '')})")
    return {"status": "upserted", "product_id": product_id, "point_id": point_id}


@router.post("/embed/sync")
async def sync_mongodb_to_qdrant(
    include_unpublished: bool = False,
    _=Depends(verify_service_token),
):
    """
    Sync ALL products from MongoDB (via Node.js backend) to Qdrant.
    Uses the /get-all endpoint for efficient bulk fetching.
    
    Query params:
      - include_unpublished: Include unpublished products (default: false)
    
    Returns:
      {
        "status": "success",
        "total_fetched": N,
        "total_upserted": M,
        "total_deleted": K,
        "total_errors": E
      }
    """
    logger.info(f"Starting sync: include_unpublished={include_unpublished}")
    
    try:
        stats = await sync_all_products(include_unpublished=include_unpublished)
        logger.info(f"Sync complete: {stats}")
        return {
            "status": "success",
            **stats,
        }
    except Exception as e:
        logger.error(f"Sync failed: {e}")
        raise HTTPException(status_code=500, detail=f"Sync failed: {str(e)}")
