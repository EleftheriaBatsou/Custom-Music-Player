// Advanced Audio Processing Engine - FRD Section 2.1.1
import type { Track, AudioQuality, EqualizerSettings } from '../../types';
import { audioContextManager } from './AudioContext';

interface ProcessingChain {
  input: AudioNode;
  equalizer: BiquadFilterNode[];
  compressor: DynamicsCompressorNode;
  limiter: DynamicsCompressorNode;
  analyzer: AnalyserNode;
  output: AudioNode;
}

interface AudioMetrics {
  rms: number;
  peak: number;
  lufs: number;
  dynamicRange: number;
}

export class AudioProcessor {
  private processingChain: ProcessingChain | null = null;
  private normalizationEnabled: boolean = true;
  private targetLUFS: number = -14; // Standard streaming loudness
  private eqSettings: EqualizerSettings;

  constructor() {
    this.eqSettings = {
      enabled: false,
      preset: 'flat',
      bands: new Array(10).fill(0),
    };
  }

  async initializeProcessingChain(): Promise<void> {
    try {
      const context = audioContextManager.getContext();
      
      // Create processing nodes
      const input = context.createGain();
      const output = context.createGain();
      
      // Create 10-band equalizer (FRD REQ-AUDIO-005)
      const frequencies = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
      const equalizer = frequencies.map(freq => {
        const filter = context.createBiquadFilter();
        filter.type = 'peaking';
        filter.frequency.setValueAtTime(freq, context.currentTime);
        filter.Q.setValueAtTime(1, context.currentTime);
        filter.gain.setValueAtTime(0, context.currentTime);
        return filter;
      });

      // Create compressor for normalization
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-24, context.currentTime);
      compressor.knee.setValueAtTime(30, context.currentTime);
      compressor.ratio.setValueAtTime(12, context.currentTime);
      compressor.attack.setValueAtTime(0.003, context.currentTime);
      compressor.release.setValueAtTime(0.25, context.currentTime);

      // Create limiter for peak protection
      const limiter = context.createDynamicsCompressor();
      limiter.threshold.setValueAtTime(-0.1, context.currentTime);
      limiter.knee.setValueAtTime(0, context.currentTime);
      limiter.ratio.setValueAtTime(20, context.currentTime);
      limiter.attack.setValueAtTime(0.001, context.currentTime);
      limiter.release.setValueAtTime(0.01, context.currentTime);

      // Create analyzer for audio metrics
      const analyzer = context.createAnalyser();
      analyzer.fftSize = 2048;
      analyzer.smoothingTimeConstant = 0.8;

      // Connect processing chain
      let currentNode: AudioNode = input;
      
      // Connect EQ chain
      equalizer.forEach(filter => {
        currentNode.connect(filter);
        currentNode = filter;
      });

      // Connect dynamics processing
      currentNode.connect(compressor);
      compressor.connect(limiter);
      limiter.connect(analyzer);
      analyzer.connect(output);

      this.processingChain = {
        input,
        equalizer,
        compressor,
        limiter,
        analyzer,
        output,
      };

      console.log('Audio processing chain initialized');
    } catch (error) {
      console.error('Failed to initialize processing chain:', error);
      throw error;
    }
  }

  // EQ Control (FRD REQ-AUDIO-005)
  setEQBand(bandIndex: number, gain: number): void {
    if (!this.processingChain || bandIndex < 0 || bandIndex >= this.processingChain.equalizer.length) {
      return;
    }

    const filter = this.processingChain.equalizer[bandIndex];
    const context = audioContextManager.getContext();
    const clampedGain = Math.max(-20, Math.min(20, gain));
    
    filter.gain.setTargetAtTime(clampedGain, context.currentTime, 0.1);
    this.eqSettings.bands[bandIndex] = clampedGain;
  }

  setEQPreset(preset: string): void {
    const presets: Record<string, number[]> = {
      flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      rock: [3, 2, -1, -2, 1, 3, 4, 3, 2, 1],
      pop: [1, 3, 4, 2, 0, -1, -2, -1, 1, 2],
      classical: [3, 2, 0, -1, -2, -1, 0, 1, 2, 3],
      jazz: [2, 1, 0, 1, 2, 1, 0, -1, 1, 2],
      electronic: [4, 3, 1, 0, -1, 1, 2, 3, 4, 5],
      vocal: [-1, -2, -1, 1, 3, 4, 3, 1, 0, -1],
    };

    const bandGains = presets[preset] || presets.flat;
    bandGains.forEach((gain, index) => {
      this.setEQBand(index, gain);
    });

    this.eqSettings.preset = preset;
    this.eqSettings.bands = [...bandGains];
  }

  enableEQ(enabled: boolean): void {
    this.eqSettings.enabled = enabled;
    
    if (!enabled) {
      // Reset all bands to 0
      this.eqSettings.bands.forEach((_, index) => {
        this.setEQBand(index, 0);
      });
    } else {
      // Restore current settings
      this.eqSettings.bands.forEach((gain, index) => {
        this.setEQBand(index, gain);
      });
    }
  }

  getEQSettings(): EqualizerSettings {
    return { ...this.eqSettings };
  }

  // Audio normalization (FRD REQ-AUDIO-005)
  enableNormalization(enabled: boolean): void {
    this.normalizationEnabled = enabled;
    
    if (this.processingChain) {
      const context = audioContextManager.getContext();
      
      if (enabled) {
        // Enable compressor
        this.processingChain.compressor.threshold.setValueAtTime(-24, context.currentTime);
        this.processingChain.compressor.ratio.setValueAtTime(12, context.currentTime);
      } else {
        // Disable compressor (high threshold, low ratio)
        this.processingChain.compressor.threshold.setValueAtTime(-0.1, context.currentTime);
        this.processingChain.compressor.ratio.setValueAtTime(1, context.currentTime);
      }
    }
  }

  setNormalizationTarget(lufs: number): void {
    this.targetLUFS = Math.max(-30, Math.min(-6, lufs));
    
    if (this.processingChain) {
      const context = audioContextManager.getContext();
      // Adjust compressor threshold based on target LUFS
      const threshold = this.targetLUFS + 10; // Rough approximation
      this.processingChain.compressor.threshold.setValueAtTime(threshold, context.currentTime);
    }
  }

  // Audio analysis and metrics
  getAudioMetrics(): AudioMetrics {
    if (!this.processingChain) {
      return { rms: 0, peak: 0, lufs: 0, dynamicRange: 0 };
    }

    const analyzer = this.processingChain.analyzer;
    const bufferLength = analyzer.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const timeDataArray = new Float32Array(bufferLength);
    
    analyzer.getByteFrequencyData(dataArray);
    analyzer.getFloatTimeDomainData(timeDataArray);

    // Calculate RMS (Root Mean Square)
    let sumSquares = 0;
    for (let i = 0; i < timeDataArray.length; i++) {
      sumSquares += timeDataArray[i] * timeDataArray[i];
    }
    const rms = Math.sqrt(sumSquares / timeDataArray.length);

    // Calculate peak
    const peak = Math.max(...timeDataArray.map(Math.abs));

    // Estimate LUFS (simplified calculation)
    const lufs = 20 * Math.log10(rms) - 0.691;

    // Calculate dynamic range (simplified)
    const dynamicRange = 20 * Math.log10(peak / rms);

    return {
      rms: isFinite(rms) ? rms : 0,
      peak: isFinite(peak) ? peak : 0,
      lufs: isFinite(lufs) ? lufs : -Infinity,
      dynamicRange: isFinite(dynamicRange) ? dynamicRange : 0,
    };
  }

  // Get frequency spectrum for visualizations
  getFrequencyData(): Uint8Array {
    if (!this.processingChain) {
      return new Uint8Array(0);
    }

    const analyzer = this.processingChain.analyzer;
    const bufferLength = analyzer.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyzer.getByteFrequencyData(dataArray);
    
    return dataArray;
  }

  getWaveformData(): Float32Array {
    if (!this.processingChain) {
      return new Float32Array(0);
    }

    const analyzer = this.processingChain.analyzer;
    const bufferLength = analyzer.frequencyBinCount;
    const dataArray = new Float32Array(bufferLength);
    analyzer.getFloatTimeDomainData(dataArray);
    
    return dataArray;
  }

  // Connect audio source to processing chain
  connectSource(sourceNode: AudioNode): void {
    if (this.processingChain) {
      sourceNode.connect(this.processingChain.input);
    }
  }

  // Connect processing chain to destination
  connectToDestination(): void {
    if (this.processingChain) {
      const context = audioContextManager.getContext();
      this.processingChain.output.connect(context.destination);
    }
  }

  // Disconnect processing chain
  disconnect(): void {
    if (this.processingChain) {
      this.processingChain.input.disconnect();
      this.processingChain.output.disconnect();
      
      this.processingChain.equalizer.forEach(filter => filter.disconnect());
      this.processingChain.compressor.disconnect();
      this.processingChain.limiter.disconnect();
      this.processingChain.analyzer.disconnect();
    }
  }

  // Audio quality analysis
  analyzeTrackQuality(track: Track): Promise<{
    recommendedQuality: AudioQuality;
    qualityScore: number;
    recommendations: string[];
  }> {
    return new Promise((resolve) => {
      const metrics = this.getAudioMetrics();
      
      let qualityScore = 0;
      const recommendations: string[] = [];
      
      // Analyze dynamic range
      if (metrics.dynamicRange > 10) {
        qualityScore += 30;
      } else if (metrics.dynamicRange < 5) {
        qualityScore -= 20;
        recommendations.push('Track appears to be heavily compressed');
      }

      // Analyze LUFS
      if (metrics.lufs > -16 && metrics.lufs < -10) {
        qualityScore += 25;
      } else if (metrics.lufs < -20) {
        recommendations.push('Track is very quiet, consider volume normalization');
      } else if (metrics.lufs > -8) {
        recommendations.push('Track may be too loud, could cause distortion');
      }

      // Recommend quality based on analysis
      let recommendedQuality: AudioQuality;
      
      if (qualityScore > 40) {
        recommendedQuality = { bitrate: 320, sampleRate: 48000, format: 'flac' };
        recommendations.push('High-quality source detected, lossless recommended');
      } else if (qualityScore > 20) {
        recommendedQuality = { bitrate: 320, sampleRate: 48000, format: 'aac' };
      } else {
        recommendedQuality = { bitrate: 256, sampleRate: 44100, format: 'mp3' };
        recommendations.push('Standard quality sufficient for this track');
      }

      resolve({
        recommendedQuality,
        qualityScore: Math.max(0, Math.min(100, qualityScore + 50)),
        recommendations,
      });
    });
  }

  // Gapless playback utilities (FRD REQ-AUDIO-003)
  calculateGaplessTransition(currentTrack: Track, nextTrack: Track): {
    fadeOutStart: number;
    fadeInDelay: number;
    overlapDuration: number;
  } {
    // Analyze track endings for optimal gapless transition
    const fadeOutStart = Math.max(0, currentTrack.duration - 2); // Start fade 2s before end
    const fadeInDelay = 0.5; // Small delay to ensure smooth transition
    const overlapDuration = 1.5; // 1.5s overlap for gapless effect

    return {
      fadeOutStart,
      fadeInDelay,
      overlapDuration,
    };
  }

  // Crossfade implementation (FRD REQ-PLAYER-005)
  async performCrossfade(
    currentSource: AudioNode,
    nextSource: AudioNode,
    duration: number,
    curve: 'linear' | 'logarithmic' | 'exponential' = 'logarithmic'
  ): Promise<void> {
    const context = audioContextManager.getContext();
    const currentTime = context.currentTime;
    const endTime = currentTime + duration;

    // Create gain nodes for crossfade
    const currentGain = context.createGain();
    const nextGain = context.createGain();

    // Connect sources through gain nodes
    currentSource.connect(currentGain);
    nextSource.connect(nextGain);

    // Connect to processing chain
    if (this.processingChain) {
      currentGain.connect(this.processingChain.input);
      nextGain.connect(this.processingChain.input);
    }

    // Apply crossfade curves
    switch (curve) {
      case 'linear':
        currentGain.gain.linearRampToValueAtTime(0, endTime);
        nextGain.gain.setValueAtTime(0, currentTime);
        nextGain.gain.linearRampToValueAtTime(1, endTime);
        break;
        
      case 'exponential':
        currentGain.gain.exponentialRampToValueAtTime(0.001, endTime);
        nextGain.gain.setValueAtTime(0.001, currentTime);
        nextGain.gain.exponentialRampToValueAtTime(1, endTime);
        break;
        
      case 'logarithmic':
      default:
        // Custom logarithmic curve for natural-sounding crossfade
        const steps = 50;
        const stepDuration = duration / steps;
        
        for (let i = 0; i <= steps; i++) {
          const progress = i / steps;
          const time = currentTime + (i * stepDuration);
          
          // Logarithmic fade curves
          const currentVolume = Math.cos(progress * Math.PI / 2);
          const nextVolume = Math.sin(progress * Math.PI / 2);
          
          currentGain.gain.setValueAtTime(currentVolume, time);
          nextGain.gain.setValueAtTime(nextVolume, time);
        }
        break;
    }

    // Cleanup after crossfade
    setTimeout(() => {
      currentGain.disconnect();
      currentSource.disconnect();
    }, duration * 1000 + 100); // Add small buffer
  }

  // Real-time audio analysis for adaptive processing
  startRealtimeAnalysis(callback: (metrics: AudioMetrics) => void): void {
    if (!this.processingChain) return;

    const analyzeFrame = () => {
      const metrics = this.getAudioMetrics();
      callback(metrics);
      
      // Continue analysis
      requestAnimationFrame(analyzeFrame);
    };

    requestAnimationFrame(analyzeFrame);
  }

  // Adaptive quality adjustment based on metrics
  adaptQualityBasedOnContent(metrics: AudioMetrics): AudioQuality {
    // Analyze content characteristics
    const isHighDynamicRange = metrics.dynamicRange > 12;
    const isWellMastered = metrics.lufs > -20 && metrics.lufs < -10;
    const hasGoodPeakManagement = metrics.peak < 0.95;

    if (isHighDynamicRange && isWellMastered && hasGoodPeakManagement) {
      // High-quality content deserves lossless
      return { bitrate: 1411, sampleRate: 48000, format: 'flac' };
    } else if (isWellMastered) {
      // Good quality content
      return { bitrate: 320, sampleRate: 48000, format: 'aac' };
    } else {
      // Standard quality sufficient
      return { bitrate: 256, sampleRate: 44100, format: 'mp3' };
    }
  }

  // Batch processing for multiple tracks
  async processTrackBatch(tracks: Track[]): Promise<Map<string, AudioMetrics>> {
    const results = new Map<string, AudioMetrics>();
    
    for (const track of tracks) {
      try {
        // Simulate processing (in real implementation would analyze audio)
        const metrics = this.getAudioMetrics();
        results.set(track.id, metrics);
      } catch (error) {
        console.error(`Processing failed for track ${track.id}:`, error);
      }
    }
    
    return results;
  }

  // Processing chain configuration
  updateProcessingChain(config: {
    enableEQ?: boolean;
    enableCompression?: boolean;
    enableLimiter?: boolean;
    compressorSettings?: {
      threshold: number;
      ratio: number;
      attack: number;
      release: number;
    };
  }): void {
    if (!this.processingChain) return;

    const context = audioContextManager.getContext();

    if (config.enableEQ !== undefined) {
      this.eqSettings.enabled = config.enableEQ;
      if (!config.enableEQ) {
        this.setEQPreset('flat');
      }
    }

    if (config.compressorSettings && config.enableCompression) {
      const { threshold, ratio, attack, release } = config.compressorSettings;
      const compressor = this.processingChain.compressor;
      
      compressor.threshold.setValueAtTime(threshold, context.currentTime);
      compressor.ratio.setValueAtTime(ratio, context.currentTime);
      compressor.attack.setValueAtTime(attack, context.currentTime);
      compressor.release.setValueAtTime(release, context.currentTime);
    }
  }

  // Get processing chain for external connections
  getProcessingChain(): ProcessingChain | null {
    return this.processingChain;
  }

  // Cleanup
  dispose(): void {
    if (this.processingChain) {
      this.disconnect();
      this.processingChain = null;
    }
  }
}

// Singleton instance
export const audioProcessor = new AudioProcessor();