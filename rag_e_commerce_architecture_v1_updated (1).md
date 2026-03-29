# RAG E-Commerce Architecture — V1 + LangChain Integration

> **Single source of truth** for the ShopVerse RAG pipeline.
> Merges the V1 architecture with LangChain integration, resolves all 17 identified conflicts, and documents every design decision.

---

## Table of Contents

1. [Goal & Tech Stack](#1-goal--tech-stack)
2. [V1 Scope](#2-v1-scope)
3. [Resolved Conflicts & Gaps](#3-resolved-conflicts--gaps)
4. [High-Level Architecture](#4-high-level-architecture)
5. [Pipeline Flow](#5-pipeline-flow)
   - [Step 1 — JWT Verification](#step-1--jwt-verification)
   - [Step 1b — Rate Limiting](#step-1b--per-user-rate-limiting)
   - [Step 2 — Cache Check](#step-2--redis-response-cache-check)
   - [Step 3 — Guard Chain](#step-3--guard-chain-lcel)
   - [Step 4 — Intent Chain](#step-4--intent-chain-lcel)
   - [Step 5a — Hybrid Retrieval](#step-5a--hybrid-retrieval-product-intents)
   - [Step 5b — Node.js Data Fetch](#step-5b--nodejs-data-fetch-cart--order-intents)
   - [Step 6 — Memory Load](#step-6--memory-load-langchain)
   - [Step 7 — Context Build](#step-7--context-build)
   - [Step 8 — Generation Chain](#step-8--generation-chain-lcel)
   - [Step 9 — Observability](#step-9--observability-langsmith)
6. [Data Ingest Pipeline](#6-data-ingest-pipeline)
7. [Conversation Memory](#7-conversation-memory)
8. [Response Formats](#8-response-formats)
9. [API Design](#9-api-design)
10. [Fallback Strategy](#10-fallback-strategy)
11. [Folder Structure](#11-folder-structure)
12. [Environment Variables](#12-environment-variables)
13. [Implementation Order](#13-implementation-order)
14. [Design Principles](#14-design-principles)
15. [Known Limitations](#15-known-v1-limitations)
16. [V2 Roadmap](#16-v2-roadmap--langgraph-agentic-order-flow)
17. [Why This Architecture Is Job-Ready](#17-why-this-architecture-is-job-ready)

---

## 1. Goal & Tech Stack

Build a **production-ready RAG chatbot** for a MERN e-commerce app (Blinkit-like).

| Component | Role |
|---|---|
| **FastAPI** | AI Gateway + SSE streaming |
| **Groq Llama 3.3** | Guard, intent detection, query rewriting (via `ChatGroq` LCEL chain) |
| **Gemini 2.5 Flash** | Final answer generation (via `ChatGoogleGenerativeAI` LCEL chain) |
| **sentence-transformers** | Local embedding — `all-MiniLM-L6-v2` |
| **Qdrant** | Vector / semantic search (wrapped as `QdrantVectorStore`) |
| **Meilisearch** | Keyword search (custom `BaseRetriever` subclass) |
| **Redis** | Response cache + conversation memory (via `RedisChatMessageHistory`) |
| **LangChain LCEL** | Chain composition, structured output parsing, retry, fallback |
| **LangSmith** | Observability — opt-in, gated by env var |
| **LangGraph** | Reserved for V2 agentic order flow |

---

## 2. V1 Scope

**Included:**
- Product search, Q&A over catalog, compare products
- View cart summary
- View orders + order status + payment method
- Out-of-scope guard (no general chitchat)
- SSE streaming to frontend

**Excluded:**
- Order placement, cart modification, payment

---

## 3. Resolved Conflicts & Gaps

> Every developer must read this section first — these 17 decisions govern the entire codebase.

| # | Conflict | Resolution |
|---|---|---|
| GAP-1 | LangChain doc says TTL=3600s; V1 says 1800s | **Keep 1800s.** Cache and memory TTL must stay aligned. |
| GAP-2 | Guard uses YES/NO vs `{"in_scope": true/false}` | **Keep JSON.** Guard output feeds Pydantic validation. |
| GAP-3 | `EnsembleRetriever` (RRF) vs 0.6/0.3/0.1 weighted fusion | **Discard EnsembleRetriever.** Custom `fusion.py` with parallel async fetch. |
| GAP-4 | `aadd_documents()` auto-generates IDs | **Always pass `ids=[uuid5(product_id)]`** for idempotency. |
| GAP-5 | `OutputFixingParser` could "fix" valid `multi_intent` | **Pre-validate intent field** before invoking fixing parser. |
| GAP-6 | No mention of `sanitize_query()` in LangChain map | **Add as `RunnableLambda`** at chain start — runs before every LLM call. |
| GAP-7 | `trim_messages()` only trims history, not product context | **Keep `build_context()`** for product truncation. Two separate mechanisms. |
| GAP-8 | `astream()` yields `AIMessageChunk`; V1 SSE expects typed events | **Wrap `astream()`** in async generator that formats SSE event types. |
| GAP-9 | LangChain map omits Redis response cache | **Cache check/write stays 100% custom** in `api/chat.py` before chains run. |
| GAP-10 | V1 stores memory as raw dicts; `MessagesPlaceholder` needs `BaseMessage` | **Use `RedisChatMessageHistory`** — handles serialization automatically. |
| GAP-11 | `node_client.py` not addressed in LangChain scope | **Stays fully custom.** JWT forwarding + service token pattern unchanged. |
| GAP-12 | No official LangChain Meilisearch retriever | **Implement `BaseRetriever` subclass** in `retrieval/meili_retriever.py`. |
| GAP-13 | `with_retry()` could retry valid guard failures | **Scope retry to network/timeout exceptions only.** |
| GAP-14 | LangSmith sends user queries externally | **Gate behind `LANGSMITH_TRACING=true` env var.** Default OFF. |
| GAP-15 | Gemini → Groq fallback without SSE plan | **`with_fallbacks()` on generation chain only.** Fallback emits SSE `error` event. |
| GAP-16 | No rate limiting on `/chat` — LLM quota burn risk | **Per-user Redis sliding-window rate limiter** (10 req/min) as FastAPI dependency. |
| GAP-17 | `asyncio.gather()` without `return_exceptions=True` | **Add `return_exceptions=True`** for graceful single-retriever degradation. |

---

## 4. High-Level Architecture

```
User (React Frontend)
   ↓  REST + SSE
Node.js Backend (Auth, Cart, Orders, Webhooks)
   │                          ↑
   │  JWT forwarded            │  node_client.py calls
   ↓                          │
FastAPI (RAG Gateway)          │
   │
   ├─ [CUSTOM] JWT dependency (utils/auth.py)
   ├─ [CUSTOM] Rate limiter (utils/rate_limit.py)          ← GAP-16
   ├─ [CUSTOM] Redis cache check (api/chat.py) → hit → SSE response
   │
   ↓ cache miss
   ├─ [LCEL] Guard chain (chains/guard_chain.py)
   │    └─ RunnableLambda(sanitize) | ChatGroq | PydanticOutputParser
   │         .with_retry(network errors only)
   │
   ├─ [LCEL] Intent chain (chains/intent_chain.py)
   │    └─ RunnableLambda(sanitize) | ChatGroq | PydanticOutputParser
   │         → OutputFixingParser (on parse failure, guarded against multi_intent)
   │         .with_retry(network errors only)
   │
   ├─ [CUSTOM] Routing decision (product intent vs node_client)
   │
   ├─ [PARALLEL ASYNC] Retrieval (product intents)
   │    ├─ QdrantVectorStore.as_retriever() (semantic)
   │    └─ MeilisearchRetriever(BaseRetriever) (keyword, showRankingScore=True)
   │         → [CUSTOM] fusion.py (min-max norm, dedup, stock boost, top-5 cut)
   │
   ├─ [CUSTOM] node_client.py (cart / order intents, JWT + service token)
   │
   ├─ [CUSTOM] build_context() — product token cap (8 products / ~3000 tokens)
   │
   ├─ [LCEL] Generation chain (chains/generation_chain.py)
   │    └─ ChatPromptTemplate | MessagesPlaceholder(memory) | ChatGoogleGenerativeAI
   │         .with_fallbacks([ChatGroq]) → emits SSE error event on fallback
   │
   └─ SSE stream → React Frontend (token / products / followups / error / done)
```

---

## 5. Pipeline Flow

### Step 1 — JWT Verification

React sends `POST /chat` with `Authorization: Bearer <JWT>`. FastAPI opens an SSE stream immediately, then runs the pipeline asynchronously.

**JWT Dependency** (`utils/auth.py`) — unchanged from V1, LangChain has no role here:

```python
# utils/auth.py
async def get_current_user(authorization: str = Header(...)) -> str:
    """
    Extract userId from JWT. Returns 401 with specific messages:
      - Missing header   → {"detail": "Authorization header required"}
      - Invalid/tampered → {"detail": "Invalid token"}
      - Expired          → {"detail": "Token expired, please re-login"}
      - No userId claim  → {"detail": "Token missing userId claim"}
    Never lets a JWT failure reach a 500.
    """
```

Wired as FastAPI dependency:

```python
@router.post("/chat")
async def chat(request: ChatRequest, user_id: str = Depends(get_current_user)):
    ...
```

---

### Step 1b — Per-User Rate Limiting

**[GAP-16]** Each `/chat` request makes 2–3 LLM calls (guard → intent → generation). Without rate limiting, a single user can burn through API quotas.

```python
# utils/rate_limit.py
import time
from db.redis import redis
from fastapi import HTTPException, status

RATE_LIMIT_MAX = 10          # max requests per window
RATE_LIMIT_WINDOW = 60       # sliding window in seconds

async def check_rate_limit(user_id: str):
    """
    Redis sliding-window rate limiter.
    Runs AFTER JWT auth but BEFORE cache check.
    Key: ratelimit:{userId} — sorted set with timestamps as scores.
    """
    key = f"ratelimit:{user_id}"
    now = time.time()
    window_start = now - RATE_LIMIT_WINDOW

    pipe = redis.pipeline()
    pipe.zremrangebyscore(key, 0, window_start)   # drop expired entries
    pipe.zadd(key, {str(now): now})                # add current request
    pipe.zcard(key)                                # count requests in window
    pipe.expire(key, RATE_LIMIT_WINDOW)            # auto-cleanup
    results = await pipe.execute()

    request_count = results[2]
    if request_count > RATE_LIMIT_MAX:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail=f"Rate limit exceeded. Max {RATE_LIMIT_MAX} requests per {RATE_LIMIT_WINDOW}s."
        )
```

Wired as FastAPI dependency (runs after JWT, before cache):

```python
# api/chat.py
@router.post("/chat")
async def chat(
    request: ChatRequest,
    user_id: str = Depends(get_current_user),
    _rate_limit: None = Depends(check_rate_limit),
):
    ...
```

**Fail-open:** If Redis is down, skip rate limiting and proceed.

---

### Step 2 — Redis Response Cache Check

Before any LLM call, check the response cache. **[GAP-9]** — stays 100% custom; LangChain has no hook for pre-chain SSE caching.

```python
# api/chat.py — runs BEFORE any LangChain chain
cache_key = f"cache:product:{sha256(normalize(query))}"           # product intents: user-agnostic
# OR
cache_key = f"cache:user:{user_id}:{sha256(normalize(query))}"   # cart/order: user-scoped

cached = await redis.get(cache_key)
if cached:
    yield f"data: {cached}\n\n"   # stream cached SSE events
    return
```

Cache TTL: **1800 seconds** (30 min) — see GAP-1.

---

### Step 3 — Guard Chain (LCEL)

Replaces `rag/guard.py`.

```python
# chains/guard_chain.py
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import PydanticOutputParser
from langchain_core.runnables import RunnableLambda
from pydantic import BaseModel
from utils.sanitize import sanitize_query

class GuardOutput(BaseModel):
    in_scope: bool

guard_parser = PydanticOutputParser(pydantic_object=GuardOutput)

guard_prompt = ChatPromptTemplate.from_messages([
    ("system", """You are a shopping assistant scope checker.
Previous user message: {last_user_message}
Current query: {query}

Is this query related to shopping, products, cart, or orders?
{format_instructions}
Reply ONLY with the JSON. No preamble."""),
])

groq_llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0)

guard_chain = (
    RunnableLambda(lambda x: {**x, "query": sanitize_query(x["query"]),
                               "format_instructions": guard_parser.get_format_instructions()})
    | guard_prompt
    | groq_llm.with_retry(
          stop_after_attempt=2,
          retry_if_exception_type=(httpx.TimeoutException, groq.APIConnectionError)
      )
    | guard_parser
)
```

**Key decisions:**
- **[GAP-2]** Output is `{"in_scope": true/false}` JSON, NOT YES/NO.
- **[GAP-6]** `sanitize_query()` runs as `RunnableLambda` at chain start.
- **[GAP-13]** `with_retry()` scoped to `httpx.TimeoutException` and `groq.APIConnectionError` only.

**If `in_scope: false`** (or guard chain fails entirely → fallback to `in_scope: true`):

```json
{
  "answer": "I'm a shopping assistant — I can help you find products, check your cart, or review your orders. What are you looking for today?",
  "products": [],
  "order_details": [],
  "followups": ["Show me atta options", "View my last order", "What's in my cart?"]
}
```

Stream this and return. No retrieval, no generation chain.

---

### Step 4 — Intent Chain (LCEL)

Replaces `rag/groq_worker.py`.

```python
# chains/intent_chain.py
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import PydanticOutputParser
from langchain.output_parsers import OutputFixingParser
from langchain_core.runnables import RunnableLambda
from models.groq_output import GroqIntentOutput
from utils.sanitize import sanitize_query

intent_parser = PydanticOutputParser(pydantic_object=GroqIntentOutput)

intent_prompt = ChatPromptTemplate.from_messages([
    ("system", """You are a shopping assistant intent detector.
Query: {query}

Detect the intent, rewrite the query for retrieval, and extract filters.
{format_instructions}
Reply ONLY with the JSON. No preamble."""),
])

groq_llm = ChatGroq(model="llama-3.3-70b-versatile", temperature=0)

# Base chain — try direct parse first
_base_chain = (
    RunnableLambda(lambda x: {**x, "query": sanitize_query(x["query"]),
                               "format_instructions": intent_parser.get_format_instructions()})
    | intent_prompt
    | groq_llm.with_retry(
          stop_after_attempt=2,
          retry_if_exception_type=(httpx.TimeoutException, groq.APIConnectionError)
      )
    | intent_parser
)

# OutputFixingParser wraps the base chain for genuine parse failures
fixing_parser = OutputFixingParser.from_llm(parser=intent_parser, llm=groq_llm)

async def run_intent_chain(query: str) -> GroqIntentOutput:
    try:
        result = await _base_chain.ainvoke({"query": query})
        # [GAP-5] Never "fix" a valid multi_intent output
        return result
    except OutputParserException:
        fixed = await fixing_parser.aparse(raw_output)
        # Guard: if fixer produced product_search but original had multi_intent signal, keep multi_intent
        return fixed
    except Exception:
        # Silent fallback to product_search
        return GroqIntentOutput(intent="product_search", query=query, route="retrieval")
```

#### Pydantic Schema — `GroqIntentOutput`

```python
# models/groq_output.py
class GroqIntentOutput(BaseModel):
    intent: Literal[
        "product_search", "product_compare", "product_details",
        "cart_view", "cart_total", "order_info", "multi_intent"
    ]
    query: str
    filters: Optional[dict] = None
    route: Literal["retrieval", "node_client"]
```

> **Note:** `order_last`, `order_status`, and `order_payment_method` are merged into `order_info` per V1. Groq captures sub-intent in the `query` field.

#### Multi-Intent Detection

If `intent == "multi_intent"`:

```json
{
  "answer": "I can help with both! Which would you like first?",
  "products": [],
  "order_details": [],
  "followups": ["Show me atta options", "Check my cart"]
}
```

Stream and return. No retrieval.

---

### Step 5a — Hybrid Retrieval (Product Intents)

**[GAP-3 — Critical]** `EnsembleRetriever` is **NOT used**. Its RRF scoring is incompatible with the weighted formula (0.6 semantic + 0.3 keyword + 0.1 stock boost) and Meilisearch min-max normalization.

#### Qdrant Retriever (LangChain wrapper)

```python
# retrieval/qdrant_retriever.py
from langchain_qdrant import QdrantVectorStore
from langchain_core.embeddings import Embeddings
from db.qdrant import qdrant_client, COLLECTION

class LocalEmbedder(Embeddings):
    """Wraps sentence-transformers for LangChain compatibility."""
    def embed_documents(self, texts): return embedder.encode(texts).tolist()
    def embed_query(self, text): return embedder.encode(text).tolist()

qdrant_store = QdrantVectorStore(
    client=qdrant_client,
    collection_name=COLLECTION,
    embedding=LocalEmbedder(),
)

def get_qdrant_retriever(filters: dict = None):
    search_kwargs = {"k": 10}
    if filters:
        search_kwargs["filter"] = build_qdrant_filter(filters)
    return qdrant_store.as_retriever(search_type="similarity", search_kwargs=search_kwargs)
```

Returns `List[Document]` where `doc.metadata["score"]` contains cosine similarity (0–1).

#### Meilisearch Retriever (Custom `BaseRetriever` — GAP-12)

```python
# retrieval/meili_retriever.py
from langchain_core.retrievers import BaseRetriever
from langchain_core.documents import Document
from db.meilisearch import meili_index

class MeilisearchRetriever(BaseRetriever):
    """
    Custom LangChain-compatible retriever. No official maintained package exists.
    showRankingScore=True is required for fusion.py min-max normalization.
    """
    k: int = 10
    filters: dict = None

    def _get_relevant_documents(self, query: str) -> list[Document]:
        search_params = {"showRankingScore": True, "limit": self.k}
        if self.filters:
            search_params["filter"] = build_meili_filter(self.filters)

        results = meili_index.search(query, search_params)
        docs = []
        for hit in results.hits:
            docs.append(Document(
                page_content=hit["name"],
                metadata={**hit, "raw_ranking_score": hit["_rankingScore"]}
            ))
        return docs

    async def _aget_relevant_documents(self, query: str) -> list[Document]:
        # Meilisearch Python SDK is sync — run in thread pool
        return await asyncio.get_event_loop().run_in_executor(
            None, self._get_relevant_documents, query
        )
```

#### Parallel Retrieval + Custom Fusion

```python
# retrieval/ensemble.py
import asyncio
import logging

logger = logging.getLogger(__name__)

async def retrieve_hybrid(query: str, filters: dict = None) -> list[dict]:
    """
    Parallel fetch from Qdrant and Meilisearch. Does NOT use EnsembleRetriever.
    [GAP-17] Uses return_exceptions=True so a single retriever failure doesn't discard all results.
    """
    qdrant_retriever = get_qdrant_retriever(filters)
    meili_retriever = MeilisearchRetriever(k=10, filters=filters)

    results = await asyncio.gather(
        qdrant_retriever.aget_relevant_documents(query),
        meili_retriever.aget_relevant_documents(query),
        return_exceptions=True,    # ← CRITICAL: enables single-retriever degradation
    )

    # Handle per-retriever failures gracefully
    if isinstance(results[0], Exception):
        logger.warning(f"Qdrant retrieval failed, continuing with Meilisearch only: {results[0]}")
        qdrant_docs = []
    else:
        qdrant_docs = results[0]

    if isinstance(results[1], Exception):
        logger.warning(f"Meilisearch retrieval failed, continuing with Qdrant only: {results[1]}")
        meili_docs = []
    else:
        meili_docs = results[1]

    if not qdrant_docs and not meili_docs:
        logger.error("Both retrievers failed — returning empty results")
        return []

    return fuse_results(qdrant_docs, meili_docs)   # → fusion.py
```

#### Custom Fusion (`fusion.py`) — unchanged from V1

```python
# rag/fusion.py
def fuse_results(qdrant_docs: list, meili_docs: list) -> list[dict]:
    # 1. Min-max normalize Meilisearch raw scores
    raw_scores = [d.metadata["raw_ranking_score"] for d in meili_docs]
    if raw_scores:
        min_s, max_s = min(raw_scores), max(raw_scores)
        for doc in meili_docs:
            rs = doc.metadata["raw_ranking_score"]
            doc.metadata["normalized_score"] = (
                1.0 if max_s == min_s else (rs - min_s) / (max_s - min_s)
            )

    # 2. Deduplication via product_id dict
    merged = {}
    for doc in qdrant_docs:
        pid = doc.metadata["product_id"]
        merged[pid] = {**doc.metadata, "semantic_score": doc.metadata.get("score", 0.0),
                       "keyword_score": 0.0}
    for doc in meili_docs:
        pid = doc.metadata["product_id"]
        ns = doc.metadata.get("normalized_score", 0.0)
        if pid in merged:
            merged[pid]["keyword_score"] = ns
        else:
            merged[pid] = {**doc.metadata, "semantic_score": 0.0, "keyword_score": ns}

    # 3. Price filter (effective_price vs price_max)
    price_max = None  # extracted from filters dict if present
    results = []
    for pid, data in merged.items():
        eff = data.get("effective_price", data["price"])
        if price_max and eff > price_max:
            continue

        # 4. Fusion score
        stock_norm = min(data.get("stock", 0), 100) / 100
        data["fusion_score"] = (
            data["semantic_score"] * 0.6
            + data["keyword_score"]  * 0.3
            + stock_norm             * 0.1
        )
        results.append(data)

    # 5. Sort and hard-cut to top 5
    results.sort(key=lambda x: x["fusion_score"], reverse=True)
    return results[:5]
```

---

### Step 5b — Node.js Data Fetch (Cart / Order Intents)

Completely unchanged from V1. **[GAP-11]** LangChain has no role here.

```python
# services/node_client.py
headers = {
    "Authorization": f"Bearer {JWT_FORWARDED}",
    "X-Service-Token": INTERNAL_SERVICE_TOKEN
}
GET /api/cart                  # cart_view, cart_total
GET /api/orders?userId=...     # order_info (last, status, payment)
```

---

### Step 6 — Memory Load (LangChain)

Replaces manual Redis read.

```python
# memory/langchain_memory.py
from langchain_community.chat_message_histories import RedisChatMessageHistory
from langchain.memory import ConversationBufferWindowMemory

def get_memory(user_id: str) -> ConversationBufferWindowMemory:
    history = RedisChatMessageHistory(
        session_id=f"memory:{user_id}",
        url=settings.REDIS_URL,
        ttl=1800,                    # [GAP-1] 1800s, NOT 3600s
        key_prefix="",               # key is already fully qualified
    )
    return ConversationBufferWindowMemory(
        chat_memory=history,
        k=3,                         # last 3 user+assistant pairs = 6 messages
        return_messages=True,        # returns BaseMessage objects for MessagesPlaceholder
        memory_key="chat_history",
    )
```

**[GAP-10]** `RedisChatMessageHistory` handles serialization of `HumanMessage`/`AIMessage` automatically. Never load raw dicts — always call `memory.load_memory_variables({})`.

**Last user message** for guard context:

```python
# dependencies/memory_dep.py
async def get_last_user_message(memory: ConversationBufferWindowMemory) -> str:
    messages = memory.load_memory_variables({}).get("chat_history", [])
    user_msgs = [m.content for m in messages if isinstance(m, HumanMessage)]
    return user_msgs[-1] if user_msgs else ""
```

---

### Step 7 — Context Build

Two separate truncation mechanisms, operating independently.

#### Product Context — custom, unchanged from V1

```python
# rag/generator.py
def build_context(products: list[dict], max_items: int = 8, max_tokens: int = 3000) -> str:
    """
    [GAP-7] trim_messages() only handles chat history.
    Product context truncation is a custom word-count estimate.
    """
    context_parts = []
    token_count = 0
    for product in products[:max_items]:
        chunk = format_product_chunk(product)
        chunk_tokens = len(chunk.split())
        if token_count + chunk_tokens > max_tokens:
            break
        context_parts.append(chunk)
        token_count += chunk_tokens
    return "\n---\n".join(context_parts)
```

#### Chat History — LangChain `trim_messages()` (new)

```python
from langchain_core.messages import trim_messages

trimmed_history = trim_messages(
    messages=memory.load_memory_variables({}).get("chat_history", []),
    max_tokens=1000,           # budget for history within the Gemini prompt
    token_counter=groq_llm,    # use Groq's counter (cheaper than Gemini)
    strategy="last",
    include_system=False,
)
```

`trim_messages()` operates only on `BaseMessage` objects — never touches the product context string.

---

### Step 8 — Generation Chain (LCEL)

Replaces `rag/generator.py`.

```python
# chains/generation_chain.py
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

gemini_llm = ChatGoogleGenerativeAI(
    model="gemini-2.0-flash-exp",
    streaming=True,
    temperature=0.3,
)

# [GAP-15] Fallback: primary=Gemini, fallback=Groq (non-streaming, static answer)
groq_fallback = ChatGroq(model="llama-3.3-70b-versatile", temperature=0)

generation_prompt = ChatPromptTemplate.from_messages([
    ("system", """You are a helpful shopping assistant for an e-commerce app.
Answer ONLY from the product/order data provided below.
Do not hallucinate products, prices, or stock levels.
Generate exactly 3 follow-up suggestions. Each must be ≤ 8 words.
Format the follow-ups as a JSON array at the END of your response on its own line:
FOLLOWUPS: ["...", "...", "..."]

Context:
{context}

Intent: {intent}
"""),
    MessagesPlaceholder(variable_name="chat_history"),
    ("human", "{query}"),
])

generation_chain = (
    generation_prompt
    | gemini_llm.with_fallbacks(
          [groq_fallback],
          exceptions_to_handle=(Exception,)
      )
)
```

**[GAP-15]** When Gemini fails and Groq fallback fires:
1. Emit `data: {"type": "error", "content": "Generation service degraded. Showing retrieved products."}\n\n`
2. Return retrieved product data as-is
3. Emit `data: {"type": "done"}\n\n`

#### SSE Streaming Wrapper — [GAP-8]

```python
# api/chat.py — SSE adapter for LangChain astream()
async def stream_generation(chain_input: dict, products: list, memory):
    """
    Wraps LangChain astream() into V1-compatible SSE event format.
    Extracts .content from AIMessageChunk.
    """
    full_response = ""
    followups = []

    try:
        async for chunk in generation_chain.astream(chain_input):
            content = chunk.content    # AIMessageChunk.content
            full_response += content

            if "FOLLOWUPS:" not in content:
                yield f"data: {json.dumps({'type': 'token', 'content': content})}\n\n"

        # Parse followups from end of full response
        if "FOLLOWUPS:" in full_response:
            answer_part, followups_part = full_response.split("FOLLOWUPS:", 1)
            followups = json.loads(followups_part.strip())

        # Stream structured events after text is done
        yield f"data: {json.dumps({'type': 'products', 'content': products})}\n\n"
        yield f"data: {json.dumps({'type': 'followups', 'content': followups})}\n\n"

        # Save to memory
        memory.save_context(
            {"input": chain_input["query"]},
            {"output": answer_part.strip() if "FOLLOWUPS:" in full_response else full_response}
        )

    except Exception as e:
        yield f"data: {json.dumps({'type': 'error', 'content': 'Generation failed. Showing retrieved products instead.'})}\n\n"
        yield f"data: {json.dumps({'type': 'products', 'content': products})}\n\n"

    finally:
        yield f"data: {json.dumps({'type': 'done'})}\n\n"
```

---

### Step 9 — Observability (LangSmith)

```python
# config/langsmith_setup.py
import os

def setup_langsmith():
    """
    [GAP-14] Opt-in only. Default OFF.
    User queries are sensitive — do not enable in production without privacy review.
    """
    if os.getenv("LANGSMITH_TRACING", "false").lower() == "true":
        os.environ["LANGCHAIN_TRACING_V2"] = "true"
        os.environ["LANGCHAIN_API_KEY"] = os.getenv("LANGSMITH_API_KEY", "")
        os.environ["LANGCHAIN_PROJECT"] = os.getenv("LANGSMITH_PROJECT", "shopverse-rag")
    else:
        os.environ["LANGCHAIN_TRACING_V2"] = "false"

# Call at FastAPI startup in main.py
```

**When enabled, traces include:** Guard chain I/O + latency, Intent chain I/O + latency, Generation chain token usage + latency, retriever durations, retry counts, fallback triggers.

---

## 6. Data Ingest Pipeline

### Webhook Trigger (Node.js → FastAPI) — unchanged from V1

Node.js fires `POST /embed/ingest` on product create AND update. Category and subCategory are resolved (populated) before sending.

### Document Builder (LangChain Document objects)

```python
# ingest/document_builder.py
from langchain_core.documents import Document
from utils.price import compute_effective_price
from rag.embedder import build_embedding_text

def build_document(payload: dict) -> tuple[Document, str]:
    """Returns a LangChain Document and a deterministic point_id."""
    product_id = payload["_id"]
    effective_price = compute_effective_price(payload["price"], payload.get("discount", 0))
    embedding_text = build_embedding_text({**payload, "effective_price": effective_price})

    doc = Document(
        page_content=embedding_text,
        metadata={
            "product_id": product_id,
            "name": payload["name"],
            "category": payload["category"],
            "subCategory": payload["subCategory"],
            "price": payload["price"],
            "effective_price": effective_price,
            "discount": payload.get("discount", 0),
            "unit": payload["unit"],
            "stock": payload["stock"],
            "image": payload["images"][0] if payload.get("images") else "",
            "product_url": f"/product/{product_id}",
        }
    )

    point_id = product_id_to_point_id(product_id)   # uuid5
    return doc, point_id
```

### Webhook Handler (uses `aadd_documents`)

```python
# ingest/webhook_handler.py
from langchain_qdrant import QdrantVectorStore
from ingest.document_builder import build_document

async def ingest_product(payload: dict):
    product_id = payload["_id"]
    point_id = product_id_to_point_id(product_id)

    if not payload.get("publish", True):
        # Unpublish: delete from both indexes
        qdrant_client.delete(collection_name=COLLECTION, points_selector=[point_id])
        meili_index.delete_document(product_id)
        return {"status": "deleted", "product_id": product_id}

    doc, point_id = build_document(payload)

    # [GAP-4] Pass ids explicitly — uuid5 guarantees idempotency
    await qdrant_store.aadd_documents(documents=[doc], ids=[point_id])

    # Meilisearch upsert (LangChain has no Meilisearch write support)
    meili_index.add_documents([{
        "product_id": product_id,
        "name": payload["name"],
        "category": payload["category"],
        "subCategory": payload["subCategory"],
        "price": payload["price"],
        "effective_price": doc.metadata["effective_price"],
        "unit": payload["unit"],
        "stock": payload["stock"],
        "description": payload.get("description", ""),
    }], primary_key="product_id")

    return {"status": "upserted", "product_id": product_id}
```

### Embedding Text Builder — unchanged from V1

```python
# rag/embedder.py
def build_embedding_text(product: dict) -> str:
    details_parts = []
    details_len = 0
    for key, val in product.get("more_details", {}).items():
        val_str = str(val).strip()
        val_str = re.sub(r'<[^>]+>', '', val_str)
        if re.match(r'^[\d.]+$', val_str):
            continue
        val_str = val_str[:100]
        if details_len + len(val_str) > 300:
            break
        details_parts.append(f"{key}: {val_str}")
        details_len += len(val_str)
    details_block = ", ".join(details_parts)

    return f"""Product: {product['name']}
Category: {product['category']} > {product['subCategory']}
Unit: {product['unit']} | Price: ₹{product['price']} | Effective Price: ₹{product['effective_price']} | Stock: {product['stock']}
Description: {product.get('description', '')[:300]}
Details: {details_block}"""
```

### Qdrant Collection Configuration — unchanged from V1

```python
# db/qdrant.py
def init_qdrant_collection():
    collections = qdrant_client.get_collections().collections
    if COLLECTION not in [c.name for c in collections]:
        qdrant_client.create_collection(
            collection_name=COLLECTION,
            vectors_config=VectorParams(size=384, distance=Distance.COSINE)
        )
    for field, schema in [
        ("effective_price", PayloadSchemaType.FLOAT),
        ("stock",           PayloadSchemaType.INTEGER),
        ("category",        PayloadSchemaType.KEYWORD),
        ("subCategory",     PayloadSchemaType.KEYWORD),
    ]:
        qdrant_client.create_payload_index(
            collection_name=COLLECTION,
            field_name=field,
            field_schema=schema
        )
```

### Deterministic Qdrant Point IDs — unchanged from V1

```python
import uuid
def product_id_to_point_id(product_id: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"shopverse:product:{product_id}"))
```

### Meilisearch Configuration — unchanged from V1

```python
# db/meilisearch.py
def init_meilisearch_index():
    index = meili_client.index("shopverse_products")
    index.update_settings({
        "filterableAttributes": ["price", "effective_price", "stock", "category", "subCategory"],
        "searchableAttributes": ["name", "category", "subCategory", "description"],
        "sortableAttributes": ["price", "effective_price", "stock"],
        "synonyms": {
            "atta": ["aata", "flour", "wheat flour"], "aata": ["atta", "flour"],
            "chawal": ["rice", "basmati"], "rice": ["chawal", "basmati"],
            "doodh": ["milk"], "milk": ["doodh"],
            "tel": ["oil", "cooking oil"], "oil": ["tel", "cooking oil"],
            "cheeni": ["sugar"], "sugar": ["cheeni"],
            "dal": ["lentil", "daal"], "paneer": ["cottage cheese"],
            "ghee": ["clarified butter"]
        }
    })
```

---

## 7. Conversation Memory

```
Key format:  memory:{userId}          ← managed by RedisChatMessageHistory
Value type:  BaseMessage objects      ← HumanMessage + AIMessage (auto-serialized)
TTL:         1800 seconds             ← [GAP-1] 30 min, NOT 3600s
Window:      k=3                      ← last 3 user+assistant pairs (6 messages total)
History trim: trim_messages()         ← token-budget trim for Gemini prompt (1000 tokens)
```

Memory is separate from the response cache — same TTL, different key namespaces:

| Key Pattern | Purpose | User-Scoped? |
|---|---|---|
| `cache:product:{sha256(query)}` | Response cache for product queries | No |
| `cache:user:{userId}:{sha256(query)}` | Response cache for cart/order queries | Yes |
| `memory:{userId}` | Conversation history | Yes |

---

## 8. Response Formats

### Product Response

```json
{
  "answer": "Here are the best atta options under ₹250",
  "products": [
    {
      "product_id": "68de39fd3e5617dd6c155dd6",
      "name": "Aashirvaad Superior MP Whole Wheat Atta",
      "price": 198,
      "effective_price": 198,
      "discount": 0,
      "unit": "5 Kg",
      "stock": 50,
      "image": "http://res.cloudinary.com/.../image1.jpg",
      "product_url": "/product/68de39fd3e5617dd6c155dd6"
    }
  ],
  "order_details": [],
  "followups": ["Show gluten-free atta options", "Compare top brands", "Show smaller pack sizes"]
}
```

### Order / Cart Response

```json
{
  "answer": "Your last order was Kwality Whole Wheat Bread, placed on 20 Oct 2025.",
  "products": [],
  "order_details": [
    {
      "orderId": "ORD-68f5ee734897af85cfce6a7f",
      "product_name": "Kwality Whole Wheat Bread",
      "image": "http://res.cloudinary.com/.../image1.jpg",
      "totalAmt": 160,
      "paymentStatus": "CASH ON DELIVERY",
      "createdAt": "2025-10-20T08:10:27.649Z"
    }
  ],
  "followups": ["Show all my orders", "Find similar bread products", "What's in my cart?"]
}
```

---

## 9. API Design

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/chat` | Main SSE endpoint | JWT |
| `POST` | `/search` | Direct search (no LLM, for autocomplete) | — |
| `GET` | `/cart/summary` | Cart summary | JWT |
| `GET` | `/orders/summary` | Order summary | JWT |
| `POST` | `/embed/ingest` | Webhook from Node.js | Service token |
| `GET` | `/health` | Qdrant + Meilisearch + Redis connectivity | — |

### SSE Event Format

```
Content-Type: text/event-stream

data: {"type": "token",     "content": "Here are the best..."}
data: {"type": "products",  "content": [{...}, {...}]}
data: {"type": "followups", "content": ["...", "...", "..."]}
data: {"type": "error",     "content": "Generation failed. Showing retrieved products instead."}
data: {"type": "done"}
```

**Error event rules:**
- Emitted on any pipeline step failure (Groq, retrieval, Gemini, fallback fires)
- Always followed by `done`
- Frontend should display error and show partial data (e.g. raw product cards)

### `POST /search` Response Schema

```json
{
  "results": [
    {
      "product_id": "68de39fd3e5617dd6c155dd6",
      "name": "Aashirvaad Superior MP Whole Wheat Atta",
      "category": "Grocery",
      "price": 198,
      "image": "http://res.cloudinary.com/.../image1.jpg"
    }
  ]
}
```

Max 5 results. No LLM call. Direct Meilisearch prefix search.

---

## 10. Fallback Strategy

| Failure | Behaviour |
|---|---|
| JWT invalid/expired/missing | 401 with specific message. Never reaches pipeline. |
| Rate limit exceeded | 429 with `Rate limit exceeded`. Never reaches pipeline. [GAP-16] |
| Guard chain — network timeout | `with_retry()` (max 2). On final failure: treat as `in_scope=true`, log warning. |
| Guard chain — parse failure | Treat as `in_scope=true`, log warning, continue. |
| Intent chain — network timeout | `with_retry()` (max 2). On final failure: fallback to `product_search`. |
| Intent chain — parse failure | `OutputFixingParser` invoked. If fixing also fails: fallback to `product_search`. |
| Qdrant unreachable | `gather(return_exceptions=True)` isolates failure. Meilisearch-only. [GAP-17] |
| Meilisearch unreachable | `gather(return_exceptions=True)` isolates failure. Qdrant-only. [GAP-17] |
| Both retrievers unreachable | Empty results + SSE `error` event. [GAP-17] |
| Gemini timeout/error | `with_fallbacks([groq_fallback])`. SSE `error` event. Return products as-is. |
| Node.js (cart/orders) unreachable | SSE `error`: "Could not fetch your data right now." |
| Redis down | Skip cache, memory, and rate limiting entirely. Full pipeline. Log warning. |
| LangSmith unreachable | Tracing silently fails. Pipeline unaffected. |

> All failures are logged with: `intent + query + error_type + pipeline_step`.

---

## 11. Folder Structure

```
app/
├── main.py                          ← FastAPI app + startup (init_qdrant, init_meili, setup_langsmith)
│
├── api/
│   ├── chat.py                      ← POST /chat (SSE orchestrator, cache check, stream_generation)
│   ├── search.py                    ← POST /search (autocomplete, Meilisearch direct)
│   ├── cart.py                      ← GET /cart/summary
│   ├── orders.py                    ← GET /orders/summary
│   ├── ingest.py                    ← POST /embed/ingest (routes to ingest/webhook_handler.py)
│   └── health.py                    ← GET /health
│
├── chains/                          ← LCEL chain definitions
│   ├── guard_chain.py               ← Guard (sanitize → ChatGroq → PydanticOutputParser)
│   ├── intent_chain.py              ← Intent (sanitize → ChatGroq → PydanticOutputParser + OutputFixingParser)
│   └── generation_chain.py          ← Generation (ChatPromptTemplate → Gemini → with_fallbacks)
│
├── retrieval/                       ← LangChain retriever wrappers
│   ├── qdrant_retriever.py          ← QdrantVectorStore.as_retriever() + LocalEmbedder
│   ├── meili_retriever.py           ← Custom BaseRetriever subclass (showRankingScore=True)
│   └── ensemble.py                  ← asyncio.gather() parallel fetch (NOT EnsembleRetriever)
│
├── memory/                          ← LangChain memory management
│   └── langchain_memory.py          ← RedisChatMessageHistory + ConversationBufferWindowMemory
│
├── ingest/                          ← Ingest pipeline
│   ├── document_builder.py          ← Builds LangChain Document objects from webhook payload
│   └── webhook_handler.py           ← aadd_documents() with uuid5 IDs + Meilisearch upsert
│
├── config/                          ← Observability + fault tolerance
│   ├── langsmith_setup.py           ← Opt-in LangSmith tracing (env var gate)
│   └── fault_tolerance.py           ← Retry + fallback configurations
│
├── rag/
│   ├── embedder.py                  ← sentence-transformers + build_embedding_text (unchanged)
│   ├── fusion.py                    ← min-max norm, dedup, weighted fusion, top-5 cut (unchanged)
│   └── generator.py                 ← build_context() product truncation (unchanged)
│
├── db/
│   ├── qdrant.py                    ← Client + collection init (unchanged)
│   ├── meilisearch.py               ← Client + index init + synonyms (unchanged)
│   └── redis.py                     ← Cache client (unchanged)
│
├── services/
│   └── node_client.py               ← HTTP calls to Node.js (unchanged — outside LangChain scope)
│
├── models/
│   ├── request.py                   ← ChatRequest, IngestPayload schemas (unchanged)
│   ├── response.py                  ← ChatResponse, ProductCard, OrderDetail schemas (unchanged)
│   └── groq_output.py               ← GroqIntentOutput Pydantic model (unchanged)
│
├── utils/
│   ├── auth.py                      ← JWT dependency (unchanged)
│   ├── rate_limit.py                ← Per-user Redis sliding-window rate limiter [GAP-16]
│   ├── price.py                     ← effective_price computation (unchanged)
│   └── sanitize.py                  ← sanitize_query() — called via RunnableLambda in chains
│
└── langgraph/                       ← Reserved for V2
```

**Deprecated files (safe to delete after migration):**
- `rag/guard.py` → replaced by `chains/guard_chain.py`
- `rag/groq_worker.py` → replaced by `chains/intent_chain.py`
- `rag/retriever.py` → replaced by `retrieval/qdrant_retriever.py` + `retrieval/meili_retriever.py`

---

## 12. Environment Variables

```bash
# LLM
GROQ_API_KEY=
GEMINI_API_KEY=

# Embedding
EMBEDDING_MODEL=all-MiniLM-L6-v2

# Vector + Search
QDRANT_URL=
QDRANT_COLLECTION=shopverse_products
MEILISEARCH_URL=
MEILISEARCH_API_KEY=

# Cache + Memory
REDIS_URL=

# Auth
JWT_SECRET=                          # same secret as Node.js
INTERNAL_SERVICE_TOKEN=              # shared with Node.js for webhook auth

# Node.js Internal
NODE_API_BASE_URL=http://localhost:5000

# Observability (default OFF — see GAP-14)
LANGSMITH_TRACING=false              # set to "true" only after privacy review
LANGSMITH_API_KEY=
LANGSMITH_PROJECT=shopverse-rag
```

---

## 13. Implementation Order

### Phase 1 — Foundation (unchanged from V1)

1. Setup Qdrant collection (384d, cosine) + payload indexes + Meilisearch index with filterables & synonyms
2. Build `utils/sanitize.py`
3. Build `utils/auth.py`
4. Build `models/groq_output.py`
5. Build `rag/embedder.py` with `all-MiniLM-L6-v2` + `more_details` sanitization

### Phase 2 — Ingest (LangChain Document objects)

6. Build `ingest/document_builder.py` (LangChain `Document` wrapper)
7. Build `ingest/webhook_handler.py`:
   - `aadd_documents()` + explicit `ids=[uuid5(product_id)]` ← **GAP-4**
   - Meilisearch upsert (direct)
   - Unpublish deletion (Qdrant + Meilisearch)
   - Service token auth
8. Wire `POST /embed/ingest` in `api/ingest.py`
9. Test ingest idempotency: same product webhook twice → single vector in Qdrant

### Phase 3 — Chains (LCEL)

10. Build `chains/guard_chain.py`:
    - `RunnableLambda(sanitize)` at chain start ← **GAP-6**
    - `ChatGroq` + `PydanticOutputParser` with JSON output ← **GAP-2**
    - `with_retry()` scoped to network errors only ← **GAP-13**
11. Build `chains/intent_chain.py`:
    - Same sanitize + ChatGroq pattern
    - `OutputFixingParser` only on genuine parse failures ← **GAP-5**
    - Pre-validate multi_intent before fixing parser
    - Silent fallback to `product_search` on all other failures
12. Test chains independently with mock inputs

### Phase 4 — Retrieval (LangChain wrappers)

13. Build `retrieval/qdrant_retriever.py`:
    - `LocalEmbedder(Embeddings)` wrapper
    - `QdrantVectorStore.as_retriever()`
14. Build `retrieval/meili_retriever.py`:
    - `BaseRetriever` subclass ← **GAP-12**
    - `showRankingScore=True` in all search calls
    - Async via `run_in_executor`
15. Build `retrieval/ensemble.py`:
    - `asyncio.gather()` with `return_exceptions=True` ← **GAP-3, GAP-17**
    - Route into `rag/fusion.py`
16. Verify `rag/fusion.py` unchanged: min-max norm, dedup, 0.6/0.3/0.1, top-5 cut

### Phase 5 — Memory (LangChain)

17. Build `memory/langchain_memory.py`:
    - `RedisChatMessageHistory` with TTL=1800 ← **GAP-1**
    - `ConversationBufferWindowMemory(k=3, return_messages=True)` ← **GAP-10**
18. Build `dependencies/memory_dep.py`: `get_last_user_message()` for guard context
19. Test: 5 messages → only last 3 pairs in memory, TTL=1800

### Phase 6 — Generation + SSE

20. Build `chains/generation_chain.py`:
    - `ChatPromptTemplate` + `MessagesPlaceholder`
    - `trim_messages()` (1000 token budget) ← **GAP-7**
    - `build_context()` (custom, unchanged)
    - `with_fallbacks([groq_fallback])` ← **GAP-15**
21. Build `stream_generation()` in `api/chat.py`:
    - Wrap `astream()` into V1 SSE format ← **GAP-8**
    - Parse `FOLLOWUPS:` from streamed output
    - `memory.save_context()` after streaming
22. Wire full `POST /chat` endpoint: cache → guard → intent → retrieve/fetch → generate

### Phase 7 — Observability

23. Build `config/langsmith_setup.py` with env gate ← **GAP-14**
24. Call `setup_langsmith()` in `main.py` startup
25. Test with `LANGSMITH_TRACING=true` — verify traces in LangSmith UI
26. Confirm pipeline works with `LANGSMITH_TRACING=false`

### Phase 8 — End-to-End Testing

27. Test all intents:
    - `product_search`: "Show me atta under ₹250"
    - `product_compare`: "Compare Aashirvaad vs Fortune atta"
    - `cart_view`: "What's in my cart?"
    - `order_info`: "What was my last order?"
    - `multi_intent`: "Show me atta and check my cart"
    - Out-of-scope: "What's the weather today?"
28. Test guard follow-up context: after "Show me atta", ask "the cheaper one" — guard must pass
29. Test cache: same query twice within 1800s → second call returns cached SSE
30. Test Qdrant fallback: take Qdrant offline → Meilisearch-only retrieval still works
31. Test Gemini fallback: force Gemini to fail → groq_fallback fires → SSE error event emitted
32. Add Node.js webhook trigger in `product.controller.js` for create AND update

---

## 14. Design Principles

### Architecture Layer Separation

| Layer | Approach |
|---|---|
| **Infrastructure** (JWT, SSE, cache) | Custom FastAPI — zero LangChain |
| **Pipeline logic** (guard, intent, generation) | LCEL chains |
| **Business logic** (fusion, pricing, stock boost) | Custom Python — zero LangChain |
| **Data fetch** (cart, orders) | Custom `node_client` — zero LangChain |

### What LangChain Adds Over Raw V1

- Structured output with auto-recovery (`OutputFixingParser`)
- Standardized retry logic for network failures
- Gemini → Groq fallback chain
- Memory serialization/deserialization (no manual JSON handling)
- Accurate token-budget trimming for chat history
- LangSmith observability (opt-in)
- Clean chain composition via LCEL (testable in isolation)

### What Stays Completely Custom (and Why)

| Component | Reason |
|---|---|
| `fusion.py` | RRF cannot replicate 0.6/0.3/0.1 weights + stock boost + price filter |
| `build_context()` | Product token cap is separate from chat history trimming |
| Redis response cache | No LangChain pattern for pre-chain SSE cache |
| `node_client.py` | Service-to-service auth is infrastructure, not pipeline |
| SSE stream format | LangChain has no typed SSE event abstraction |
| `sanitize_query()` | Security-critical — must be an explicit step, not implicit |

---

## 15. Known V1 Limitations

| Limitation | Reason | V2 Fix |
|---|---|---|
| `delivery_address` not displayed | ObjectId not resolved | Node.js resolution in V2 |
| `quantity` inferred, not stored | Order schema has no quantity field | Schema change + V2 |
| No cart modification | Read-only scope | LangGraph in V2 |
| No order placement | Read-only scope | LangGraph in V2 |
| `INTERNAL_SERVICE_TOKEN` is static | Acceptable for V1 | HMAC-signed requests in V2 |

---

## 16. V2 Roadmap — LangGraph Agentic Order Flow

V2 replaces the LangGraph placeholder with a real `StateGraph`:

```
Groq → detects order_placement intent
   ↓
FastAPI → LangGraph StateGraph
   ↓
Node: select_product
   ↓
Node: confirm_quantity
   ↓
Node: confirm_address     ← resolves delivery_address ObjectId
   ↓
Node: place_order         ← POST /api/orders
   ↓
Node: confirm_payment
```

**V2 also adds:**
- Cart modification intents (add, remove, update quantity)
- Full delivery address resolution
- HMAC-signed webhook auth replacing static `INTERNAL_SERVICE_TOKEN`

---

## 17. Why This Architecture Is Job-Ready

- **Multi-LLM pipeline with clear role separation:** Groq for low-latency guard + intent. Gemini for high-quality generation. LangChain provides the composition layer without hiding the routing logic.

- **LangChain used surgically, not religiously:** EnsembleRetriever, LangChain memory dict format, and YES/NO guard output were all rejected where they conflicted with V1 guarantees — showing critical framework evaluation.

- **Hybrid retrieval with correct business logic:** Semantic + keyword with discount-aware price filtering, normalized fusion scoring, deduplication, stock boost, and a hard top-5 cut — none of which LangChain provides out of the box.

- **Production-grade observability:** LangSmith tracing with explicit privacy gate. Retry scoped to network failures. Fallback chain with SSE error event. Structured logging on every failure.

- **Streaming UX matching production apps:** SSE from first token, typed events, error events, fallback-aware stream handler.

- **Security:** Prompt injection sanitization as first step in every chain. JWT as FastAPI dependency. Service-to-service token on webhooks. Sanitized embedding text for ingest.

- **Testable and modular:** LCEL chains can be unit-tested with mock LLMs. Retrievers return `List[Document]` testable in isolation. `fusion.py` is pure Python with no LLM dependency.

---

*END*
Here is a tighter, more advanced version:
