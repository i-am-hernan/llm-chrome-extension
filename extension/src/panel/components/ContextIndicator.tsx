import React, { useState, useEffect } from 'react';
import { browserAPI } from '../../adapters';

const ContextIndicator: React.FC = () => {
  const [currentUrl, setCurrentUrl] = useState<string>('');

  useEffect(() => {
    // Get initial URL
    updateCurrentUrl();

    // Listen for tab changes
    const handleTabActivated = () => {
      updateCurrentUrl();
    };

    browserAPI.tabs.onActivated.addListener(handleTabActivated);
    browserAPI.tabs.onUpdated.addListener(handleTabActivated);

    return () => {
      browserAPI.tabs.onActivated.removeListener(handleTabActivated);
      browserAPI.tabs.onUpdated.removeListener(handleTabActivated);
    };
  }, []);

  const updateCurrentUrl = async () => {
    try {
      const tabs = await browserAPI.tabs.query({ active: true, currentWindow: true });
      const tab = tabs[0];
      if (tab?.url) {
        setCurrentUrl(tab.url);
      }
    } catch {
      // Ignore errors
    }
  };

  if (!currentUrl) {
    return null;
  }

  // Format URL for display
  let displayUrl = currentUrl;
  try {
    const url = new URL(currentUrl);
    displayUrl = url.hostname + url.pathname;
    if (displayUrl.length > 50) {
      displayUrl = displayUrl.substring(0, 47) + '...';
    }
  } catch {
    // Use original if parsing fails
  }

  return (
    <div className="context-indicator">
      <svg
        className="context-indicator-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
      </svg>
      <span className="context-url" title={currentUrl}>
        {displayUrl}
      </span>
    </div>
  );
};

export default ContextIndicator;
