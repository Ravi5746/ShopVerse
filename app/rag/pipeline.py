"""
Core RAG pipeline for the MVP:
  1. Embed the query
  2. Search Qdrant (top-5 cosine similarity)
  3. Build context string from results
  4. Call Groq LLM
  5. Return structured JSON answer
"""
import logging
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from rag.embedder import embed
from db.qdrant import COLLECTION
from config.settings import settings

logger = logging.getLogger(__name__)

# ── LLM ────────────────────────────────────────────────────────────────────
groq_llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    temperature=0.3,
    api_key=settings.GROQ_API_KEY,
)

# ── Prompt ──────────────────────────────────────────────────────────────────
_SYSTEM = """\
You are a helpful shopping assistant for ShopVerse, an e-commerce app.

Answer the user's question using ONLY the product information provided below.
Do NOT hallucinate products, prices, or stock information.
If no relevant products are found, say so politely.

After your answer, generate exactly 3 short follow-up suggestions (≤8 words each).
Format them on the LAST line as:
FOLLOWUPS: ["suggestion 1", "suggestion 2", "suggestion 3"]

--- Product Context ---
{context}
"""

_prompt = ChatPromptTemplate.from_messages([
    ("system", _SYSTEM),
    ("human", "{query}"),
])

_chain = _prompt | groq_llm | StrOutputParser()


# ── Qdrant Search ───────────────────────────────────────────────────────────
async def search_qdrant(query: str, top_k: int = 5) -> list[dict]:
    """Embed query → cosine search → return list of product metadata dicts."""
    from db.qdrant import qdrant_client  # Use sync client for search
    
    vector = embed(query)
    results = qdrant_client.query_points(
        collection_name=COLLECTION,
        query=vector,
        limit=top_k,
        with_payload=True,
    ).points
    products = []
    for hit in results:
        p = hit.payload or {}
        p["score"] = round(hit.score, 4)
        products.append(p)
    return products


# ── Context Builder ─────────────────────────────────────────────────────────
def _build_context(products: list[dict]) -> str:
    if not products:
        return "No products found."
    parts = []
    for i, p in enumerate(products, 1):
        parts.append(
            f"{i}. {p.get('name', 'Unknown')} | "
            f"₹{p.get('effective_price', p.get('price', '?'))} | "
            f"Unit: {p.get('unit', '?')} | "
            f"Stock: {p.get('stock', '?')} | "
            f"Category: {p.get('category', '')} > {p.get('subCategory', '')}"
        )
    return "\n".join(parts)


# ── Follow-up Parser ────────────────────────────────────────────────────────
def _parse_followups(text: str) -> tuple[str, list[str]]:
    """Split the LLM response into answer text and followup list."""
    import json
    if "FOLLOWUPS:" in text:
        answer_part, followups_raw = text.split("FOLLOWUPS:", 1)
        try:
            followups = json.loads(followups_raw.strip())
        except Exception:
            followups = []
        return answer_part.strip(), followups
    return text.strip(), []


# ── Public API ───────────────────────────────────────────────────────────────
async def run_rag(query: str) -> dict:
    """
    Full MVP pipeline:
      query → embed → qdrant → context → groq → JSON
    """
    # 1. Retrieve
    products = await search_qdrant(query)
    context = _build_context(products)

    # 2. Generate
    raw_answer = await _chain.ainvoke({"query": query, "context": context})

    # 3. Parse
    answer, followups = _parse_followups(raw_answer)

    # 4. Build product cards (only fields needed by frontend)
    product_cards = [
        {
            "product_id": p.get("product_id", ""),
            "name":           p.get("name", ""),
            "price":          p.get("price", 0),
            "effective_price": p.get("effective_price", p.get("price", 0)),
            "unit":           p.get("unit", ""),
            "stock":          p.get("stock", 0),
            "image":          p.get("image", ""),
            "product_url":    p.get("product_url", ""),
            "score":          p.get("score", 0),
        }
        for p in products
    ]

    return {
        "answer":   answer,
        "products": product_cards,
        "followups": followups,
    }
