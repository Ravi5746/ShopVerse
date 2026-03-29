"""
FastAPI entrypoint — MVP version.
Runs on port 8001 (Node.js is on 8000).

Start with:
  cd app
  uvicorn main:app --reload --port 8001
"""
import logging
import sys
import os

# Make sure imports work from the app/ directory
sys.path.insert(0, os.path.dirname(__file__))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.chat import router as chat_router
from api.ingest import router as ingest_router
from api.health import router as health_router
from db.qdrant import init_qdrant_collection

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

# ── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="ShopVerse RAG Gateway",
    version="1.0.0-mvp",
    description="FastAPI + Qdrant + Groq LLM — minimal RAG pipeline",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Startup ──────────────────────────────────────────────────────────────────
@app.on_event("startup")
async def startup_event():
    logger.info("Starting ShopVerse RAG Gateway...")
    try:
        init_qdrant_collection()
        logger.info("✅ Qdrant collection ready")
    except Exception as e:
        logger.warning(f"⚠️  Qdrant init failed (is Qdrant running?): {e}")

# ── Routers ──────────────────────────────────────────────────────────────────
app.include_router(chat_router,   tags=["Chat"])
app.include_router(ingest_router, tags=["Ingest"])
app.include_router(health_router, tags=["Health"])

@app.get("/")
async def root():
    return {"message": "ShopVerse RAG Gateway is running", "docs": "/docs"}
