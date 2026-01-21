from pydantic_settings import BaseSettings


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

    # Feature Flags (hardcoded - redeploy to change)
    browser_actions_enabled: bool = False  # Master toggle for browser actions
    require_confirmation: bool = True  # Always require user confirmation
    max_actions_per_turn: int = 5

    # Hardcoded configuration (not from env vars)
    @property
    def allowed_actions(self) -> list[str]:
        return ["click", "type", "scroll", "navigate", "extract"]

    @property
    def cors_origins(self) -> list[str]:
        return ["chrome-extension://*", "moz-extension://*"]

    class Config:
        env_file = ".env.local"
        env_file_encoding = "utf-8"


settings = Settings()
