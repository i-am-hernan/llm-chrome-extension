import React from 'react';
import { Message } from '../../shared/types';
import ActionPreview from './ActionPreview';

interface MessageListProps {
  messages: Message[];
}

const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  return (
    <div className="message-list">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`message message-${message.role}`}
        >
          <span className="message-role">{message.role}</span>
          <div className="message-bubble">
            {message.content}
          </div>
          {message.pendingAction && (
            <ActionPreview actionPlan={message.pendingAction} />
          )}
        </div>
      ))}
    </div>
  );
};

export default MessageList;
