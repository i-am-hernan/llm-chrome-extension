import React, { useRef, useEffect } from 'react';
import { useAppSelector } from '../../store/hooks';
import MessageList from './MessageList';
import LoadingIndicator from './LoadingIndicator';

const ChatContainer: React.FC = () => {
  const messages = useAppSelector((state) => state.chat.messages);
  const isLoading = useAppSelector((state) => state.chat.isLoading);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="chat-container">
        <div className="empty-state">
          <div className="empty-state-icon">💬</div>
          <h2 className="empty-state-title">Start a conversation</h2>
          <p className="empty-state-text">
            Ask questions about the current page or request actions to be performed.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container" ref={containerRef}>
      <MessageList messages={messages} />
      {isLoading && <LoadingIndicator />}
    </div>
  );
};

export default ChatContainer;
