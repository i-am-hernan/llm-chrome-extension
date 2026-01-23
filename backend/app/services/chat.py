from typing import List
from openai import OpenAI
from app.config import settings
from app.models import (
    ChatRequest,
    ChatResponse,
    ConversationMessage,
    PageContext,
)
from .context_processor import ContextProcessor
from .action_planner import ActionPlanner


class ChatService:
    """Service for handling chat interactions with the LLM."""

    def __init__(self):
        print('base url', settings.openai_base_url)
        self.client = OpenAI(
            api_key=settings.openai_api_key,
            base_url=settings.openai_base_url,
        )
        self.context_processor = ContextProcessor()
        self.action_planner = ActionPlanner()

    def chat(self, request: ChatRequest) -> ChatResponse:
        """Process a chat request and return a response."""
        # Format the page context
        formatted_context = self.context_processor.format_context(request.context)

        # Build the messages for the LLM
        messages = self._build_messages(
            user_message=request.message,
            context=formatted_context,
            conversation_history=request.conversation_history,
        )
        # Call the LLM
        response = self.client.chat.completions.create(
            model=settings.openai_model,
            messages=messages,
            temperature=0.7,
            max_tokens=5000,
        )

        # Extract the response content
        llm_response = response.choices[0].message.content or ""

        # Parse for actions if enabled
        message, action_plan = self.action_planner.parse_response(llm_response)

        # If actions are disabled, ensure no action plan is returned
        if not settings.browser_actions_enabled:
            action_plan = None

        return ChatResponse(
            message=message,
            action_plan=action_plan,
        )

    def _build_messages(
        self,
        user_message: str,
        context: str,
        conversation_history: List[ConversationMessage],
    ) -> List[dict]:
        """Build the messages array for the LLM API."""
        messages = []

        # System prompt
        system_prompt = self.action_planner.get_system_prompt(
            browser_actions_enabled=settings.browser_actions_enabled
        )
        messages.append({
            "role": "system",
            "content": system_prompt,
        })

        # Add conversation history
        for msg in conversation_history:
            messages.append({
                "role": msg.role,
                "content": msg.content,
            })

        # Add current message with context
        user_content = f"""## Page Context
{context}

## User Message
{user_message}"""

        messages.append({
            "role": "user",
            "content": user_content,
        })

        return messages


# Singleton instance
chat_service = ChatService()
