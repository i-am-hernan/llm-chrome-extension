import React, { useEffect } from 'react';
import { browserAPI } from '../adapters';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setFeatureFlags, setFeaturesError } from '../store/featuresSlice';
import { clearChat } from '../store/chatSlice';
import { ChromeMessageResponse, FeatureFlags } from '../shared/types';
import Header from './components/Header';
import ChatContainer from './components/ChatContainer';
import MessageInput from './components/MessageInput';
import ContextIndicator from './components/ContextIndicator';
import ErrorBanner from './components/ErrorBanner';

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const error = useAppSelector((state) => state.chat.error);

  useEffect(() => {
    // Fetch feature flags on load
    fetchFeatureFlags();
  }, []);

  const fetchFeatureFlags = async () => {
    try {
      const response = await browserAPI.runtime.sendMessage<ChromeMessageResponse<FeatureFlags>>({
        type: 'GET_FEATURE_FLAGS',
      });

      if (response.success && response.data) {
        dispatch(setFeatureFlags(response.data));
      } else {
        dispatch(setFeaturesError(response.error || 'Failed to load features'));
      }
    } catch (err) {
      dispatch(setFeaturesError('Failed to communicate with extension'));
    }
  };

  const handleClearChat = () => {
    dispatch(clearChat());
  };

  return (
    <div className="app-container">
      <Header onClearChat={handleClearChat} />
      <ContextIndicator />
      {error && <ErrorBanner message={error} />}
      <ChatContainer />
      <MessageInput />
    </div>
  );
};

export default App;
