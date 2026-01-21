import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { FeatureFlags } from '../shared/types';

interface FeaturesState {
  flags: FeatureFlags;
  isLoaded: boolean;
  error: string | null;
}

const initialState: FeaturesState = {
  flags: {
    browserActionsEnabled: false,
    allowedActions: [],
    requireConfirmation: true,
    maxActionsPerTurn: 5,
  },
  isLoaded: false,
  error: null,
};

export const featuresSlice = createSlice({
  name: 'features',
  initialState,
  reducers: {
    setFeatureFlags: (state, action: PayloadAction<FeatureFlags>) => {
      state.flags = action.payload;
      state.isLoaded = true;
      state.error = null;
    },
    setFeaturesError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoaded = true;
    },
    resetFeatures: (state) => {
      state.flags = initialState.flags;
      state.isLoaded = false;
      state.error = null;
    },
  },
});

export const { setFeatureFlags, setFeaturesError, resetFeatures } = featuresSlice.actions;

export default featuresSlice.reducer;
