from fastapi import APIRouter
from app.models import FeatureFlags
from app.config import settings

router = APIRouter()


@router.get("", response_model=FeatureFlags)
async def get_feature_flags() -> FeatureFlags:
    """
    Get the current feature flags.

    Returns the feature flag configuration that controls browser action
    capabilities. The extension uses this to determine what features to enable.
    """
    return FeatureFlags(
        browser_actions_enabled=settings.browser_actions_enabled,
        allowed_actions=settings.allowed_actions,
        require_confirmation=settings.require_confirmation,
        max_actions_per_turn=settings.max_actions_per_turn,
    )
