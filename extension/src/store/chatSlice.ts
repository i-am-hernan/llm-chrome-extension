import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Message, ActionPlan } from '../shared/types';

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  pendingAction: ActionPlan | null;
}

const initialState: ChatState = {
  messages: [],
  isLoading: false,
  error: null,
  pendingAction: null,
};

export const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<Message>) => {
      state.messages.push(action.payload);
    },
    updateMessage: (state, action: PayloadAction<{ id: string; content: string }>) => {
      const message = state.messages.find((m) => m.id === action.payload.id);
      if (message) {
        message.content = action.payload.content;
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setPendingAction: (state, action: PayloadAction<ActionPlan | null>) => {
      state.pendingAction = action.payload;
    },
    clearChat: (state) => {
      state.messages = [];
      state.error = null;
      state.pendingAction = null;
    },
  },
});

export const {
  addMessage,
  updateMessage,
  setLoading,
  setError,
  setPendingAction,
  clearChat,
} = chatSlice.actions;

export default chatSlice.reducer;
