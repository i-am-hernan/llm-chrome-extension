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
  PageContext,
  BrowserAction,
  ActionResult,
  FormData,
  LinkData,
  ButtonData,
} from '../shared/types';

// Listen for messages from background script
browserAPI.runtime.onMessage.addListener(
  (
    message: unknown,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response: unknown) => void
  ) => {
    const chromeMessage = message as ChromeMessage;
    handleMessage(chromeMessage)
      .then(sendResponse)
      .catch((error) => {
        sendResponse({
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      });

    return true; // Keep channel open for async response
  }
);

async function handleMessage(message: ChromeMessage): Promise<unknown> {
  switch (message.type) {
    case 'GET_PAGE_CONTEXT':
      return getPageContext();

    case 'EXECUTE_ACTION':
      return executeAction(message.payload as BrowserAction);

    default:
      throw new Error(`Unknown message type: ${message.type}`);
  }
}

function getPageContext(): PageContext {
  const text = extractPageText();
  const forms = extractForms();
  const links = extractLinks();
  const buttons = extractButtons();

  return {
    url: window.location.href,
    title: document.title,
    content: {
      text,
      forms,
      links,
      buttons,
    },
    timestamp: Date.now(),
  };
}

function extractPageText(): string {
  // Get main content, prioritizing article/main elements
  const mainContent =
    document.querySelector('article') ||
    document.querySelector('main') ||
    document.querySelector('[role="main"]') ||
    document.body;

  // Clone to avoid modifying the actual DOM
  const clone = mainContent.cloneNode(true) as HTMLElement;

  // Remove script, style, and hidden elements
  const removeSelectors = ['script', 'style', 'noscript', 'nav', 'footer', 'header', '[hidden]'];
  removeSelectors.forEach((selector) => {
    clone.querySelectorAll(selector).forEach((el) => el.remove());
  });

  // Get text content and clean it up
  let text = clone.textContent || '';
  text = text.replace(/\s+/g, ' ').trim();

  // Truncate to reasonable size (10k chars)
  const maxLength = 10000;
  if (text.length > maxLength) {
    text = text.substring(0, maxLength) + '...';
  }

  return text;
}

function extractForms(): FormData[] {
  const forms: FormData[] = [];
  const formElements = document.querySelectorAll('form');

  formElements.forEach((form, index) => {
    const fields: FormData['fields'] = [];

    // Get all input, select, and textarea elements
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach((input) => {
      const inputEl = input as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
      const label = getFieldLabel(inputEl);

      fields.push({
        type: inputEl.type || inputEl.tagName.toLowerCase(),
        name: inputEl.name || undefined,
        id: inputEl.id || undefined,
        placeholder: (inputEl as HTMLInputElement).placeholder || undefined,
        value: inputEl.type === 'password' ? undefined : inputEl.value || undefined,
        label,
      });
    });

    if (fields.length > 0) {
      forms.push({
        id: form.id || undefined,
        name: form.name || undefined,
        action: form.action || undefined,
        fields,
      });
    }
  });

  return forms.slice(0, 10); // Limit to 10 forms
}

function getFieldLabel(input: HTMLElement): string | undefined {
  // Try to find associated label
  const id = input.id;
  if (id) {
    const label = document.querySelector(`label[for="${id}"]`);
    if (label) {
      return label.textContent?.trim();
    }
  }

  // Try parent label
  const parentLabel = input.closest('label');
  if (parentLabel) {
    return parentLabel.textContent?.trim();
  }

  return undefined;
}

function extractLinks(): LinkData[] {
  const links: LinkData[] = [];
  const linkElements = document.querySelectorAll('a[href]');

  linkElements.forEach((link) => {
    const anchor = link as HTMLAnchorElement;
    const text = anchor.textContent?.trim();

    if (text && anchor.href && !anchor.href.startsWith('javascript:')) {
      links.push({
        text: text.substring(0, 100), // Truncate long link text
        href: anchor.href,
      });
    }
  });

  // Return unique links, limited to 50
  const uniqueLinks = links.filter(
    (link, index, self) => index === self.findIndex((l) => l.href === link.href)
  );

  return uniqueLinks.slice(0, 50);
}

function extractButtons(): ButtonData[] {
  const buttons: ButtonData[] = [];

  // Get button elements
  const buttonElements = document.querySelectorAll(
    'button, input[type="button"], input[type="submit"], [role="button"]'
  );

  buttonElements.forEach((button, index) => {
    const text =
      button.textContent?.trim() ||
      (button as HTMLInputElement).value ||
      button.getAttribute('aria-label') ||
      '';

    if (text) {
      buttons.push({
        text: text.substring(0, 100),
        selector: generateSelector(button as HTMLElement),
        type: (button as HTMLButtonElement).type || undefined,
      });
    }
  });

  return buttons.slice(0, 30); // Limit to 30 buttons
}

function generateSelector(element: HTMLElement): string {
  // Try ID first
  if (element.id) {
    return `#${CSS.escape(element.id)}`;
  }

  // Try unique class combination
  if (element.className && typeof element.className === 'string') {
    const classes = element.className.split(' ').filter((c) => c.trim());
    if (classes.length > 0) {
      const selector = '.' + classes.map((c) => CSS.escape(c)).join('.');
      const matches = document.querySelectorAll(selector);
      if (matches.length === 1) {
        return selector;
      }
    }
  }

  // Fall back to nth-child path
  const path: string[] = [];
  let current: HTMLElement | null = element;

  while (current && current !== document.body) {
    const parent: HTMLElement | null = current.parentElement;
    if (!parent) break;

    const siblings = Array.from(parent.children);
    const index = siblings.indexOf(current) + 1;
    const tagName = current.tagName.toLowerCase();

    path.unshift(`${tagName}:nth-child(${index})`);
    current = parent;
  }

  return path.join(' > ');
}

async function executeAction(action: BrowserAction): Promise<ActionResult> {
  try {
    const element = document.querySelector(action.selector) as HTMLElement;

    if (!element) {
      return {
        actionId: action.id,
        success: false,
        error: `Element not found: ${action.selector}`,
      };
    }

    switch (action.type) {
      case 'click':
        element.click();
        break;

      case 'type':
        if (action.value !== undefined) {
          if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
            element.focus();
            element.value = action.value;
            element.dispatchEvent(new Event('input', { bubbles: true }));
            element.dispatchEvent(new Event('change', { bubbles: true }));
          } else {
            return {
              actionId: action.id,
              success: false,
              error: 'Element is not an input field',
            };
          }
        }
        break;

      case 'scroll':
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        break;

      case 'navigate':
        if (element instanceof HTMLAnchorElement) {
          window.location.href = element.href;
        } else {
          return {
            actionId: action.id,
            success: false,
            error: 'Element is not a link',
          };
        }
        break;

      case 'extract':
        return {
          actionId: action.id,
          success: true,
          result: element.textContent?.trim(),
        };

      default:
        return {
          actionId: action.id,
          success: false,
          error: `Unknown action type: ${action.type}`,
        };
    }

    return {
      actionId: action.id,
      success: true,
    };
  } catch (error) {
    return {
      actionId: action.id,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

// Log when content script loads
console.log(`LLM Browser Assistant content script loaded (${browserAPI.isFirefox ? 'Firefox' : 'Chrome'})`);
