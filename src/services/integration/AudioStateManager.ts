// Audio State Manager - Coordinates Redux with AudioEngine
import type { Store } from '@reduxjs/toolkit';
import type { RootState } from '../../store';
import { AudioEngine } from '../audio/AudioEngine';
import { MusicService } from '../api/MusicService';
import {
  setCurrentTime,
  setDuration,
  setBuffering,
  setBufferProgress,
  setError,
  clearError,
  nextTrack,
  setIsPlaying,
} from '../../store/slices/playerSlice';
import {
  addToHistory,
} from '../../store/slices/queueSlice';

export class AudioStateManager {
  private store: Store<RootState>;
  private audioEngine: AudioEngine;
  private musicService: MusicService;
  private currentTrackUrl: string | null = null;
  private timeUpdateInterval: number | null = null;

  constructor(store: Store<RootState>, audioEngine: AudioEngine, musicService: MusicService) {
    this.store = store;
    this.audioEngine = audioEngine;
    this.musicService = musicService;
    this.setupAudioEngineListeners();
    this.setupStoreSubscription();
  }

  private setupAudioEngineListeners() {
    // Audio engine event listeners
    this.audioEngine.on('timeupdate', (currentTime: number) => {
      this.store.dispatch(setCurrentTime(currentTime));
    });

    this.audioEngine.on('durationchange', (duration: number) => {
      this.store.dispatch(setDuration(duration));
    });

    this.audioEngine.on('loadstart', () => {
      this.store.dispatch(setBuffering(true));
    });

    this.audioEngine.on('canplaythrough', () => {
      this.store.dispatch(setBuffering(false));
      this.store.dispatch(clearError());
    });

    this.audioEngine.on('progress', (buffered: number) => {
      this.store.dispatch(setBufferProgress(buffered));
    });

    this.audioEngine.on('ended', () => {
      this.handleTrackEnded();
    });

    this.audioEngine.on('error', (error: Error) => {
      this.store.dispatch(setError(error.message));
      this.store.dispatch(setIsPlaying(false));
    });

    this.audioEngine.on('play', () => {
      this.store.dispatch(setIsPlaying(true));
    });

    this.audioEngine.on('pause', () => {
      this.store.dispatch(setIsPlaying(false));
    });
  }

  private setupStoreSubscription() {
    let previousState: RootState = this.store.getState();

    this.store.subscribe(() => {
      const currentState = this.store.getState();
      const { player } = currentState;
      const { player: prevPlayer } = previousState;

      // Handle track changes
      if (player.currentTrack?.id !== prevPlayer.currentTrack?.id) {
        this.handleTrackChange();
      }

      // Handle play/pause state changes
      if (player.isPlaying !== prevPlayer.isPlaying) {
        this.handlePlayStateChange(player.isPlaying);
      }

      // Handle volume changes
      if (player.volume !== prevPlayer.volume) {
        this.audioEngine.setVolume(player.volume);
      }

      // Handle mute changes
      if (player.isMuted !== prevPlayer.isMuted) {
        // Mute is handled through volume setting
        this.audioEngine.setVolume(player.isMuted ? 0 : player.volume);
      }

      // Handle playback speed changes
      if (player.playbackSpeed !== prevPlayer.playbackSpeed) {
        this.audioEngine.setPlaybackRate(player.playbackSpeed);
      }

      // Handle seek operations
      if (player.currentTime !== prevPlayer.currentTime && Math.abs(player.currentTime - prevPlayer.currentTime) > 1) {
        this.audioEngine.seek(player.currentTime);
      }

      previousState = currentState;
    });
  }

  private async handleTrackChange() {
    const { player } = this.store.getState();
    const { currentTrack } = player;

    if (!currentTrack) {
      this.audioEngine.stop();
      return;
    }

    try {
      this.store.dispatch(setBuffering(true));
      this.store.dispatch(clearError());

      // Load track with audio engine
      await this.audioEngine.loadAndPlayTrack(currentTrack, 0);
        
      // Apply current settings
      this.audioEngine.setVolume(player.isMuted ? 0 : player.volume);
      this.audioEngine.setPlaybackRate(player.playbackSpeed);

      // Auto-play if player is in playing state
      if (player.isPlaying) {
        await this.audioEngine.play();
      }

    } catch (error) {
      console.error('Failed to load track:', error);
      this.store.dispatch(setError('Failed to load track. Please try again.'));
      this.store.dispatch(setBuffering(false));
    }
  }

  private async handlePlayStateChange(isPlaying: boolean) {
    const { player } = this.store.getState();

    if (!player.currentTrack) return;

    try {
      if (isPlaying) {
        await this.audioEngine.play();
      } else {
        this.audioEngine.pause();
      }
    } catch (error) {
      console.error('Playback state change failed:', error);
      this.store.dispatch(setError('Playback failed. Please try again.'));
    }
  }

  private handleTrackEnded() {
    const { player } = this.store.getState();
    
    // Add current track to history
    if (player.currentTrack) {
      const historyItem = {
        track: player.currentTrack,
        id: `history_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        addedAt: new Date(),
        source: 'player' as const,
      };
      this.store.dispatch(addToHistory(historyItem));
    }

    // Handle repeat modes
    if (player.repeat === 'one') {
      // Repeat current track
      this.audioEngine.seek(0);
      if (player.isPlaying) {
        this.audioEngine.play();
      }
    } else {
      // Move to next track
      this.store.dispatch(nextTrack());
    }
  }

  // Public methods for external control
  public async initialize() {
    await this.audioEngine.initialize();
  }

  public cleanup() {
    if (this.timeUpdateInterval) {
      clearInterval(this.timeUpdateInterval);
    }
    this.audioEngine.dispose();
  }

  public getAudioEngine(): AudioEngine {
    return this.audioEngine;
  }

  public getMusicService(): MusicService {
    return this.musicService;
  }

  // Preload next track for gapless playback
  public async preloadNextTrack() {
    const { player } = this.store.getState();
    const { queue, queueIndex } = player;

    if (queue.length > 0 && queueIndex < queue.length - 1) {
      const nextTrack = queue[queueIndex + 1].track;
      try {
        // Prepare next track for gapless playback
        // This would be implemented by the audio engine internally
      } catch (error) {
        console.warn('Failed to preload next track:', error);
      }
    }
  }

  // Sync audio state with Redux (for recovery scenarios)
  public syncAudioState() {
    const audioState = this.audioEngine.getPlaybackState();
    const { player } = this.store.getState();

    // Only sync if there's a mismatch
    if (Math.abs(audioState.currentTime - player.currentTime) > 1) {
      this.store.dispatch(setCurrentTime(audioState.currentTime));
    }

    if (audioState.duration !== player.duration) {
      this.store.dispatch(setDuration(audioState.duration));
    }

    if (audioState.isPlaying !== player.isPlaying) {
      this.store.dispatch(setIsPlaying(audioState.isPlaying));
    }
  }
}