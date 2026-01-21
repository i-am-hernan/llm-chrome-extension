from pydantic import BaseModel
from typing import List, Optional
from enum import Enum


class ActionType(str, Enum):
    CLICK = "click"
    TYPE = "type"
    SCROLL = "scroll"
    NAVIGATE = "navigate"
    EXTRACT = "extract"


class BrowserAction(BaseModel):
    id: str
    type: ActionType
    selector: str
    value: Optional[str] = None
    description: str
    confidence: float


class ActionPlan(BaseModel):
    actions: List[BrowserAction]
    reasoning: str
    risks: List[str]
    reversible: bool
