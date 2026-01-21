from pydantic import BaseModel
from typing import List, Optional
from .actions import ActionPlan


class FormFieldData(BaseModel):
    type: str
    name: Optional[str] = None
    id: Optional[str] = None
    placeholder: Optional[str] = None
    value: Optional[str] = None
    label: Optional[str] = None


class FormData(BaseModel):
    id: Optional[str] = None
    name: Optional[str] = None
    action: Optional[str] = None
    fields: List[FormFieldData] = []


class LinkData(BaseModel):
    text: str
    href: str


class ButtonData(BaseModel):
    text: str
    selector: str
    type: Optional[str] = None


class PageContent(BaseModel):
    text: str
    forms: Optional[List[FormData]] = None
    links: Optional[List[LinkData]] = None
    buttons: Optional[List[ButtonData]] = None


class PageContext(BaseModel):
    url: str
    title: str
    content: PageContent
    timestamp: int


class ConversationMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    context: PageContext
    conversation_history: List[ConversationMessage] = []


class ChatResponse(BaseModel):
    message: str
    action_plan: Optional[ActionPlan] = None
