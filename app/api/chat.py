"""
POST /chat — MVP endpoint (JSON response, no streaming yet).
"""
import logging
from fastapi import APIRouter
from models.request import ChatRequest
from models.response import ChatResponse
from rag.pipeline import run_rag

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Simple RAG endpoint:
      query → embed → Qdrant search → Groq LLM → JSON
    """
    result = await run_rag(request.query)
    return ChatResponse(
        answer=result["answer"],
        products=result["products"],
        followups=result["followups"],
    )
