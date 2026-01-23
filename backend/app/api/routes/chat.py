from fastapi import APIRouter, HTTPException
from app.models import ChatRequest, ChatResponse
from app.services.chat import chat_service
from app.utils import is_domain_allowed

router = APIRouter()


@router.post("", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    """
    Process a chat message with page context.

    Takes the user's message and current page context, sends it to the LLM,
    and returns a response that may include an action plan if browser actions
    are enabled.
    """
    # Validate that the request is from an allowed domain
    if not is_domain_allowed(request.context.url):
        raise HTTPException(
            status_code=403,
            detail="Domain not allowed",
        )

    try:
        response = chat_service.chat(request)
        return response
    except Exception as e:
        print(f"Chat error: {e}")  # Log to console
        raise HTTPException(
            status_code=500,
            detail=f"Failed to process chat request: {str(e)}",
        )
