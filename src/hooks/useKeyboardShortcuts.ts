// Keyboard Shortcuts Hook - Premium Feature
import { useEffect, useRef } from 'react';
import { useAppSelector, useAppDispatch } from '../store';
import { playerSlice } from '../store/slices/playerSlice';
import { queueSlice } from '../store/slices/queueSlice';
import { KeyboardShortcuts } from '../services/external/KeyboardShortcuts';

interface UseKeyboardShortcutsProps {
  onOpenSearch?: () => void;
  onCloseModal?: () => void;
  onToggleQueue?: () => void;
  onToggleFullscreen?: () => void;
}

export const useKeyboardShortcuts = (props: UseKeyboardShortcutsProps = {}) => {
  const dispatch = useAppDispatch();
  const shortcutsRef = useRef<KeyboardShortcuts | null>(null);
  
  // Redux state
  const { currentTrack, isPlaying, volume, isMuted, shuffle, repeat } = useAppSelector(state => state.player);
  const { premium } = useAppSelector(state => state.settings);
  const shortcutsEnabled = premium.featuresEnabled.keyboardShortcuts;

  useEffect(() => {
    if (!shortcutsEnabled) return;

    // Initialize keyboard shortcuts
    shortcutsRef.current = new KeyboardShortcuts();
    
    // Set up callbacks
    shortcutsRef.current.setCallbacks({
      togglePlayPause: () => {
        dispatch(playerSlice.actions.togglePlayPause());
      },

      play: () => {
        if (!isPlaying) {
          dispatch(playerSlice.actions.play());
        }
      },

      pause: () => {
        if (isPlaying) {
          dispatch(playerSlice.actions.pause());
        }
      },

      previousTrack: () => {
        dispatch(playerSlice.actions.previousTrack());
      },

      nextTrack: () => {
        dispatch(playerSlice.actions.nextTrack());
      },

      volumeUp: () => {
        const newVolume = Math.min(1, volume + 0.1);
        dispatch(playerSlice.actions.setVolume(newVolume));
      },

      volumeDown: () => {
        const newVolume = Math.max(0, volume - 0.1);
        dispatch(playerSlice.actions.setVolume(newVolume));
      },

      mute: () => {
        dispatch(playerSlice.actions.toggleMute());
      },

      seekForward: () => {
        // Seek forward 10 seconds
        dispatch(playerSlice.actions.seekRelative(10));
      },

      seekBackward: () => {
        // Seek backward 10 seconds
        dispatch(playerSlice.actions.seekRelative(-10));
      },

      toggleShuffle: () => {
        dispatch(queueSlice.actions.toggleShuffle());
      },

      toggleRepeat: () => {
        const nextRepeat = repeat === 'none' ? 'all' : repeat === 'all' ? 'one' : 'none';
        dispatch(playerSlice.actions.setRepeat(nextRepeat));
      },

      openSearch: () => {
        props.onOpenSearch?.();
      },

      closeModal: () => {
        props.onCloseModal?.();
      },

      toggleQueue: () => {
        props.onToggleQueue?.();
      },

      toggleFullscreen: () => {
        props.onToggleFullscreen?.();
      },
    });

    // Update current track
    shortcutsRef.current.updateCurrentTrack(currentTrack);

    return () => {
      shortcutsRef.current?.dispose();
    };
  }, [shortcutsEnabled, dispatch, currentTrack, isPlaying, volume, shuffle, repeat, props]);

  // Update current track when it changes
  useEffect(() => {
    if (shortcutsRef.current) {
      shortcutsRef.current.updateCurrentTrack(currentTrack);
    }
  }, [currentTrack]);

  // Enable/disable shortcuts based on settings
  useEffect(() => {
    if (shortcutsRef.current) {
      if (shortcutsEnabled) {
        shortcutsRef.current.enable();
      } else {
        shortcutsRef.current.disable();
      }
    }
  }, [shortcutsEnabled]);

  return {
    shortcuts: shortcutsRef.current,
    isEnabled: shortcutsEnabled,
    getAllShortcuts: () => shortcutsRef.current?.getAllShortcuts() || [],
    getShortcutsByCategory: () => shortcutsRef.current?.getShortcutsByCategory() || {},
  };
};