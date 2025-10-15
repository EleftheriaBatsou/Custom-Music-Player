// Mixtapes state management
import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { Mixtape, MixtapeTheme } from '../../types';
import { generateMixtape, discoverNewCollaborativeMixtape } from '../../services/integration/mixtapes';

interface MixtapesState {
  mixtapes: Record<string, Mixtape>;
  order: string[]; // ids
  isLoading: boolean;
  error: string | null;
  activeMixtapeId: string | null;
}

const initialState: MixtapesState = {
  mixtapes: {},
  order: [],
  isLoading: false,
  error: null,
  activeMixtapeId: null,
};

export const createMixtape = createAsyncThunk(
  'mixtapes/create',
  async (theme: MixtapeTheme) => {
    const mix = await generateMixtape(theme);
    return mix;
  }
);

export const createCollaborativeMixtape = createAsyncThunk(
  'mixtapes/createCollaborative',
  async (args: { usernames: string[]; theme?: MixtapeTheme }) => {
    const mix = await discoverNewCollaborativeMixtape(args.usernames);
    // adjust theme/name if provided
    if (args.theme && args.theme !== 'Discover New') {
      return { ...mix, name: args.theme, theme: args.theme };
    }
    return mix;
  }
);

export const refreshMixtape = createAsyncThunk(
  'mixtapes/refresh',
  async (idAndTheme: { id: string; theme: MixtapeTheme }) => {
    const mix = await generateMixtape(idAndTheme.theme);
    // preserve id (regenerate content)
    return { ...mix, id: idAndTheme.id };
  }
);

export const mixtapesSlice = createSlice({
  name: 'mixtapes',
  initialState,
  reducers: {
    setActiveMixtape: (state, action: PayloadAction<string | null>) => {
      state.activeMixtapeId = action.payload;
    },
    removeMixtape: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      delete state.mixtapes[id];
      state.order = state.order.filter((m) => m !== id);
      if (state.activeMixtapeId === id) state.activeMixtapeId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createMixtape.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createMixtape.fulfilled, (state, action) => {
        const mix = action.payload;
        state.mixtapes[mix.id] = mix;
        state.order.unshift(mix.id);
        state.isLoading = false;
      })
      .addCase(createMixtape.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to create mixtape';
      })
      .addCase(createCollaborativeMixtape.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createCollaborativeMixtape.fulfilled, (state, action) => {
        const mix = action.payload;
        state.mixtapes[mix.id] = mix;
        state.order.unshift(mix.id);
        state.isLoading = false;
      })
      .addCase(createCollaborativeMixtape.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to create collaborative mixtape';
      })
      .addCase(refreshMixtape.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(refreshMixtape.fulfilled, (state, action) => {
        const mix = action.payload;
        state.mixtapes[mix.id] = mix;
        if (!state.order.includes(mix.id)) {
          state.order.unshift(mix.id);
        }
        state.isLoading = false;
      })
      .addCase(refreshMixtape.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to refresh mixtape';
      });
  },
});

export const { setActiveMixtape, removeMixtape } = mixtapesSlice.actions;