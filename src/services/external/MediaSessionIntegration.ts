// Media Session API Integration - FRD REQ-EXT-003
import type { Track } from '../../types';

interface MediaSessionCallbacks {
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onSeek: (time: number) => void;
  onPreviousTrack: () => void;
  onNextTrack: () => void;
  onSeekBackward: (skipTime?: number) => void;
  onSeekForward: (skipTime?: number) => void;
}

export class MediaSessionIntegration {
  private isSupported: boolean;
  private callbacks: Partial<MediaSessionCallbacks> = {};
  private currentTrack: Track | null = null;

  constructor() {
    this.isSupported = 'mediaSession' in navigator;
    
    if (this.isSupported) {
      this.setupMediaSession();
    } else {
      console.warn('Media Session API not supported in this browser');
    }
  }

  private setupMediaSession(): void {
    if (!navigator.mediaSession) return;

    // Setup action handlers
    this.setupActionHandlers();
    
    console.log('Media Session API initialized');
  }

  private setupActionHandlers(): void {
    if (!navigator.mediaSession) return;

    const actions: Array<{
      action: MediaSessionAction;
      handler: (details?: MediaSessionActionDetails) => void;
    }> = [
      {
        action: 'play',
        handler: () => this.callbacks.onPlay?.(),
      },
      {
        action: 'pause',
        handler: () => this.callbacks.onPause?.(),
      },
      {
        action: 'stop',
        handler: () => this.callbacks.onStop?.(),
      },
      {
        action: 'seekto',
        handler: (details) => {
          if (details?.seekTime !== undefined) {
            this.callbacks.onSeek?.(details.seekTime);
          }
        },
      },
      {
        action: 'previoustrack',
        handler: () => this.callbacks.onPreviousTrack?.(),
      },
      {
        action: 'nexttrack',
        handler: () => this.callbacks.onNextTrack?.(),
      },
      {
        action: 'seekbackward',
        handler: (details) => {
          const skipTime = details?.seekOffset || 10;
          this.callbacks.onSeekBackward?.(skipTime);
        },
      },
      {
        action: 'seekforward',
        handler: (details) => {
          const skipTime = details?.seekOffset || 10;
          this.callbacks.onSeekForward?.(skipTime);
        },
      },
    ];

    actions.forEach(({ action, handler }) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch (error) {
        console.warn(`Failed to set handler for ${action}:`, error);
      }
    });
  }

  // Update media metadata
  updateMetadata(track: Track | null): void {
    if (!this.isSupported || !navigator.mediaSession) return;

    this.currentTrack = track;

    if (!track) {
      navigator.mediaSession.metadata = null;
      return;
    }

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist,
        album: track.album,
        artwork: track.artwork ? [
          { src: track.artwork, sizes: '96x96', type: 'image/jpeg' },
          { src: track.artwork, sizes: '128x128', type: 'image/jpeg' },
          { src: track.artwork, sizes: '192x192', type: 'image/jpeg' },
          { src: track.artwork, sizes: '256x256', type: 'image/jpeg' },
          { src: track.artwork, sizes: '384x384', type: 'image/jpeg' },
          { src: track.artwork, sizes: '512x512', type: 'image/jpeg' },
        ] : [],
      });
    } catch (error) {
      console.error('Media metadata update failed:', error);
    }
  }

  // Update playback state
  updatePlaybackState(state: MediaSessionPlaybackState): void {
    if (!this.isSupported || !navigator.mediaSession) return;

    try {
      navigator.mediaSession.playbackState = state;
    } catch (error) {
      console.error('Playback state update failed:', error);
    }
  }

  // Update position state for seek bar
  updatePositionState(duration: number, currentTime: number, playbackRate = 1): void {
    if (!this.isSupported || !navigator.mediaSession) return;

    try {
      navigator.mediaSession.setPositionState({
        duration,
        position: currentTime,
        playbackRate,
      });
    } catch (error) {
      console.error('Position state update failed:', error);
    }
  }

  // Register callbacks
  setCallbacks(callbacks: Partial<MediaSessionCallbacks>): void {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  // Enable/disable specific actions
  enableAction(action: MediaSessionAction, enabled: boolean): void {
    if (!this.isSupported || !navigator.mediaSession) return;

    try {
      if (enabled) {
        // Re-enable action (would need to re-setup handler)
        this.setupActionHandlers();
      } else {
        navigator.mediaSession.setActionHandler(action, null);
      }
    } catch (error) {
      console.error(`Failed to ${enabled ? 'enable' : 'disable'} action ${action}:`, error);
    }
  }

  // Get supported actions
  getSupportedActions(): MediaSessionAction[] {
    if (!this.isSupported) return [];

    const allActions: MediaSessionAction[] = [
      'play', 'pause', 'stop', 'seekto', 'seekbackward', 'seekforward',
      'previoustrack', 'nexttrack', 'skipad'
    ];

    // Test which actions are supported
    const supported: MediaSessionAction[] = [];
    
    allActions.forEach(action => {
      try {
        navigator.mediaSession?.setActionHandler(action, () => {});
        supported.push(action);
      } catch {
        // Action not supported
      }
    });

    return supported;
  }

  // Cleanup
  dispose(): void {
    if (this.isSupported && navigator.mediaSession) {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = 'none';
      
      // Clear all action handlers
      const actions: MediaSessionAction[] = [
        'play', 'pause', 'stop', 'seekto', 'seekbackward', 'seekforward',
        'previoustrack', 'nexttrack'
      ];
      
      actions.forEach(action => {
        try {
          navigator.mediaSession!.setActionHandler(action, null);
        } catch {
          // Ignore errors during cleanup
        }
      });
    }
  }

  isMediaSessionSupported(): boolean {
    return this.isSupported;
  }

  getCurrentTrack(): Track | null {
    return this.currentTrack;
  }
}