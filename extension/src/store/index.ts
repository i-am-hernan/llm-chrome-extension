import { configureStore } from '@reduxjs/toolkit';
import chatReducer from './chatSlice';
import featuresReducer from './featuresSlice';

export const store = configureStore({
  reducer: {
    chat: chatReducer,
    features: featuresReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
