import json
import uuid
from typing import Optional
from app.models import ActionPlan, BrowserAction, ActionType
from app.config import settings


class ActionPlanner:
    """Parses LLM responses to extract action plans."""

    # JSON schema for action plans that the LLM should follow
    ACTION_SCHEMA = """
{
  "has_action": boolean,  // Whether the response includes actions to perform
  "message": string,      // The text response to show the user
  "action_plan": {        // Only include if has_action is true
    "reasoning": string,  // Why these actions are needed
    "risks": [string],    // Potential risks or side effects
    "reversible": boolean,// Whether actions can be undone
    "actions": [
      {
        "type": "click" | "type" | "scroll" | "navigate" | "extract",
        "selector": string,    // CSS selector for the element
        "value": string,       // Only for "type" actions
        "description": string, // Human-readable description
        "confidence": number   // 0-1 confidence score
      }
    ]
  }
}
"""

    @staticmethod
    def get_system_prompt(browser_actions_enabled: bool) -> str:
        """Generate the system prompt based on feature flags."""
        base_prompt = """You are a helpful browser assistant. You can see the current webpage content and help users with questions about it.

When responding:
1. Be concise and helpful
2. Reference specific content from the page when relevant
3. If the user asks about something not on the page, let them know
"""

        if browser_actions_enabled:
            base_prompt += f"""
You also have the ability to help users perform actions on the page. When the user requests an action:
1. Analyze if the action is possible based on the available elements
2. If possible, include an action plan in your response
3. Always explain what will happen before executing
4. Only include actions for elements that exist on the page

Available action types:
- click: Click on a button or link
- type: Enter text into an input field
- scroll: Scroll an element into view
- navigate: Navigate to a link
- extract: Extract text content from an element

IMPORTANT: You must respond with valid JSON matching this schema:
{ActionPlanner.ACTION_SCHEMA}

If no action is needed, set has_action to false and only include the message field.
Allowed actions: {settings.allowed_actions}
Maximum actions per response: {settings.max_actions_per_turn}
"""
        else:
            base_prompt += """
Note: Browser action capabilities are currently disabled. You can only answer questions about the page content.

Respond with valid JSON matching this schema:
{
  "has_action": false,
  "message": string
}
"""

        return base_prompt

    @staticmethod
    def parse_response(llm_response: str) -> tuple[str, Optional[ActionPlan]]:
        """Parse the LLM response to extract message and action plan."""
        try:
            # Try to parse as JSON
            # Handle potential markdown code blocks
            response_text = llm_response.strip()
            if response_text.startswith("```"):
                # Remove markdown code block
                lines = response_text.split("\n")
                response_text = "\n".join(lines[1:-1])

            data = json.loads(response_text)

            message = data.get("message", "")

            if not data.get("has_action", False):
                return message, None

            action_plan_data = data.get("action_plan")
            if not action_plan_data:
                return message, None

            # Parse actions
            actions = []
            for action_data in action_plan_data.get("actions", []):
                try:
                    action_type = ActionType(action_data["type"])

                    # Validate action type is allowed
                    if action_type.value not in settings.allowed_actions:
                        continue

                    action = BrowserAction(
                        id=str(uuid.uuid4()),
                        type=action_type,
                        selector=action_data["selector"],
                        value=action_data.get("value"),
                        description=action_data["description"],
                        confidence=action_data.get("confidence", 0.8),
                    )
                    actions.append(action)
                except (KeyError, ValueError):
                    continue

            if not actions:
                return message, None

            # Limit actions
            actions = actions[:settings.max_actions_per_turn]

            action_plan = ActionPlan(
                actions=actions,
                reasoning=action_plan_data.get("reasoning", ""),
                risks=action_plan_data.get("risks", []),
                reversible=action_plan_data.get("reversible", False),
            )

            return message, action_plan

        except json.JSONDecodeError:
            # If not valid JSON, treat the entire response as a message
            return llm_response, None
        except Exception:
            return llm_response, None
