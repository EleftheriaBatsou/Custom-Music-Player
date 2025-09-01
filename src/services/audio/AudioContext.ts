// Audio Infrastructure Foundation - FRD Section 2.1.1
import type { AudioQuality } from '../../types';

export class AudioContextManager {
  private audioContext: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private compressorNode: DynamicsCompressorNode | null = null;
  private eqNodes: BiquadFilterNode[] = [];
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Create audio context with optimal settings for music playback
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
        latencyHint: 'playback',
        sampleRate: 48000,
      });

      // Create core audio nodes
      this.gainNode = this.audioContext.createGain();
      this.analyserNode = this.audioContext.createAnalyser();
      this.compressorNode = this.audioContext.createDynamicsCompressor();

      // Configure analyser for visualizations
      this.analyserNode.fftSize = 2048;
      this.analyserNode.smoothingTimeConstant = 0.8;

      // Configure compressor for audio normalization
      this.compressorNode.threshold.setValueAtTime(-24, this.audioContext.currentTime);
      this.compressorNode.knee.setValueAtTime(30, this.audioContext.currentTime);
      this.compressorNode.ratio.setValueAtTime(12, this.audioContext.currentTime);
      this.compressorNode.attack.setValueAtTime(0.003, this.audioContext.currentTime);
      this.compressorNode.release.setValueAtTime(0.25, this.audioContext.currentTime);

      // Create EQ nodes (10-band equalizer)
      const frequencies = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
      this.eqNodes = frequencies.map(frequency => {
        const filter = this.audioContext!.createBiquadFilter();
        filter.type = 'peaking';
        filter.frequency.setValueAtTime(frequency, this.audioContext!.currentTime);
        filter.Q.setValueAtTime(1, this.audioContext!.currentTime);
        filter.gain.setValueAtTime(0, this.audioContext!.currentTime);
        return filter;
      });

      // Connect audio processing chain
      this.connectProcessingChain();

      // Resume context (required by browser autoplay policies)
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize audio context:', error);
      throw new Error('Audio system initialization failed');
    }
  }

  private connectProcessingChain(): void {
    if (!this.audioContext || !this.gainNode || !this.analyserNode || !this.compressorNode) {
      throw new Error('Audio nodes not initialized');
    }

    // Connect EQ chain
    let previousNode: AudioNode = this.gainNode;
    this.eqNodes.forEach(eqNode => {
      previousNode.connect(eqNode);
      previousNode = eqNode;
    });

    // Connect to compressor and analyser
    previousNode.connect(this.compressorNode);
    this.compressorNode.connect(this.analyserNode);
    this.analyserNode.connect(this.audioContext.destination);
  }

  getContext(): AudioContext {
    if (!this.audioContext) {
      throw new Error('Audio context not initialized. Call initialize() first.');
    }
    return this.audioContext;
  }

  getGainNode(): GainNode {
    if (!this.gainNode) {
      throw new Error('Audio nodes not initialized');
    }
    return this.gainNode;
  }

  getAnalyserNode(): AnalyserNode {
    if (!this.analyserNode) {
      throw new Error('Audio nodes not initialized');
    }
    return this.analyserNode;
  }

  getEQNodes(): BiquadFilterNode[] {
    return this.eqNodes;
  }

  setVolume(volume: number): void {
    if (this.gainNode) {
      // Smooth volume changes to prevent audio artifacts
      const currentTime = this.audioContext!.currentTime;
      this.gainNode.gain.setTargetAtTime(volume, currentTime, 0.1);
    }
  }

  setEQBand(bandIndex: number, gain: number): void {
    if (bandIndex >= 0 && bandIndex < this.eqNodes.length) {
      const currentTime = this.audioContext!.currentTime;
      this.eqNodes[bandIndex].gain.setTargetAtTime(gain, currentTime, 0.1);
    }
  }

  resetEQ(): void {
    const currentTime = this.audioContext!.currentTime;
    this.eqNodes.forEach(node => {
      node.gain.setTargetAtTime(0, currentTime, 0.1);
    });
  }

  async suspend(): Promise<void> {
    if (this.audioContext && this.audioContext.state === 'running') {
      await this.audioContext.suspend();
    }
  }

  async resume(): Promise<void> {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  dispose(): void {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
      this.gainNode = null;
      this.analyserNode = null;
      this.compressorNode = null;
      this.eqNodes = [];
      this.isInitialized = false;
    }
  }

  // Utility methods for audio quality detection
  static detectOptimalQuality(connection: any): AudioQuality { // NetworkInformation API
    if (!connection) {
      return { bitrate: 320, sampleRate: 48000, format: 'mp3' };
    }

    const effectiveType = connection.effectiveType;
    
    switch (effectiveType) {
      case '4g':
        return { bitrate: 320, sampleRate: 48000, format: 'flac' };
      case '3g':
        return { bitrate: 256, sampleRate: 44100, format: 'aac' };
      case '2g':
        return { bitrate: 128, sampleRate: 44100, format: 'mp3' };
      default:
        return { bitrate: 320, sampleRate: 48000, format: 'mp3' };
    }
  }

  static getSupportedFormats(): string[] {
    const audio = new Audio();
    const formats: string[] = [];

    // Test format support
    if (audio.canPlayType('audio/mpeg')) formats.push('mp3');
    if (audio.canPlayType('audio/aac')) formats.push('aac');
    if (audio.canPlayType('audio/flac')) formats.push('flac');
    if (audio.canPlayType('audio/ogg')) formats.push('ogg');
    if (audio.canPlayType('audio/wav')) formats.push('wav');

    return formats;
  }
}

// Singleton instance
export const audioContextManager = new AudioContextManager();