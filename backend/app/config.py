"""Configuration settings for the Diabetic Retinopathy Detection API."""

from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # Hugging Face model configuration
    hf_model_id: str = "Aldahmashi/DR-EfficientNetB0"
    hf_model_filename: str = "final_model.keras"
    hf_token: str | None = None

    # API Security
    api_key: str | None = None
    allowed_origins: str = "*"

    # Upload & validation limits
    max_image_size_mb: int = 10
    allowed_content_types: List[str] = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
    ]

    # Server
    app_title: str = "Diabetic Retinopathy Detection API"
    app_version: str = "1.0.0"

    @property
    def max_image_size_bytes(self) -> int:
        return self.max_image_size_mb * 1024 * 1024

    @property
    def cors_origins(self) -> List[str]:
        if self.allowed_origins.strip() == "*":
            return ["*"]
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings."""
    return Settings()
