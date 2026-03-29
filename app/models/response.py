from pydantic import BaseModel
from typing import List, Optional, Any

class ProductCard(BaseModel):
    product_id: str
    name: str
    price: float
    effective_price: float
    unit: str
    stock: int
    image: str
    product_url: str

class ChatResponse(BaseModel):
    answer: str
    products: List[Any] = []
    followups: List[str] = []
