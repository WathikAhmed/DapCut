import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Project, VideoClip, AudioClip, TextClip } from '@dapcut/core';

interface ProjectState {
  currentProject: Project | null;
  projects: Project[];
  isLoading: boolean;
  error: string | null;
}

const initialState: ProjectState = {
  currentProject: null,
  projects: [],
  isLoading: false,
  error: null,
};

const projectSlice = createSlice({
  name: 'project',
  initialState,
  reducers: {
    setCurrentProject: (state, action: PayloadAction<Project>) => {
      state.currentProject = action.payload;
    },
    addVideoClip: (state, action: PayloadAction<VideoClip>) => {
      if (state.currentProject) {
        state.currentProject.videoTracks.push(action.payload);
      }
    },
    addAudioClip: (state, action: PayloadAction<AudioClip>) => {
      if (state.currentProject) {
        state.currentProject.audioTracks.push(action.payload);
      }
    },
    addTextClip: (state, action: PayloadAction<TextClip>) => {
      if (state.currentProject) {
        state.currentProject.textTracks.push(action.payload);
      }
    },
    updateClip: (state, action: PayloadAction<{ id: string; updates: any }>) => {
      if (!state.currentProject) return;
      
      const { id, updates } = action.payload;
      const updateTrack = (tracks: any[]) => {
        const index = tracks.findIndex(clip => clip.id === id);
        if (index !== -1) {
          tracks[index] = { ...tracks[index], ...updates };
        }
      };

      updateTrack(state.currentProject.videoTracks);
      updateTrack(state.currentProject.audioTracks);
      updateTrack(state.currentProject.textTracks);
    },
    removeClip: (state, action: PayloadAction<string>) => {
      if (!state.currentProject) return;
      
      const clipId = action.payload;
      state.currentProject.videoTracks = state.currentProject.videoTracks.filter(clip => clip.id !== clipId);
      state.currentProject.audioTracks = state.currentProject.audioTracks.filter(clip => clip.id !== clipId);
      state.currentProject.textTracks = state.currentProject.textTracks.filter(clip => clip.id !== clipId);
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const {
  setCurrentProject,
  addVideoClip,
  addAudioClip,
  addTextClip,
  updateClip,
  removeClip,
  setLoading,
  setError,
} = projectSlice.actions;

export default projectSlice.reducer;