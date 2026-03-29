"""
Embedding helper — uses sentence-transformers locally (no API cost).
Model: all-MiniLM-L6-v2 → 384-dim vectors (matches Qdrant collection config).
"""
import re
from functools import lru_cache
from sentence_transformers import SentenceTransformer
from config.settings import settings

@lru_cache(maxsize=1)
def _load_model() -> SentenceTransformer:
    """Load once and reuse across requests."""
    return SentenceTransformer(settings.EMBEDDING_MODEL)

def embed(text: str) -> list[float]:
    model = _load_model()
    return model.encode(text, normalize_embeddings=True).tolist()

def build_embedding_text(product: dict) -> str:
    """Builds the text that gets embedded — must match ingest exactly."""
    import re

    details_parts = []
    details_len = 0
    for key, val in product.get("more_details", {}).items():
        val_str = str(val).strip()
        val_str = re.sub(r'<[^>]+>', '', val_str)   # strip HTML
        if re.match(r'^[\d.]+$', val_str):
            continue                                  # skip pure numbers
        val_str = val_str[:100]
        if details_len + len(val_str) > 300:
            break
        details_parts.append(f"{key}: {val_str}")
        details_len += len(val_str)
    details_block = ", ".join(details_parts)

    return (
        f"Product: {product['name']}\n"
        f"Category: {product.get('category', '')} > {product.get('subCategory', '')}\n"
        f"Unit: {product.get('unit', '')} | "
        f"Price: ₹{product.get('price', 0)} | "
        f"Effective Price: ₹{product.get('effective_price', product.get('price', 0))} | "
        f"Stock: {product.get('stock', 0)}\n"
        f"Description: {product.get('description', '')[:300]}\n"
        f"Details: {details_block}"
    )
