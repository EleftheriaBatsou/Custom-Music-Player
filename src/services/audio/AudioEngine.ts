// Core Audio Engine - FRD Section 2.1.1 Integration
import type { Track, AudioQuality, PlayerState } from '../../types';
import { AudioSource } from './AudioSource';
import { AudioBufferManager, ConnectionMonitor } from './AudioBuffer';
import { audioContextManager } from './AudioContext';

interface CrossfadeSettings {
  enabled: boolean;
  duration: number; // seconds (0-10 as per FRD REQ-PLAYER-005)
}

interface AudioEngineEvents {
  trackChanged: (track: Track) => void;
  timeUpdate: (currentTime: number, duration: number) => void;
  timeupdate: (currentTime: number) => void;
  durationchange: (duration: number) => void;
  loadstart: () => void;
  canplaythrough: () => void;
  progress: (buffered: number) => void;
  ended: () => void;
  play: () => void;
  pause: () => void;
  bufferUpdate: (progress: number) => void;
  playStateChanged: (isPlaying: boolean) => void;
  error: (error: Error) => void;
}

export class AudioEngine {
  private currentSource: AudioSource | null = null;
  private nextSource: AudioSource | null = null;
  private bufferManager: AudioBufferManager;
  private connectionMonitor: ConnectionMonitor;
  private eventListeners: Partial<AudioEngineEvents> = {};
  private crossfadeSettings: CrossfadeSettings = { enabled: true, duration: 2 };
  private currentQuality: AudioQuality;
  
  constructor() {
    this.bufferManager = new AudioBufferManager();
    this.connectionMonitor = ConnectionMonitor.getInstance();
    this.currentQuality = this.connectionMonitor.getOptimalQuality();
    
    this.setupConnectionMonitoring();
  }

  private setupConnectionMonitoring(): void {
    this.connectionMonitor.onQualityChange((quality) => {
      this.currentQuality = quality;
      console.log('Audio quality adapted to connection:', quality);
    });
  }

  async initialize(): Promise<void> {
    try {
      await audioContextManager.initialize();
      console.log('Audio engine initialized successfully');
    } catch (error) {
      console.error('Audio engine initialization failed:', error);
      throw error;
    }
  }

  async loadAndPlayTrack(track: Track, startTime = 0): Promise<void> {
    try {
      // Initialize if needed
      if (!audioContextManager.getContext) {
        await this.initialize();
      }

      // Create new audio source
      const newSource = new AudioSource();
      
      // Load track with current quality settings
      await newSource.loadTrack(track, startTime);
      
      // Handle crossfade if there's a current track playing
      if (this.currentSource && this.crossfadeSettings.enabled) {
        await this.performCrossfade(this.currentSource, newSource);
      } else {
        // Direct switch
        if (this.currentSource) {
          this.currentSource.pause();
          this.currentSource.dispose();
        }
        this.currentSource = newSource;
      }

      // Start playback
      await this.currentSource.play();
      
      // Prepare next track for gapless playback
      this.prepareNextTrackBuffer(track);
      
      // Emit events
      this.emit('trackChanged', track);
      this.emit('playStateChanged', true);

    } catch (error) {
      console.error('Failed to load and play track:', error);
      this.emit('error', new Error(`Playback failed: ${error instanceof Error ? error.message : 'Unknown error'}`));
      throw error;
    }
  }

  private async performCrossfade(currentSource: AudioSource, nextSource: AudioSource): Promise<void> {
    return new Promise((resolve) => {
      const duration = this.crossfadeSettings.duration * 1000; // Convert to ms
      const steps = 50; // Number of volume steps
      const stepDuration = duration / steps;
      let step = 0;

      const fadeInterval = setInterval(() => {
        const progress = step / steps;
        const currentVolume = 1 - progress;
        const nextVolume = progress;

        currentSource.setVolume(currentVolume);
        nextSource.setVolume(nextVolume);

        step++;

        if (step >= steps) {
          clearInterval(fadeInterval);
          currentSource.pause();
          currentSource.dispose();
          this.currentSource = nextSource;
          resolve();
        }
      }, stepDuration);

      // Start next track at low volume
      nextSource.setVolume(0);
      nextSource.play().catch(console.error);
    });
  }

  private prepareNextTrackBuffer(currentTrack: Track): void {
    // This would be implemented with playlist/queue logic
    // For now, just ensure current track is fully buffered
    this.bufferManager.bufferTrack(currentTrack, this.currentQuality).catch(error => {
      console.warn('Background buffering failed:', error);
    });
  }

  async play(): Promise<void> {
    try {
      if (this.currentSource) {
        await this.currentSource.play();
        this.emit('playStateChanged', true);
      }
    } catch (error) {
      console.error('Play failed:', error);
      this.emit('error', new Error('Playback start failed'));
    }
  }

  pause(): void {
    if (this.currentSource) {
      this.currentSource.pause();
      this.emit('playStateChanged', false);
    }
  }

  stop(): void {
    if (this.currentSource) {
      this.currentSource.stop();
      this.emit('playStateChanged', false);
    }
  }

  seek(time: number): void {
    if (this.currentSource) {
      this.currentSource.seek(time);
    }
  }

  setVolume(volume: number): void {
    if (this.currentSource) {
      this.currentSource.setVolume(volume);
    }
    audioContextManager.setVolume(volume);
  }

  setPlaybackRate(rate: number): void {
    if (this.currentSource) {
      this.currentSource.setPlaybackRate(rate);
    }
  }

  // Crossfade configuration (FRD REQ-PLAYER-005)
  setCrossfadeSettings(enabled: boolean, duration: number): void {
    this.crossfadeSettings = {
      enabled,
      duration: Math.max(0, Math.min(10, duration)), // Clamp to 0-10s as per FRD
    };
  }

  getCrossfadeSettings(): CrossfadeSettings {
    return { ...this.crossfadeSettings };
  }

  // EQ controls (FRD REQ-AUDIO-005)
  setEQBand(bandIndex: number, gain: number): void {
    audioContextManager.setEQBand(bandIndex, gain);
  }

  resetEQ(): void {
    audioContextManager.resetEQ();
  }

  // Audio quality management
  setAudioQuality(quality: AudioQuality): void {
    this.currentQuality = quality;
  }

  getCurrentQuality(): AudioQuality {
    return { ...this.currentQuality };
  }

  // Playback state
  getPlaybackState(): {
    isPlaying: boolean;
    currentTime: number;
    duration: number;
    volume: number;
    playbackRate: number;
    bufferProgress: number;
  } {
    if (!this.currentSource) {
      return {
        isPlaying: false,
        currentTime: 0,
        duration: 0,
        volume: 1,
        playbackRate: 1,
        bufferProgress: 0,
      };
    }

    const currentTrack = this.currentSource.getCurrentTrack();
    const bufferProgress = currentTrack 
      ? this.bufferManager.getBufferProgress(currentTrack, this.currentQuality)
      : 0;

    return {
      isPlaying: this.currentSource.isPlaying,
      currentTime: this.currentSource.currentTime,
      duration: this.currentSource.duration,
      volume: this.currentSource.volume,
      playbackRate: this.currentSource.playbackRate,
      bufferProgress,
    };
  }

  getCurrentTrack(): Track | null {
    return this.currentSource?.getCurrentTrack() || null;
  }

  // Event system
  on<K extends keyof AudioEngineEvents>(event: K, listener: AudioEngineEvents[K]): void {
    this.eventListeners[event] = listener;
  }

  off<K extends keyof AudioEngineEvents>(event: K): void {
    delete this.eventListeners[event];
  }

  private emit<K extends keyof AudioEngineEvents>(event: K, ...args: Parameters<AudioEngineEvents[K]>): void {
    const listener = this.eventListeners[event];
    if (listener) {
      (listener as any)(...args);
    }
  }

  // Cleanup and disposal
  dispose(): void {
    if (this.currentSource) {
      this.currentSource.dispose();
      this.currentSource = null;
    }
    
    if (this.nextSource) {
      this.nextSource.dispose();
      this.nextSource = null;
    }
    
    this.bufferManager.clearAllBuffers();
    audioContextManager.dispose();
  }

  // Health monitoring
  getEngineHealth(): {
    isHealthy: boolean;
    audioContextState: string;
    bufferStats: object;
    connectionInfo: object | null;
    errors: string[];
  } {
    return {
      isHealthy: audioContextManager.getContext()?.state === 'running',
      audioContextState: audioContextManager.getContext()?.state || 'not-initialized',
      bufferStats: this.bufferManager.getBufferStats(),
      connectionInfo: this.connectionMonitor.getConnectionInfo(),
      errors: [], // Would collect from error tracking
    };
  }
}

// Singleton instance
export const audioEngine = new AudioEngine();