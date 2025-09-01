// Search State Management
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Track, Playlist, Album, Artist, SearchResult } from '../../types';

interface SearchState {
  query: string;
  results: SearchResult[];
  suggestions: string[];
  recentSearches: string[];
  isLoading: boolean;
  error: string | null;
  filters: {
    type: 'all' | 'track' | 'playlist' | 'album' | 'artist';
    genre?: string;
    year?: number;
    duration?: 'short' | 'medium' | 'long';
  };
}

const initialState: SearchState = {
  query: '',
  results: [],
  suggestions: [],
  recentSearches: [],
  isLoading: false,
  error: null,
  filters: {
    type: 'all',
  },
};

export const searchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: {
    setQuery: (state, action: PayloadAction<string>) => {
      state.query = action.payload;
    },

    setResults: (state, action: PayloadAction<SearchResult[]>) => {
      state.results = action.payload;
    },

    setSuggestions: (state, action: PayloadAction<string[]>) => {
      state.suggestions = action.payload;
    },

    addRecentSearch: (state, action: PayloadAction<string>) => {
      const query = action.payload.trim();
      if (query && !state.recentSearches.includes(query)) {
        state.recentSearches.unshift(query);
        if (state.recentSearches.length > 10) {
          state.recentSearches = state.recentSearches.slice(0, 10);
        }
      }
    },

    clearRecentSearches: (state) => {
      state.recentSearches = [];
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    setFilters: (state, action: PayloadAction<Partial<SearchState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },

    clearSearch: (state) => {
      state.query = '';
      state.results = [];
      state.error = null;
      state.isLoading = false;
    },
  },
});

export const {
  setQuery,
  setResults,
  setSuggestions,
  addRecentSearch,
  clearRecentSearches,
  setLoading,
  setError,
  setFilters,
  clearSearch,
} = searchSlice.actions;