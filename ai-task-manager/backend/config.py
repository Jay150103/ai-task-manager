from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    SECRET_KEY: str = "fallback-secret-key"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    DATABASE_URL: str = "sqlite+aiosqlite:///./taskmanager.db"
    OPENAI_API_KEY: str = ""

    class Config:
        env_file = ".env"


settings = Settings()
