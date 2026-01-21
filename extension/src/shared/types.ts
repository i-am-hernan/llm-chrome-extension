// Message types for chat
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  pendingAction?: ActionPlan;
}

// Browser action types
export type ActionType = 'click' | 'type' | 'scroll' | 'navigate' | 'extract';

export interface BrowserAction {
  id: string;
  type: ActionType;
  selector: string;
  value?: string;
  description: string;
  confidence: number;
}

export interface ActionPlan {
  actions: BrowserAction[];
  reasoning: string;
  risks: string[];
  reversible: boolean;
}

export interface ActionResult {
  actionId: string;
  success: boolean;
  error?: string;
  result?: unknown;
}

// Page context types
export interface PageContext {
  url: string;
  title: string;
  content: {
    text: string;
    forms?: FormData[];
    links?: LinkData[];
    buttons?: ButtonData[];
  };
  timestamp: number;
}

export interface FormData {
  id?: string;
  name?: string;
  action?: string;
  fields: FormFieldData[];
}

export interface FormFieldData {
  type: string;
  name?: string;
  id?: string;
  placeholder?: string;
  value?: string;
  label?: string;
}

export interface LinkData {
  text: string;
  href: string;
}

export interface ButtonData {
  text: string;
  selector: string;
  type?: string;
}

// Feature flags
export interface FeatureFlags {
  browserActionsEnabled: boolean;
  allowedActions: ActionType[];
  requireConfirmation: boolean;
  maxActionsPerTurn: number;
}

// API types
export interface ChatRequest {
  message: string;
  context: PageContext;
  conversationHistory: Array<{ role: string; content: string }>;
}

export interface ChatResponse {
  message: string;
  actionPlan?: ActionPlan;
}

// Chrome message types
export type MessageType =
  | 'GET_PAGE_CONTEXT'
  | 'CHAT_MESSAGE'
  | 'EXECUTE_ACTION'
  | 'GET_FEATURE_FLAGS'
  | 'ACTION_RESULT';

export interface ChromeMessage<T = unknown> {
  type: MessageType;
  payload?: T;
}

export interface ChromeMessageResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
