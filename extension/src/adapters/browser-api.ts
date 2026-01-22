/**
 * Browser API Adapter
 *
 * Provides a unified API for Chrome and Firefox extensions.
 * No external dependencies required.
 *
 * Firefox uses `browser.*` (Promise-based)
 * Chrome uses `chrome.*` (callback-based, but also supports promises in MV3)
 */

// 1. Manually declare the chrome global and common namespaces
declare namespace chrome.runtime {
  export interface MessageSender { [key: string]: any }
}
declare namespace chrome.tabs {
  export interface Tab { [key: string]: any }
  export interface QueryInfo { [key: string]: any }
  export interface TabActiveInfo { [key: string]: any }
  export interface TabChangeInfo { [key: string]: any }
}

declare const chrome: any;
declare const browser: any;

// 2. Detect which browser API is available
const isFirefox = typeof browser !== 'undefined';
const api = isFirefox ? browser : chrome;

/**
 * Promisify a Chrome callback-based API call
 * Firefox already returns promises, Chrome MV3 mostly does too,
 * but this ensures compatibility with older patterns
 */
function promisify<T>(fn: (...args: unknown[]) => void, ...args: unknown[]): Promise<T> {
  return new Promise((resolve, reject) => {
    fn(...args, (result: T) => {
      if (api.runtime.lastError) {
        reject(new Error(api.runtime.lastError.message));
      } else {
        resolve(result);
      }
    });
  });
}

/**
 * Unified browser API interface
 */
export const browserAPI = {
  /**
   * Runtime API - messaging between extension components
   */
  runtime: {
    /**
     * Send a message to the background script
     */
    sendMessage: <T = unknown>(message: unknown): Promise<T> => {
      return api.runtime.sendMessage(message);
    },

    /**
     * Add a listener for messages
     */
    onMessage: {
      addListener: (
        callback: (
          message: unknown,
          sender: chrome.runtime.MessageSender,
          sendResponse: (response?: unknown) => void
        ) => boolean | void
      ) => {
        api.runtime.onMessage.addListener(callback);
      },
      removeListener: (callback: (...args: unknown[]) => void) => {
        api.runtime.onMessage.removeListener(callback);
      },
    },

    /**
     * Get the extension's URL for a resource
     */
    getURL: (path: string): string => {
      return api.runtime.getURL(path);
    },
  },

  /**
   * Tabs API - interact with browser tabs
   */
  tabs: {
    /**
     * Query for tabs matching criteria
     */
    query: (queryInfo: chrome.tabs.QueryInfo): Promise<chrome.tabs.Tab[]> => {
      return api.tabs.query(queryInfo);
    },

    /**
     * Send a message to a content script in a tab
     */
    sendMessage: <T = unknown>(tabId: number, message: unknown): Promise<T> => {
      return api.tabs.sendMessage(tabId, message);
    },

    /**
     * Tab activation listener
     */
    onActivated: {
      addListener: (callback: (activeInfo: chrome.tabs.TabActiveInfo) => void) => {
        api.tabs.onActivated.addListener(callback);
      },
      removeListener: (callback: (activeInfo: chrome.tabs.TabActiveInfo) => void) => {
        api.tabs.onActivated.removeListener(callback);
      },
    },

    /**
     * Tab update listener
     */
    onUpdated: {
      addListener: (
        callback: (
          tabId: number,
          changeInfo: chrome.tabs.TabChangeInfo,
          tab: chrome.tabs.Tab
        ) => void
      ) => {
        api.tabs.onUpdated.addListener(callback);
      },
      removeListener: (
        callback: (
          tabId: number,
          changeInfo: chrome.tabs.TabChangeInfo,
          tab: chrome.tabs.Tab
        ) => void
      ) => {
        api.tabs.onUpdated.removeListener(callback);
      },
    },
  },

  /**
   * Storage API - persist data
   */
  storage: {
    local: {
      get: <T = Record<string, unknown>>(keys?: string | string[] | null): Promise<T> => {
        return api.storage.local.get(keys) as Promise<T>;
      },
      set: (items: Record<string, unknown>): Promise<void> => {
        return api.storage.local.set(items);
      },
      remove: (keys: string | string[]): Promise<void> => {
        return api.storage.local.remove(keys);
      },
    },
  },

  /**
   * Side Panel API (Chrome only)
   * Firefox uses sidebar_action which is manifest-configured
   */
  sidePanel: isFirefox
    ? null
    : {
        setPanelBehavior: (options: { openPanelOnActionClick: boolean }) => {
          return (api as typeof chrome).sidePanel?.setPanelBehavior(options);
        },
      },

  /**
   * Check if running in Firefox
   */
  isFirefox,

  /**
   * Check if running in Chrome
   */
  isChrome: !isFirefox,
};

export default browserAPI;
