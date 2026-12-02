from __future__ import annotations

import os
import secrets
from pathlib import Path
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)


def _load_or_create_secret(filename: str, generator) -> str:
    secret_path = DATA_DIR / filename
    if secret_path.exists():
        val = secret_path.read_text(encoding="utf-8").strip()
        if val:
            return val
    val = generator()
    secret_path.write_text(val, encoding="utf-8")
    return val


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "Radiology Report Studio"
    app_version: str = "1.0.0"
    environment: str = "development"

    database_url: str = f"sqlite:///{(DATA_DIR / 'radiology_studio.db').as_posix()}"
    jwt_secret: str = ""
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 480
    data_encryption_key: str = ""

    openai_api_key: str = ""
    openai_model: str = "gpt-4o-mini"
    openai_base_url: str = ""

    gemini_api_key: str = ""
    gemini_model: str = "gemini-flash-latest"

    cloud_storage_enabled: bool = False
    cloud_storage_provider: str = "none"

    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000,http://127.0.0.1:8000"

    def resolved_jwt_secret(self) -> str:
        if self.jwt_secret:
            return self.jwt_secret
        return _load_or_create_secret(".jwt_secret", lambda: secrets.token_urlsafe(48))

    def resolved_encryption_key(self) -> bytes:
        if self.data_encryption_key:
            return self.data_encryption_key.encode("utf-8")
        from cryptography.fernet import Fernet

        return _load_or_create_secret(".fernet_key", lambda: Fernet.generate_key().decode("utf-8")).encode("utf-8")

    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
