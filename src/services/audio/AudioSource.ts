// Audio Source Management - FRD Section 2.1.1 & 2.1.2
import type { Track, AudioQuality } from '../../types';
import { audioContextManager } from './AudioContext';

interface AudioBuffer {
  buffer: ArrayBuffer;
  format: string;
  quality: AudioQuality;
  duration: number;
}

interface StreamingState {
  isBuffering: boolean;
  bufferProgress: number;
  bytesLoaded: number;
  bytesTotal: number;
  currentTime: number;
  duration: number;
}

export class AudioSource {
  private audioElement: HTMLAudioElement;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private currentTrack: Track | null = null;
  private streamingState: StreamingState;
  private abortController: AbortController | null = null;

  constructor() {
    this.audioElement = new Audio();
    this.audioElement.crossOrigin = 'anonymous';
    this.audioElement.preload = 'auto';
    
    this.streamingState = {
      isBuffering: false,
      bufferProgress: 0,
      bytesLoaded: 0,
      bytesTotal: 0,
      currentTime: 0,
      duration: 0,
    };

    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    // Buffering progress tracking (FRD REQ-AUDIO-002: < 3s buffer initialization)
    this.audioElement.addEventListener('progress', this.handleProgress.bind(this));
    this.audioElement.addEventListener('canplay', this.handleCanPlay.bind(this));
    this.audioElement.addEventListener('canplaythrough', this.handleCanPlayThrough.bind(this));
    this.audioElement.addEventListener('waiting', this.handleWaiting.bind(this));
    this.audioElement.addEventListener('playing', this.handlePlaying.bind(this));
    
    // Time tracking
    this.audioElement.addEventListener('timeupdate', this.handleTimeUpdate.bind(this));
    this.audioElement.addEventListener('durationchange', this.handleDurationChange.bind(this));
    
    // Error handling
    this.audioElement.addEventListener('error', this.handleError.bind(this));
    this.audioElement.addEventListener('stalled', this.handleStalled.bind(this));
  }

  async loadTrack(track: Track, startTime = 0): Promise<void> {
    try {
      // Cancel any ongoing requests
      if (this.abortController) {
        this.abortController.abort();
      }
      this.abortController = new AbortController();

      this.currentTrack = track;
      this.streamingState.isBuffering = true;

      // Initialize audio context if needed
      await audioContextManager.initialize();

      // Optimize audio source based on quality and connection
      const optimizedUrl = this.optimizeAudioUrl(track.audioUrl, track.quality);
      
      // Set audio source
      this.audioElement.src = optimizedUrl;
      this.audioElement.currentTime = startTime;

      // Create source node if not exists
      if (!this.sourceNode) {
        const context = audioContextManager.getContext();
        this.sourceNode = context.createMediaElementSource(this.audioElement);
        this.sourceNode.connect(audioContextManager.getGainNode());
      }

      // Preload audio data
      await this.preloadAudio();

    } catch (error) {
      console.error('Failed to load track:', error);
      this.streamingState.isBuffering = false;
      throw new Error(`Audio loading failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private optimizeAudioUrl(audioUrl: string, quality: string): string {
    // Dynamic bitrate adaptation (FRD REQ-AUDIO-004)
    const connection = (navigator as any).connection;
    const optimalQuality = (audioContextManager.constructor as any).detectOptimalQuality(connection);
    
    // Construct optimized URL with quality parameters
    const url = new URL(audioUrl);
    url.searchParams.set('bitrate', optimalQuality.bitrate.toString());
    url.searchParams.set('format', optimalQuality.format);
    
    return url.toString();
  }

  private async preloadAudio(): Promise<void> {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Audio preload timeout (3s limit)'));
      }, 3000); // FRD REQ-AUDIO-002: < 3s buffer initialization

      const onCanPlay = () => {
        clearTimeout(timeout);
        this.audioElement.removeEventListener('canplay', onCanPlay);
        this.audioElement.removeEventListener('error', onError);
        resolve();
      };

      const onError = () => {
        clearTimeout(timeout);
        this.audioElement.removeEventListener('canplay', onCanPlay);
        this.audioElement.removeEventListener('error', onError);
        reject(new Error('Audio preload failed'));
      };

      this.audioElement.addEventListener('canplay', onCanPlay);
      this.audioElement.addEventListener('error', onError);
      
      // Start loading
      this.audioElement.load();
    });
  }

  async play(): Promise<void> {
    try {
      await audioContextManager.resume();
      await this.audioElement.play();
    } catch (error) {
      console.error('Playback failed:', error);
      throw new Error('Playback initialization failed');
    }
  }

  pause(): void {
    this.audioElement.pause();
  }

  stop(): void {
    this.audioElement.pause();
    this.audioElement.currentTime = 0;
  }

  seek(time: number): void {
    if (this.audioElement.duration) {
      this.audioElement.currentTime = Math.max(0, Math.min(time, this.audioElement.duration));
    }
  }

  setVolume(volume: number): void {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    this.audioElement.volume = clampedVolume;
    audioContextManager.setVolume(clampedVolume);
  }

  setPlaybackRate(rate: number): void {
    const clampedRate = Math.max(0.5, Math.min(2.0, rate));
    this.audioElement.playbackRate = clampedRate;
  }

  // Event handlers
  private handleProgress(): void {
    if (this.audioElement.buffered.length > 0) {
      const bufferedEnd = this.audioElement.buffered.end(this.audioElement.buffered.length - 1);
      const duration = this.audioElement.duration || 0;
      this.streamingState.bufferProgress = duration > 0 ? (bufferedEnd / duration) * 100 : 0;
    }
  }

  private handleCanPlay(): void {
    this.streamingState.isBuffering = false;
  }

  private handleCanPlayThrough(): void {
    this.streamingState.isBuffering = false;
  }

  private handleWaiting(): void {
    this.streamingState.isBuffering = true;
  }

  private handlePlaying(): void {
    this.streamingState.isBuffering = false;
  }

  private handleTimeUpdate(): void {
    this.streamingState.currentTime = this.audioElement.currentTime;
  }

  private handleDurationChange(): void {
    this.streamingState.duration = this.audioElement.duration || 0;
  }

  private handleError(): void {
    const error = this.audioElement.error;
    console.error('Audio source error:', error);
    this.streamingState.isBuffering = false;
  }

  private handleStalled(): void {
    console.warn('Audio source stalled, attempting recovery...');
    this.streamingState.isBuffering = true;
  }

  // Getters
  get isPlaying(): boolean {
    return !this.audioElement.paused && !this.audioElement.ended;
  }

  get currentTime(): number {
    return this.audioElement.currentTime;
  }

  get duration(): number {
    return this.audioElement.duration || 0;
  }

  get volume(): number {
    return this.audioElement.volume;
  }

  get playbackRate(): number {
    return this.audioElement.playbackRate;
  }

  get buffered(): TimeRanges {
    return this.audioElement.buffered;
  }

  get networkState(): number {
    return this.audioElement.networkState;
  }

  get readyState(): number {
    return this.audioElement.readyState;
  }

  get streamingStatus(): StreamingState {
    return { ...this.streamingState };
  }

  getCurrentTrack(): Track | null {
    return this.currentTrack;
  }

  // Cleanup
  dispose(): void {
    if (this.abortController) {
      this.abortController.abort();
    }
    
    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }
    
    this.audioElement.pause();
    this.audioElement.src = '';
    this.audioElement.load();
    this.currentTrack = null;
  }
}

// Audio format support detection
export class AudioFormatDetector {
  private static supportedFormats: Map<string, boolean> = new Map();

  static init(): void {
    const audio = new Audio();
    
    // Test all required formats (FRD REQ-AUDIO-001)
    const formats = [
      { mime: 'audio/mpeg', ext: 'mp3' },
      { mime: 'audio/aac', ext: 'aac' },
      { mime: 'audio/flac', ext: 'flac' },
      { mime: 'audio/ogg', ext: 'ogg' },
      { mime: 'audio/wav', ext: 'wav' },
    ];

    formats.forEach(({ mime, ext }) => {
      const canPlay = audio.canPlayType(mime);
      this.supportedFormats.set(ext, canPlay === 'probably' || canPlay === 'maybe');
    });
  }

  static isSupported(format: string): boolean {
    return this.supportedFormats.get(format.toLowerCase()) || false;
  }

  static getBestFormat(availableFormats: string[]): string | null {
    // Priority order for quality (FRD REQ-AUDIO-001)
    const priority = ['flac', 'aac', 'mp3', 'ogg', 'wav'];
    
    for (const format of priority) {
      if (availableFormats.includes(format) && this.isSupported(format)) {
        return format;
      }
    }
    
    return null;
  }

  static getSupportedFormats(): string[] {
    return Array.from(this.supportedFormats.entries())
      .filter(([, supported]) => supported)
      .map(([format]) => format);
  }
}

// Initialize format detector
AudioFormatDetector.init();