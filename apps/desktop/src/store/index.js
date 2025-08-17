import { configureStore } from '@reduxjs/toolkit';

const projectSlice = {
  name: 'project',
  initialState: { currentProject: null, projects: [] },
  reducers: {
    setCurrentProject: (state, action) => {
      state.currentProject = action.payload;
    }
  }
};

const uiSlice = {
  name: 'ui', 
  initialState: { currentTime: 0, isPlaying: false, zoom: 1, selectedClipId: null },
  reducers: {
    setCurrentTime: (state, action) => {
      state.currentTime = action.payload;
    },
    setIsPlaying: (state, action) => {
      state.isPlaying = action.payload;
    },
    setZoom: (state, action) => {
      state.zoom = action.payload;
    },
    setSelectedClipId: (state, action) => {
      state.selectedClipId = action.payload;
    }
  }
};

export const store = configureStore({
  reducer: {
    project: (state = projectSlice.initialState, action) => {
      const actionName = action.type?.split('/')[1];
      const reducer = projectSlice.reducers[actionName];
      if (reducer) {
        const newState = { ...state };
        reducer(newState, action);
        return newState;
      }
      return state;
    },
    ui: (state = uiSlice.initialState, action) => {
      const actionName = action.type?.split('/')[1];
      const reducer = uiSlice.reducers[actionName];
      if (reducer) {
        const newState = { ...state };
        reducer(newState, action);
        return newState;
      }
      return state;
    }
  }
});

export const setCurrentTime = (payload) => ({ type: 'ui/setCurrentTime', payload });
export const setIsPlaying = (payload) => ({ type: 'ui/setIsPlaying', payload });
export const setZoom = (payload) => ({ type: 'ui/setZoom', payload });
export const setSelectedClipId = (payload) => ({ type: 'ui/setSelectedClipId', payload });