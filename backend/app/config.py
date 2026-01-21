from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # API Configuration
    app_name: str = "LLM Browser Assistant API"
    debug: bool = False

    # OpenAI SDK Configuration
    openai_api_key: str = ""
    # Override for internal provider
    openai_base_url: str = "https://api.openai.com/v1"
    openai_model: str = "gpt-4"  # Model to use

    # Feature Flags
    browser_actions_enabled: bool = False  # Master toggle for browser actions
    allowed_actions: List[str] = [
        "click", "type", "scroll", "navigate", "extract"]
    require_confirmation: bool = True  # Always require user confirmation
    max_actions_per_turn: int = 5

    # CORS Configuration
    cors_origins: List[str] = ["chrome-extension://*"]

    class Config:
        env_file = ".env.local"
        env_file_encoding = "utf-8"


settings = Settings()
