from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel
from typing import List


class FeatureFlags(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        serialize_by_alias=True,
    )

    browser_actions_enabled: bool
    allowed_actions: List[str]
    require_confirmation: bool
    max_actions_per_turn: int
