from pydantic import BaseModel
from typing import List


class FeatureFlags(BaseModel):
    browser_actions_enabled: bool
    allowed_actions: List[str]
    require_confirmation: bool
    max_actions_per_turn: int
