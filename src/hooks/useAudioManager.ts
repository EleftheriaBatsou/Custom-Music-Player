// Audio Manager Hook - Integration Layer
import { useEffect, useState, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { AudioEngine } from '../services/audio/AudioEngine';
import { MusicService } from '../services/api/MusicService';
import { AudioStateManager } from '../services/integration/AudioStateManager';
import { store } from '../store';

export const useAudioManager = () => {
  const dispatch = useAppDispatch();
  const playerState = useAppSelector((state) => state.player);
  const [audioStateManager, setAudioStateManager] = useState<AudioStateManager | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initializationRef = useRef(false);

  useEffect(() => {
    const initializeAudioManager = async () => {
      if (initializationRef.current) return;
      initializationRef.current = true;

      try {
        // Create audio engine and music service
        const audioEngine = new AudioEngine();
        const musicService = new MusicService();

        // Initialize audio engine
        await audioEngine.initialize();

        // Create audio state manager
        const manager = new AudioStateManager(store, audioEngine, musicService);
        await manager.initialize();

        setAudioStateManager(manager);
        setIsInitialized(true);
        setError(null);
      } catch (err) {
        console.error('Failed to initialize audio manager:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setIsInitialized(false);
      }
    };

    initializeAudioManager();

    // Cleanup on unmount
    return () => {
      audioStateManager?.cleanup();
    };
  }, []);

  // Preload next track when current track is near end
  useEffect(() => {
    if (!audioStateManager || !playerState.currentTrack) return;

    const { currentTime, duration } = playerState;
    const timeRemaining = duration - currentTime;

    // Preload when 30 seconds remaining
    if (timeRemaining <= 30 && timeRemaining > 29) {
      audioStateManager.preloadNextTrack().catch(console.warn);
    }
  }, [audioStateManager, playerState.currentTime, playerState.duration]);

  // Sync audio state periodically
  useEffect(() => {
    if (!audioStateManager || !isInitialized) return;

    const syncInterval = setInterval(() => {
      audioStateManager.syncAudioState();
    }, 1000);

    return () => clearInterval(syncInterval);
  }, [audioStateManager, isInitialized]);

  return {
    audioStateManager,
    audioEngine: audioStateManager?.getAudioEngine(),
    musicService: audioStateManager?.getMusicService(),
    isInitialized,
    error,
  };
};