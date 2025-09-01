// Library State Management - FRD Section 2.4.1
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Track, Playlist } from '../../types';

interface LibraryState {
  likedTracks: Track[];
  playlists: Playlist[];
  recentlyPlayed: Track[];
  isLoading: boolean;
  error: string | null;
}

const initialState: LibraryState = {
  likedTracks: [],
  playlists: [],
  recentlyPlayed: [],
  isLoading: false,
  error: null,
};

export const librarySlice = createSlice({
  name: 'library',
  initialState,
  reducers: {
    setLikedTracks: (state, action: PayloadAction<Track[]>) => {
      state.likedTracks = action.payload;
    },
    
    toggleLikeTrack: (state, action: PayloadAction<Track>) => {
      const track = action.payload;
      const existingIndex = state.likedTracks.findIndex(t => t.id === track.id);
      
      if (existingIndex >= 0) {
        state.likedTracks.splice(existingIndex, 1);
      } else {
        state.likedTracks.push(track);
      }
    },

    setPlaylists: (state, action: PayloadAction<Playlist[]>) => {
      state.playlists = action.payload;
    },

    addPlaylist: (state, action: PayloadAction<Playlist>) => {
      state.playlists.push(action.payload);
    },

    updatePlaylist: (state, action: PayloadAction<Playlist>) => {
      const index = state.playlists.findIndex(p => p.id === action.payload.id);
      if (index >= 0) {
        state.playlists[index] = action.payload;
      }
    },

    removePlaylist: (state, action: PayloadAction<string>) => {
      state.playlists = state.playlists.filter(p => p.id !== action.payload);
    },

    addToRecentlyPlayed: (state, action: PayloadAction<Track>) => {
      const track = action.payload;
      state.recentlyPlayed = state.recentlyPlayed.filter(t => t.id !== track.id);
      state.recentlyPlayed.unshift(track);
      
      if (state.recentlyPlayed.length > 100) {
        state.recentlyPlayed = state.recentlyPlayed.slice(0, 100);
      }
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
  setLikedTracks,
  toggleLikeTrack,
  setPlaylists,
  addPlaylist,
  updatePlaylist,
  removePlaylist,
  addToRecentlyPlayed,
  setLoading,
  setError,
} = librarySlice.actions;