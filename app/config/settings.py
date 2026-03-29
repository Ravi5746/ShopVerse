from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    GROQ_API_KEY: str = ""
    EMBEDDING_MODEL: str = "all-MiniLM-L6-v2"
    QDRANT_URL: str = "http://localhost:6333"
    QDRANT_COLLECTION: str = "shopverse_products"
    JWT_SECRET: str = ""
    INTERNAL_SERVICE_TOKEN: str = ""
    NODE_API_BASE_URL: str = "http://localhost:8000"

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
