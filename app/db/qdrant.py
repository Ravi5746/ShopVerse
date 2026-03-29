"""
Qdrant client + collection initialisation.
Collection: shopverse_products, 384-dim, cosine distance.
"""
import logging
from qdrant_client import AsyncQdrantClient, QdrantClient
from qdrant_client.models import (
    Distance, VectorParams,
    PayloadSchemaType,
)
from config.settings import settings

logger = logging.getLogger(__name__)

COLLECTION = settings.QDRANT_COLLECTION

# Sync client (used for collection admin at startup)
qdrant_client = QdrantClient(url=settings.QDRANT_URL)

# Async client (used for search queries)
async_qdrant_client = AsyncQdrantClient(url=settings.QDRANT_URL)


def init_qdrant_collection():
    """Create collection + payload indexes if they don't exist."""
    try:
        existing = [c.name for c in qdrant_client.get_collections().collections]
        if COLLECTION not in existing:
            qdrant_client.create_collection(
                collection_name=COLLECTION,
                vectors_config=VectorParams(size=384, distance=Distance.COSINE),
            )
            logger.info(f"Created Qdrant collection: {COLLECTION}")
        else:
            logger.info(f"Qdrant collection already exists: {COLLECTION}")

        # Payload indexes for filtered search
        for field, schema in [
            ("effective_price", PayloadSchemaType.FLOAT),
            ("stock",           PayloadSchemaType.INTEGER),
            ("category",        PayloadSchemaType.KEYWORD),
            ("subCategory",     PayloadSchemaType.KEYWORD),
        ]:
            try:
                qdrant_client.create_payload_index(
                    collection_name=COLLECTION,
                    field_name=field,
                    field_schema=schema,
                )
            except Exception:
                pass  # index already exists — fine

    except Exception as e:
        logger.error(f"Qdrant init failed: {e}")
        raise
