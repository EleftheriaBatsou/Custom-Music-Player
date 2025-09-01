// Queue Management State - FRD Section 2.3.2
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { QueueItem, Track } from '../../types';

interface QueueState {
  items: QueueItem[];
  history: QueueItem[];
  maxHistorySize: number;
  shuffle: boolean;
}

const initialState: QueueState = {
  items: [],
  history: [],
  maxHistorySize: 50,
  shuffle: false,
};

export const queueSlice = createSlice({
  name: 'queue',
  initialState,
  reducers: {
    addToQueue: (state, action: PayloadAction<{ track: Track; source: QueueItem['source'] }>) => {
      const queueItem: QueueItem = {
        track: action.payload.track,
        id: `queue_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        addedAt: new Date(),
        source: action.payload.source,
      };
      state.items.push(queueItem);
    },

    removeFromQueue: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },

    reorderQueue: (state, action: PayloadAction<{ fromIndex: number; toIndex: number }>) => {
      const { fromIndex, toIndex } = action.payload;
      if (fromIndex >= 0 && fromIndex < state.items.length && toIndex >= 0 && toIndex < state.items.length) {
        const item = state.items[fromIndex];
        state.items.splice(fromIndex, 1);
        state.items.splice(toIndex, 0, item);
      }
    },

    clearQueue: (state) => {
      state.items = [];
    },

    addToHistory: (state, action: PayloadAction<QueueItem>) => {
      state.history.unshift(action.payload);
      if (state.history.length > state.maxHistorySize) {
        state.history = state.history.slice(0, state.maxHistorySize);
      }
    },

    clearHistory: (state) => {
      state.history = [];
    },

    toggleShuffle: (state) => {
      state.shuffle = !state.shuffle;
    },
  },
});

export const {
  addToQueue,
  removeFromQueue,
  reorderQueue,
  clearQueue,
  addToHistory,
  clearHistory,
  toggleShuffle,
} = queueSlice.actions;