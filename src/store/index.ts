// Redux Store Configuration - FRD Section 4.1
import { configureStore } from '@reduxjs/toolkit';
import { playerSlice } from './slices/playerSlice';
import { queueSlice } from './slices/queueSlice';
import { librarySlice } from './slices/librarySlice';
import { searchSlice } from './slices/searchSlice';
import { settingsSlice } from './slices/settingsSlice';
import { mixtapesSlice } from './slices/mixtapesSlice';

export const store = configureStore({
  reducer: {
    player: playerSlice.reducer,
    queue: queueSlice.reducer,
    library: librarySlice.reducer,
    search: searchSlice.reducer,
    settings: settingsSlice.reducer,
    mixtapes: mixtapesSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
  devTools: import.meta.env.DEV,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;