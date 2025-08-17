import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  isDarkMode: boolean;
  currentTime: number;
  isPlaying: boolean;
  zoom: number;
  selectedClipId: string | null;
  showEffectsPanel: boolean;
  showTransitionsPanel: boolean;
  showTextPanel: boolean;
  showAudioPanel: boolean;
}

const initialState: UIState = {
  isDarkMode: true,
  currentTime: 0,
  isPlaying: false,
  zoom: 1,
  selectedClipId: null,
  showEffectsPanel: false,
  showTransitionsPanel: false,
  showTextPanel: false,
  showAudioPanel: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setDarkMode: (state, action: PayloadAction<boolean>) => {
      state.isDarkMode = action.payload;
    },
    setCurrentTime: (state, action: PayloadAction<number>) => {
      state.currentTime = action.payload;
    },
    setIsPlaying: (state, action: PayloadAction<boolean>) => {
      state.isPlaying = action.payload;
    },
    setZoom: (state, action: PayloadAction<number>) => {
      state.zoom = action.payload;
    },
    setSelectedClipId: (state, action: PayloadAction<string | null>) => {
      state.selectedClipId = action.payload;
    },
    toggleEffectsPanel: (state) => {
      state.showEffectsPanel = !state.showEffectsPanel;
      state.showTransitionsPanel = false;
      state.showTextPanel = false;
      state.showAudioPanel = false;
    },
    toggleTransitionsPanel: (state) => {
      state.showTransitionsPanel = !state.showTransitionsPanel;
      state.showEffectsPanel = false;
      state.showTextPanel = false;
      state.showAudioPanel = false;
    },
    toggleTextPanel: (state) => {
      state.showTextPanel = !state.showTextPanel;
      state.showEffectsPanel = false;
      state.showTransitionsPanel = false;
      state.showAudioPanel = false;
    },
    toggleAudioPanel: (state) => {
      state.showAudioPanel = !state.showAudioPanel;
      state.showEffectsPanel = false;
      state.showTransitionsPanel = false;
      state.showTextPanel = false;
    },
    hideAllPanels: (state) => {
      state.showEffectsPanel = false;
      state.showTransitionsPanel = false;
      state.showTextPanel = false;
      state.showAudioPanel = false;
    },
  },
});

export const {
  setDarkMode,
  setCurrentTime,
  setIsPlaying,
  setZoom,
  setSelectedClipId,
  toggleEffectsPanel,
  toggleTransitionsPanel,
  toggleTextPanel,
  toggleAudioPanel,
  hideAllPanels,
} = uiSlice.actions;

export default uiSlice.reducer;