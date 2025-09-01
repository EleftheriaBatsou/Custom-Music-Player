// Audio Buffer Management - FRD Section 2.1.1 & 2.1.2
import type { Track, AudioQuality } from '../../types';

interface BufferChunk {
  data: ArrayBuffer;
  startTime: number;
  duration: number;
  quality: AudioQuality;
}

interface BufferInfo {
  buffered: number;
  total: number;
  chunks: BufferChunk[];
  isComplete: boolean;
}

export class AudioBufferManager {
  private buffers: Map<string, BufferInfo> = new Map();
  private maxBufferSize: number = 50 * 1024 * 1024; // 50MB default
  private bufferThreshold: number = 0.25; // Start playing at 25% buffered

  constructor(maxBufferSizeMB = 50) {
    this.maxBufferSize = maxBufferSizeMB * 1024 * 1024;
  }

  async bufferTrack(track: Track, quality: AudioQuality): Promise<void> {
    const bufferId = this.getBufferId(track.id, quality);
    
    if (this.buffers.has(bufferId)) {
      return; // Already buffered
    }

    try {
      await this.downloadAndBuffer(track, quality, bufferId);
    } catch (error) {
      console.error('Buffer failed for track:', track.id, error);
      throw new Error(`Buffering failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async downloadAndBuffer(track: Track, quality: AudioQuality, bufferId: string): Promise<void> {
    const url = this.buildStreamingUrl(track.audioUrl, quality);
    
    try {
      const response = await fetch(url, {
        headers: {
          'Range': 'bytes=0-',
          'Accept': `audio/${quality.format}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const contentLength = response.headers.get('content-length');
      const totalBytes = contentLength ? parseInt(contentLength, 10) : 0;

      const bufferInfo: BufferInfo = {
        buffered: 0,
        total: totalBytes,
        chunks: [],
        isComplete: false,
      };

      this.buffers.set(bufferId, bufferInfo);

      if (!response.body) {
        throw new Error('No response body available');
      }

      // Stream and buffer data
      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      
      try {
        let done = false;
        while (!done) {
          const { value, done: readerDone } = await reader.read();
          done = readerDone;
          
          if (value) {
            chunks.push(value);
            bufferInfo.buffered += value.length;
            
            // Check if we have enough to start playing (FRD REQ-AUDIO-002)
            if (bufferInfo.buffered >= totalBytes * this.bufferThreshold) {
              this.notifyBufferReady(bufferId);
            }
            
            // Enforce buffer size limits
            if (this.getTotalBufferSize() > this.maxBufferSize) {
              await this.evictOldestBuffer();
            }
          }
        }

        // Combine all chunks into final buffer
        const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
        const combinedBuffer = new ArrayBuffer(totalLength);
        const view = new Uint8Array(combinedBuffer);
        
        let offset = 0;
        for (const chunk of chunks) {
          view.set(chunk, offset);
          offset += chunk.length;
        }

        // Store final buffer
        bufferInfo.chunks = [{
          data: combinedBuffer,
          startTime: 0,
          duration: track.duration,
          quality,
        }];
        bufferInfo.isComplete = true;

      } finally {
        reader.releaseLock();
      }

    } catch (error) {
      this.buffers.delete(bufferId);
      throw error;
    }
  }

  private buildStreamingUrl(baseUrl: string, quality: AudioQuality): string {
    const url = new URL(baseUrl);
    url.searchParams.set('bitrate', quality.bitrate.toString());
    url.searchParams.set('format', quality.format);
    url.searchParams.set('sample_rate', quality.sampleRate.toString());
    return url.toString();
  }

  private getBufferId(trackId: string, quality: AudioQuality): string {
    return `${trackId}_${quality.format}_${quality.bitrate}`;
  }

  private notifyBufferReady(bufferId: string): void {
    // Emit event for buffer ready
    const event = new CustomEvent('bufferReady', {
      detail: { bufferId }
    });
    window.dispatchEvent(event);
  }

  private getTotalBufferSize(): number {
    let totalSize = 0;
    for (const bufferInfo of this.buffers.values()) {
      totalSize += bufferInfo.chunks.reduce((sum, chunk) => sum + chunk.data.byteLength, 0);
    }
    return totalSize;
  }

  private async evictOldestBuffer(): Promise<void> {
    // Simple LRU eviction - remove oldest buffer
    const oldestBufferId = this.buffers.keys().next().value;
    if (oldestBufferId) {
      this.buffers.delete(oldestBufferId);
    }
  }

  // Gapless playback support (FRD REQ-AUDIO-003)
  async prepareNextTrack(track: Track, quality: AudioQuality): Promise<void> {
    const bufferId = this.getBufferId(track.id, quality);
    
    if (!this.buffers.has(bufferId)) {
      // Start buffering next track in background
      this.bufferTrack(track, quality).catch(error => {
        console.warn('Background buffering failed:', error);
      });
    }
  }

  isTrackBuffered(track: Track, quality: AudioQuality): boolean {
    const bufferId = this.getBufferId(track.id, quality);
    const bufferInfo = this.buffers.get(bufferId);
    return bufferInfo?.isComplete || false;
  }

  getBufferProgress(track: Track, quality: AudioQuality): number {
    const bufferId = this.getBufferId(track.id, quality);
    const bufferInfo = this.buffers.get(bufferId);
    
    if (!bufferInfo || bufferInfo.total === 0) return 0;
    return (bufferInfo.buffered / bufferInfo.total) * 100;
  }

  // Cleanup methods
  clearBuffer(track: Track, quality: AudioQuality): void {
    const bufferId = this.getBufferId(track.id, quality);
    this.buffers.delete(bufferId);
  }

  clearAllBuffers(): void {
    this.buffers.clear();
  }

  getBufferStats(): { count: number; totalSize: number; sizeLimit: number } {
    return {
      count: this.buffers.size,
      totalSize: this.getTotalBufferSize(),
      sizeLimit: this.maxBufferSize,
    };
  }

  // Configuration
  setMaxBufferSize(sizeMB: number): void {
    this.maxBufferSize = sizeMB * 1024 * 1024;
    
    // Evict buffers if over new limit
    while (this.getTotalBufferSize() > this.maxBufferSize) {
      this.evictOldestBuffer();
    }
  }

  setBufferThreshold(threshold: number): void {
    this.bufferThreshold = Math.max(0.1, Math.min(0.9, threshold));
  }
}

// Connection quality monitoring for adaptive streaming
export class ConnectionMonitor {
  private static instance: ConnectionMonitor;
  private connection: any = null; // NetworkInformation API
  private listeners: Array<(quality: AudioQuality) => void> = [];

  private constructor() {
    this.connection = (navigator as any).connection || null;
    this.setupListeners();
  }

  static getInstance(): ConnectionMonitor {
    if (!this.instance) {
      this.instance = new ConnectionMonitor();
    }
    return this.instance;
  }

  private setupListeners(): void {
    if (this.connection) {
      this.connection.addEventListener('change', this.handleConnectionChange.bind(this));
    }
  }

  private handleConnectionChange(): void {
    const optimalQuality = this.getOptimalQuality();
    this.listeners.forEach(listener => listener(optimalQuality));
  }

  getOptimalQuality(): AudioQuality {
    if (!this.connection) {
      return { bitrate: 320, sampleRate: 48000, format: 'mp3' };
    }

    const effectiveType = this.connection.effectiveType;
    const downlink = this.connection.downlink || 0;

    // Adaptive quality based on connection (FRD REQ-AUDIO-004)
    if (effectiveType === '4g' && downlink > 10) {
      return { bitrate: 320, sampleRate: 48000, format: 'flac' };
    } else if (effectiveType === '4g' || downlink > 5) {
      return { bitrate: 320, sampleRate: 48000, format: 'aac' };
    } else if (effectiveType === '3g' || downlink > 1.5) {
      return { bitrate: 256, sampleRate: 44100, format: 'aac' };
    } else {
      return { bitrate: 128, sampleRate: 44100, format: 'mp3' };
    }
  }

  onQualityChange(callback: (quality: AudioQuality) => void): void {
    this.listeners.push(callback);
  }

  removeQualityListener(callback: (quality: AudioQuality) => void): void {
    const index = this.listeners.indexOf(callback);
    if (index > -1) {
      this.listeners.splice(index, 1);
    }
  }

  getConnectionInfo(): {
    type: string;
    effectiveType: string;
    downlink: number;
    rtt: number;
  } | null {
    if (!this.connection) return null;

    return {
      type: this.connection.type || 'unknown',
      effectiveType: this.connection.effectiveType || 'unknown',
      downlink: this.connection.downlink || 0,
      rtt: this.connection.rtt || 0,
    };
  }
}