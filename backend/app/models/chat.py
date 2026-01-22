from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel
from typing import List, Optional
from .actions import ActionPlan


class CamelCaseModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        serialize_by_alias=True,
    )


class FormFieldData(CamelCaseModel):
    type: str
    name: Optional[str] = None
    id: Optional[str] = None
    placeholder: Optional[str] = None
    value: Optional[str] = None
    label: Optional[str] = None


class FormData(CamelCaseModel):
    id: Optional[str] = None
    name: Optional[str] = None
    action: Optional[str] = None
    fields: List[FormFieldData] = []


class LinkData(CamelCaseModel):
    text: str
    href: str


class ButtonData(CamelCaseModel):
    text: str
    selector: str
    type: Optional[str] = None


class PageContent(CamelCaseModel):
    text: str
    forms: Optional[List[FormData]] = None
    links: Optional[List[LinkData]] = None
    buttons: Optional[List[ButtonData]] = None


class PageContext(CamelCaseModel):
    url: str
    title: str
    content: PageContent
    timestamp: int


class ConversationMessage(CamelCaseModel):
    role: str
    content: str


class ChatRequest(CamelCaseModel):
    message: str
    context: PageContext
    conversation_history: List[ConversationMessage] = []


class ChatResponse(CamelCaseModel):
    message: str
    action_plan: Optional[ActionPlan] = None
