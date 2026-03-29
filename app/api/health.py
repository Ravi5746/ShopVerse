"""
GET /health — checks Qdrant connectivity.
"""
import logging
from fastapi import APIRouter
from db.qdrant import qdrant_client, COLLECTION

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/health")
async def health():
    status = {"qdrant": "unknown"}
    try:
        info = qdrant_client.get_collection(COLLECTION)
        status["qdrant"] = "ok"
        status["vectors_count"] = info.vectors_count
    except Exception as e:
        status["qdrant"] = f"error: {e}"

    return status
