import {
  ChromeMessage,
  ChromeMessageResponse,
  PageContext,
  ChatRequest,
  ChatResponse,
  FeatureFlags,
  BrowserAction,
  ActionResult,
} from '../shared/types';

const API_BASE_URL = 'http://localhost:8000';

// Open side panel when extension icon is clicked
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

// Listen for messages from side panel and content scripts
chrome.runtime.onMessage.addListener(
  (
    message: ChromeMessage,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response: ChromeMessageResponse) => void
  ) => {
    handleMessage(message, sender)
      .then(sendResponse)
      .catch((error) => {
        sendResponse({
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      });

    // Return true to indicate we will respond asynchronously
    return true;
  }
);

async function handleMessage(
  message: ChromeMessage,
  sender: chrome.runtime.MessageSender
): Promise<ChromeMessageResponse> {
  switch (message.type) {
    case 'GET_PAGE_CONTEXT':
      return handleGetPageContext();

    case 'CHAT_MESSAGE':
      return handleChatMessage(message.payload as ChatRequest);

    case 'EXECUTE_ACTION':
      return handleExecuteAction(message.payload as BrowserAction);

    case 'GET_FEATURE_FLAGS':
      return handleGetFeatureFlags();

    default:
      return { success: false, error: `Unknown message type: ${message.type}` };
  }
}

async function handleGetPageContext(): Promise<ChromeMessageResponse<PageContext>> {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab?.id) {
      return { success: false, error: 'No active tab found' };
    }

    const response = await chrome.tabs.sendMessage(tab.id, {
      type: 'GET_PAGE_CONTEXT',
    });

    return { success: true, data: response };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get page context',
    };
  }
}

async function handleChatMessage(
  payload: ChatRequest
): Promise<ChromeMessageResponse<ChatResponse>> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: payload.message,
        context: payload.context,
        conversation_history: payload.conversationHistory,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to send chat message',
    };
  }
}

async function handleExecuteAction(
  action: BrowserAction
): Promise<ChromeMessageResponse<ActionResult>> {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab?.id) {
      return { success: false, error: 'No active tab found' };
    }

    const response = await chrome.tabs.sendMessage(tab.id, {
      type: 'EXECUTE_ACTION',
      payload: action,
    });

    return { success: true, data: response };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to execute action',
    };
  }
}

async function handleGetFeatureFlags(): Promise<ChromeMessageResponse<FeatureFlags>> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/features`);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    // Return default flags if backend is unavailable
    return {
      success: true,
      data: {
        browserActionsEnabled: false,
        allowedActions: [],
        requireConfirmation: true,
        maxActionsPerTurn: 5,
      },
    };
  }
}

// Log when background script loads
console.log('LLM Browser Assistant background script loaded');
