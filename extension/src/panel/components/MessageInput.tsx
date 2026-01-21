import React, { useState, useRef, useEffect } from 'react';
import { browserAPI } from '../../adapters';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { addMessage, setLoading, setError, setPendingAction } from '../../store/chatSlice';
import { Message, ChromeMessageResponse, PageContext, ChatResponse } from '../../shared/types';

const MessageInput: React.FC = () => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dispatch = useAppDispatch();
  const isLoading = useAppSelector((state) => state.chat.isLoading);
  const messages = useAppSelector((state) => state.chat.messages);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  const handleSubmit = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput || isLoading) return;

    // Clear input immediately
    setInput('');

    // Add user message
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmedInput,
      timestamp: Date.now(),
    };
    dispatch(addMessage(userMessage));
    dispatch(setLoading(true));
    dispatch(setError(null));

    try {
      // Get page context first
      const contextResponse = await browserAPI.runtime.sendMessage<ChromeMessageResponse<PageContext>>({
        type: 'GET_PAGE_CONTEXT',
      });

      if (!contextResponse.success) {
        throw new Error(contextResponse.error || 'Failed to get page context');
      }

      // Build conversation history for API
      const conversationHistory = messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      // Send chat message
      const chatResponse = await browserAPI.runtime.sendMessage<ChromeMessageResponse<ChatResponse>>({
        type: 'CHAT_MESSAGE',
        payload: {
          message: trimmedInput,
          context: contextResponse.data,
          conversationHistory,
        },
      });

      if (!chatResponse.success) {
        throw new Error(chatResponse.error || 'Failed to get response');
      }

      // Add assistant message
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: chatResponse.data!.message,
        timestamp: Date.now(),
        pendingAction: chatResponse.data!.actionPlan,
      };
      dispatch(addMessage(assistantMessage));

      // Set pending action if present
      if (chatResponse.data!.actionPlan) {
        dispatch(setPendingAction(chatResponse.data!.actionPlan));
      }
    } catch (err) {
      dispatch(
        setError(err instanceof Error ? err.message : 'An unexpected error occurred')
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="input-container">
      <div className="input-wrapper">
        <textarea
          ref={textareaRef}
          className="message-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about this page..."
          disabled={isLoading}
          rows={1}
        />
        <button
          className="send-button"
          onClick={handleSubmit}
          disabled={isLoading || !input.trim()}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
