import React from 'react';
import { useAppSelector } from '../../store/hooks';

interface HeaderProps {
  onClearChat: () => void;
}

const Header: React.FC<HeaderProps> = ({ onClearChat }) => {
  const { flags, isLoaded } = useAppSelector((state) => state.features);

  return (
    <header className="header">
      <h1 className="header-title">LLM Assistant</h1>
      <div className="header-actions">
        {isLoaded && (
          <span
            className={`feature-indicator ${flags.browserActionsEnabled ? 'enabled' : ''}`}
          >
            {flags.browserActionsEnabled ? 'Actions On' : 'Actions Off'}
          </span>
        )}
        <button
          className="icon-button"
          onClick={onClearChat}
          title="Clear chat"
          aria-label="Clear chat"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
          </svg>
        </button>
      </div>
    </header>
  );
};

export default Header;
