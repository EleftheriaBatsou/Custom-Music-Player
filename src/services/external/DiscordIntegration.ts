// Discord Rich Presence Integration - FRD REQ-EXT-002
import type { Track, DiscordPresence } from '../../types';

interface DiscordRPC {
  setActivity: (activity: any) => void;
  clearActivity: () => void;
  ready: boolean;
}

export class DiscordIntegration {
  private clientId: string;
  private rpc: DiscordRPC | null = null;
  private isEnabled: boolean = false;
  private currentActivity: DiscordPresence | null = null;

  constructor() {
    this.clientId = import.meta.env.VITE_DISCORD_CLIENT_ID || 'placeholder_discord_id';
    this.initializeRPC();
  }

  private async initializeRPC(): Promise<void> {
    try {
      // Check if Discord is available (would use electron-discord-rpc in real implementation)
      if (typeof window !== 'undefined' && (window as any).DiscordRPC) {
        this.rpc = new (window as any).DiscordRPC.Client({ transport: 'ipc' });
        
        if (this.rpc) {
          this.rpc.ready = false;
        }
        
        // Mock implementation for web environment
        this.rpc = {
          setActivity: (activity: any) => {
            console.log('Discord Rich Presence:', activity);
          },
          clearActivity: () => {
            console.log('Discord Rich Presence cleared');
          },
          ready: true,
        };
        
        this.isEnabled = true;
        console.log('Discord Rich Presence initialized');
      } else {
        console.log('Discord RPC not available in web environment');
      }
    } catch (error) {
      console.error('Discord RPC initialization failed:', error);
    }
  }

  updatePresence(track: Track | null, isPlaying: boolean, startTime?: number): void {
    if (!this.isEnabled || !this.rpc?.ready) return;

    if (!track) {
      this.clearPresence();
      return;
    }

    const activity: DiscordPresence = {
      details: track.title,
      state: `by ${track.artist}`,
      startTimestamp: startTime ? Math.floor(startTime / 1000) : undefined,
      endTimestamp: startTime && isPlaying 
        ? Math.floor((startTime + (track.duration * 1000)) / 1000)
        : undefined,
      largeImageKey: 'ytmusic_logo',
      largeImageText: 'YT Music Client',
      smallImageKey: isPlaying ? 'play' : 'pause',
      smallImageText: isPlaying ? 'Playing' : 'Paused',
    };

    this.currentActivity = activity;

    try {
      this.rpc.setActivity({
        details: activity.details,
        state: activity.state,
        startTimestamp: activity.startTimestamp,
        endTimestamp: activity.endTimestamp,
        largeImageKey: activity.largeImageKey,
        largeImageText: activity.largeImageText,
        smallImageKey: activity.smallImageKey,
        smallImageText: activity.smallImageText,
        instance: false,
      });
    } catch (error) {
      console.error('Discord presence update failed:', error);
    }
  }

  updatePlayState(isPlaying: boolean): void {
    if (!this.currentActivity || !this.rpc?.ready) return;

    const now = Date.now();
    
    this.currentActivity.smallImageKey = isPlaying ? 'play' : 'pause';
    this.currentActivity.smallImageText = isPlaying ? 'Playing' : 'Paused';
    
    if (isPlaying && !this.currentActivity.startTimestamp) {
      this.currentActivity.startTimestamp = Math.floor(now / 1000);
    } else if (!isPlaying) {
      this.currentActivity.startTimestamp = undefined;
      this.currentActivity.endTimestamp = undefined;
    }

    try {
      this.rpc.setActivity({
        details: this.currentActivity.details,
        state: this.currentActivity.state,
        startTimestamp: this.currentActivity.startTimestamp,
        endTimestamp: this.currentActivity.endTimestamp,
        largeImageKey: this.currentActivity.largeImageKey,
        largeImageText: this.currentActivity.largeImageText,
        smallImageKey: this.currentActivity.smallImageKey,
        smallImageText: this.currentActivity.smallImageText,
        instance: false,
      });
    } catch (error) {
      console.error('Discord play state update failed:', error);
    }
  }

  clearPresence(): void {
    if (this.rpc?.ready) {
      try {
        this.rpc.clearActivity();
        this.currentActivity = null;
      } catch (error) {
        console.error('Discord presence clear failed:', error);
      }
    }
  }

  enable(): void {
    this.isEnabled = true;
  }

  disable(): void {
    this.isEnabled = false;
    this.clearPresence();
  }

  isDiscordEnabled(): boolean {
    return this.isEnabled && this.rpc?.ready || false;
  }

  getCurrentActivity(): DiscordPresence | null {
    return this.currentActivity ? { ...this.currentActivity } : null;
  }
}