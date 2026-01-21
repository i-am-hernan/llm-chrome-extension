import React from 'react';

const LoadingIndicator: React.FC = () => {
  return (
    <div className="message message-assistant">
      <span className="message-role">assistant</span>
      <div className="loading-indicator">
        <div className="loading-dots">
          <div className="loading-dot" />
          <div className="loading-dot" />
          <div className="loading-dot" />
        </div>
      </div>
    </div>
  );
};

export default LoadingIndicator;
