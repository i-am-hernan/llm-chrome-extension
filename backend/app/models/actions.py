from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel
from typing import List, Optional
from enum import Enum


class ActionType(str, Enum):
    CLICK = "click"
    TYPE = "type"
    SCROLL = "scroll"
    NAVIGATE = "navigate"
    EXTRACT = "extract"


class CamelCaseModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        serialize_by_alias=True,
    )


class BrowserAction(CamelCaseModel):
    id: str
    type: ActionType
    selector: str
    value: Optional[str] = None
    description: str
    confidence: float


class ActionPlan(CamelCaseModel):
    actions: List[BrowserAction]
    reasoning: str
    risks: List[str]
    reversible: bool
