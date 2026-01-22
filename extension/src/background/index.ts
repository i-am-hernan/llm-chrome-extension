// Manually define the chrome namespaces used in this file
declare namespace chrome.runtime {
  export interface MessageSender {
    id?: string;
    url?: string;
    tab?: chrome.tabs.Tab;
    frameId?: number;
  }
}

declare namespace chrome.tabs {
  export interface Tab {
    id?: number;
    index: number;
    windowId: number;
    highlighted: boolean;
    active: boolean;
    [key: string]: any;
  }
}

import { browserAPI } from '../adapters';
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

// Open side panel when extension icon is clicked (Chrome only)
// Firefox uses sidebar_action in manifest which handles this automatically
if (browserAPI.sidePanel) {
  browserAPI.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
}

// Listen for messages from panel and content scripts
browserAPI.runtime.onMessage.addListener(
  (
    message: unknown,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response: ChromeMessageResponse) => void
  ) => {
    const chromeMessage = message as ChromeMessage;
    handleMessage(chromeMessage, sender)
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
    const tabs = await browserAPI.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];

    if (!tab?.id) {
      return { success: false, error: 'No active tab found' };
    }

    const response = await browserAPI.tabs.sendMessage(tab.id, {
      type: 'GET_PAGE_CONTEXT',
    });

    return { success: true, data: response as PageContext };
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
    const tabs = await browserAPI.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];

    if (!tab?.id) {
      return { success: false, error: 'No active tab found' };
    }

    const response = await browserAPI.tabs.sendMessage(tab.id, {
      type: 'EXECUTE_ACTION',
      payload: action,
    });

    return { success: true, data: response as ActionResult };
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
console.log(`LLM Browser Assistant background script loaded (${browserAPI.isFirefox ? 'Firefox' : 'Chrome'})`);
