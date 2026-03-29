from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    APP_NAME: str = "Landing Builder API"
    DEBUG: bool = True
    
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "landing_builder"
    
    EMERGENT_LLM_URL: str = "https://sstaz.gt.tc/api/llm"
    EMERGENT_LLM_API_KEY: Optional[str] = None
    
    JWT_SECRET_KEY: str = "your-secret-key-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7

    class Config:
        env_file = ".env"


settings = Settings()
