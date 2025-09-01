// Player State Management - FRD Section 2.3
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Track, PlayerState } from '../../types';

interface ExtendedPlayerState extends PlayerState {
  isBuffering: boolean;
  bufferProgress: number;
  error: string | null;
  lastPlayedTrack: Track | null;
}

const initialState: ExtendedPlayerState = {
  currentTrack: null,
  isPlaying: false,
  volume: 0.8,
  isMuted: false,
  duration: 0,
  currentTime: 0,
  queue: [],
  queueIndex: -1,
  shuffle: false,
  repeat: 'none',
  crossfadeEnabled: true,
  playbackSpeed: 1,
  isBuffering: false,
  bufferProgress: 0,
  error: null,
  lastPlayedTrack: null,
};

export const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    // Track control actions
    setCurrentTrack: (state, action: PayloadAction<Track | null>) => {
      if (state.currentTrack) {
        state.lastPlayedTrack = state.currentTrack;
      }
      state.currentTrack = action.payload;
      state.currentTime = 0;
      state.error = null;
    },

    // Playback control actions (FRD REQ-PLAYER-001)
    setIsPlaying: (state, action: PayloadAction<boolean>) => {
      state.isPlaying = action.payload;
    },

    play: (state) => {
      state.isPlaying = true;
      state.error = null;
    },

    pause: (state) => {
      state.isPlaying = false;
    },

    togglePlayPause: (state) => {
      state.isPlaying = !state.isPlaying;
    },

    stop: (state) => {
      state.isPlaying = false;
      state.currentTime = 0;
    },

    // Time and progress control
    setCurrentTime: (state, action: PayloadAction<number>) => {
      state.currentTime = action.payload;
    },

    setDuration: (state, action: PayloadAction<number>) => {
      state.duration = action.payload;
    },

    seek: (state, action: PayloadAction<number>) => {
      state.currentTime = Math.max(0, Math.min(action.payload, state.duration));
    },

    seekRelative: (state, action: PayloadAction<number>) => {
      const newTime = state.currentTime + action.payload;
      state.currentTime = Math.max(0, Math.min(newTime, state.duration));
    },

    // Volume control (FRD REQ-PLAYER-002)
    setVolume: (state, action: PayloadAction<number>) => {
      state.volume = Math.max(0, Math.min(1, action.payload));
      if (state.volume > 0) {
        state.isMuted = false;
      }
    },

    toggleMute: (state) => {
      state.isMuted = !state.isMuted;
    },

    setMuted: (state, action: PayloadAction<boolean>) => {
      state.isMuted = action.payload;
    },

    // Playback mode controls
    toggleShuffle: (state) => {
      state.shuffle = !state.shuffle;
    },

    setShuffle: (state, action: PayloadAction<boolean>) => {
      state.shuffle = action.payload;
    },

    cycleRepeat: (state) => {
      const modes: Array<'none' | 'one' | 'all'> = ['none', 'all', 'one'];
      const currentIndex = modes.indexOf(state.repeat);
      state.repeat = modes[(currentIndex + 1) % modes.length];
    },

    setRepeat: (state, action: PayloadAction<'none' | 'one' | 'all'>) => {
      state.repeat = action.payload;
    },

    // Playback speed control (FRD REQ-PLAYER-004)
    setPlaybackSpeed: (state, action: PayloadAction<number>) => {
      state.playbackSpeed = Math.max(0.5, Math.min(2.0, action.payload));
    },

    // Crossfade control (FRD REQ-PLAYER-005)
    toggleCrossfade: (state) => {
      state.crossfadeEnabled = !state.crossfadeEnabled;
    },

    setCrossfadeEnabled: (state, action: PayloadAction<boolean>) => {
      state.crossfadeEnabled = action.payload;
    },

    // Queue navigation
    nextTrack: (state) => {
      if (state.queue.length === 0) return;

      if (state.shuffle) {
        // Random next track
        const availableIndices = state.queue.map((_, index) => index).filter(i => i !== state.queueIndex);
        if (availableIndices.length > 0) {
          const randomIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)];
          state.queueIndex = randomIndex;
          state.currentTrack = state.queue[randomIndex].track;
        }
      } else {
        // Sequential next track
        if (state.queueIndex < state.queue.length - 1) {
          state.queueIndex++;
          state.currentTrack = state.queue[state.queueIndex].track;
        } else if (state.repeat === 'all') {
          state.queueIndex = 0;
          state.currentTrack = state.queue[0].track;
        } else {
          state.isPlaying = false;
        }
      }
      
      state.currentTime = 0;
    },

    previousTrack: (state) => {
      if (state.queue.length === 0) return;

      if (state.currentTime > 3) {
        // Restart current track if more than 3 seconds in
        state.currentTime = 0;
      } else {
        // Go to previous track
        if (state.queueIndex > 0) {
          state.queueIndex--;
          state.currentTrack = state.queue[state.queueIndex].track;
        } else if (state.repeat === 'all') {
          state.queueIndex = state.queue.length - 1;
          state.currentTrack = state.queue[state.queueIndex].track;
        }
        state.currentTime = 0;
      }
    },

    // Queue management
    setQueue: (state, action: PayloadAction<{ queue: typeof state.queue; index?: number }>) => {
      state.queue = action.payload.queue;
      state.queueIndex = action.payload.index ?? 0;
      if (state.queue.length > 0 && state.queueIndex >= 0) {
        state.currentTrack = state.queue[state.queueIndex].track;
      }
    },

    setQueueIndex: (state, action: PayloadAction<number>) => {
      if (action.payload >= 0 && action.payload < state.queue.length) {
        state.queueIndex = action.payload;
        state.currentTrack = state.queue[action.payload].track;
        state.currentTime = 0;
      }
    },

    // Buffering and loading states
    setBuffering: (state, action: PayloadAction<boolean>) => {
      state.isBuffering = action.payload;
    },

    setBufferProgress: (state, action: PayloadAction<number>) => {
      state.bufferProgress = Math.max(0, Math.min(100, action.payload));
    },

    // Error handling
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      if (action.payload) {
        state.isPlaying = false;
        state.isBuffering = false;
      }
    },

    clearError: (state) => {
      state.error = null;
    },

    // Reset player state
    resetPlayer: (state) => {
      state.currentTrack = null;
      state.isPlaying = false;
      state.currentTime = 0;
      state.duration = 0;
      state.isBuffering = false;
      state.bufferProgress = 0;
      state.error = null;
    },
  },
});

export const {
  setCurrentTrack,
  setIsPlaying,
  play,
  pause,
  togglePlayPause,
  stop,
  setCurrentTime,
  setDuration,
  seek,
  seekRelative,
  setVolume,
  toggleMute,
  setMuted,
  toggleShuffle,
  setShuffle,
  cycleRepeat,
  setRepeat,
  setPlaybackSpeed,
  toggleCrossfade,
  setCrossfadeEnabled,
  nextTrack,
  previousTrack,
  setQueue,
  setQueueIndex,
  setBuffering,
  setBufferProgress,
  setError,
  clearError,
  resetPlayer,
} = playerSlice.actions;