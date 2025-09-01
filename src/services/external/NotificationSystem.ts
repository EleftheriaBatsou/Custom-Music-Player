// System Notification Support - FRD REQ-EXT-005
import type { Track } from '../../types';

interface NotificationOptions {
  title: string;
  body?: string;
  icon?: string;
  image?: string;
  badge?: string;
  tag?: string;
  silent?: boolean;
  requireInteraction?: boolean;
  actions?: any[]; // NotificationAction not available in all environments
}

interface NotificationPermissionStatus {
  granted: boolean;
  denied: boolean;
  default: boolean;
}

export class NotificationSystem {
  private isSupported: boolean;
  private permission: NotificationPermission;
  private activeNotifications: Map<string, Notification> = new Map();
  private callbacks: any = {};
  private settings: {
    enabled: boolean;
    showTrackChanges: boolean;
    showPlaybackEvents: boolean;
    showSystemEvents: boolean;
    requireInteraction: boolean;
    silent: boolean;
  };

  constructor() {
    this.isSupported = 'Notification' in window;
    this.permission = this.isSupported ? Notification.permission : 'denied';
    
    this.settings = {
      enabled: true,
      showTrackChanges: true,
      showPlaybackEvents: false,
      showSystemEvents: true,
      requireInteraction: false,
      silent: false,
    };

    this.loadSettings();
  }

  private loadSettings(): void {
    try {
      const stored = localStorage.getItem('notification_settings');
      if (stored) {
        this.settings = { ...this.settings, ...JSON.parse(stored) };
      }
    } catch (error) {
      console.error('Failed to load notification settings:', error);
    }
  }

  private saveSettings(): void {
    try {
      localStorage.setItem('notification_settings', JSON.stringify(this.settings));
    } catch (error) {
      console.error('Failed to save notification settings:', error);
    }
  }

  async requestPermission(): Promise<boolean> {
    if (!this.isSupported) {
      console.warn('Notifications not supported in this browser');
      return false;
    }

    try {
      this.permission = await Notification.requestPermission();
      return this.permission === 'granted';
    } catch (error) {
      console.error('Notification permission request failed:', error);
      return false;
    }
  }

  getPermissionStatus(): NotificationPermissionStatus {
    return {
      granted: this.permission === 'granted',
      denied: this.permission === 'denied',
      default: this.permission === 'default',
    };
  }

  // Track change notifications
  notifyTrackChange(track: Track, isPlaying: boolean): void {
    if (!this.shouldShowNotification('trackChange')) return;

    const options: NotificationOptions = {
      title: track.title,
      body: `${track.artist} • ${track.album}`,
      icon: '/icon-192.png',
      image: track.artwork,
      tag: 'track-change',
      silent: this.settings.silent,
      requireInteraction: this.settings.requireInteraction,
      actions: [
        { action: 'pause', title: 'Pause', icon: '/icons/pause.png' },
        { action: 'next', title: 'Next', icon: '/icons/next.png' },
      ],
    };

    this.showNotification('track-change', options);
  }

  // Playback event notifications
  notifyPlaybackEvent(event: 'play' | 'pause' | 'stop', track?: Track): void {
    if (!this.shouldShowNotification('playbackEvent')) return;

    const eventMessages = {
      play: 'Playback started',
      pause: 'Playback paused',
      stop: 'Playback stopped',
    };

    const options: NotificationOptions = {
      title: eventMessages[event],
      body: track ? `${track.title} by ${track.artist}` : undefined,
      icon: '/icon-192.png',
      tag: 'playback-event',
      silent: true, // Playback events should be silent
    };

    this.showNotification('playback-event', options);
  }

  // System event notifications
  notifySystemEvent(type: 'connection_lost' | 'connection_restored' | 'cache_full' | 'error', message: string): void {
    if (!this.shouldShowNotification('systemEvent')) return;

    const typeMessages = {
      connection_lost: 'Connection Lost',
      connection_restored: 'Connection Restored',
      cache_full: 'Cache Full',
      error: 'System Error',
    };

    const options: NotificationOptions = {
      title: typeMessages[type],
      body: message,
      icon: '/icon-192.png',
      tag: `system-${type}`,
      requireInteraction: type === 'error',
      actions: type === 'cache_full' ? [
        { action: 'clear-cache', title: 'Clear Cache', icon: '/icons/clear.png' },
        { action: 'settings', title: 'Settings', icon: '/icons/settings.png' },
      ] : undefined,
    };

    this.showNotification(`system-${type}`, options);
  }

  private shouldShowNotification(type: 'trackChange' | 'playbackEvent' | 'systemEvent'): boolean {
    if (!this.isSupported || this.permission !== 'granted' || !this.settings.enabled) {
      return false;
    }

    switch (type) {
      case 'trackChange':
        return this.settings.showTrackChanges;
      case 'playbackEvent':
        return this.settings.showPlaybackEvents;
      case 'systemEvent':
        return this.settings.showSystemEvents;
      default:
        return false;
    }
  }

  private showNotification(id: string, options: NotificationOptions): void {
    try {
      // Close existing notification with same tag
      if (options.tag) {
        this.closeNotification(options.tag);
      }

      const notification = new Notification(options.title, {
        body: options.body,
        icon: options.icon,
        badge: options.badge,
        tag: options.tag,
        silent: options.silent,
        requireInteraction: options.requireInteraction,
        // Remove image and actions as they may not be supported
      });

      // Store reference
      this.activeNotifications.set(id, notification);

      // Setup event handlers
      notification.onclick = () => {
        window.focus();
        this.closeNotification(id);
      };

      notification.onclose = () => {
        this.activeNotifications.delete(id);
      };

      notification.onerror = (error) => {
        console.error('Notification error:', error);
        this.activeNotifications.delete(id);
      };

      // Handle action clicks
      // Action handling would be implemented here for supporting browsers
      // notification.addEventListener('notificationclick', (event) => { ... });

      // Auto-close after 5 seconds (unless requireInteraction is true)
      if (!options.requireInteraction) {
        setTimeout(() => {
          this.closeNotification(id);
        }, 5000);
      }

    } catch (error) {
      console.error('Failed to show notification:', error);
    }
  }

  private handleNotificationAction(action: string, notificationId: string): void {
    switch (action) {
      case 'pause':
        this.callbacks.pause?.();
        break;
      case 'play':
        this.callbacks.play?.();
        break;
      case 'next':
        this.callbacks.nextTrack?.();
        break;
      case 'previous':
        this.callbacks.previousTrack?.();
        break;
      case 'clear-cache':
        // Would trigger cache clearing
        break;
      case 'settings':
        // Would open settings page
        break;
    }

    this.closeNotification(notificationId);
  }

  closeNotification(id: string): void {
    const notification = this.activeNotifications.get(id);
    if (notification) {
      notification.close();
      this.activeNotifications.delete(id);
    }
  }

  closeAllNotifications(): void {
    this.activeNotifications.forEach((notification, id) => {
      notification.close();
      this.activeNotifications.delete(id);
    });
  }

  // Settings management
  updateSettings(newSettings: Partial<typeof this.settings>): void {
    this.settings = { ...this.settings, ...newSettings };
    this.saveSettings();
  }

  getSettings(): typeof this.settings {
    return { ...this.settings };
  }

  // Register callbacks for notification actions
  setCallbacks(callbacks: any): void {
    this.callbacks = callbacks;
  }

  // Test notification
  async testNotification(): Promise<boolean> {
    if (!this.isSupported) {
      return false;
    }

    const hasPermission = await this.requestPermission();
    if (!hasPermission) {
      return false;
    }

    try {
      this.showNotification('test', {
        title: 'YT Music Client',
        body: 'Notifications are working correctly!',
        icon: '/icon-192.png',
        tag: 'test-notification',
      });
      return true;
    } catch (error) {
      console.error('Test notification failed:', error);
      return false;
    }
  }

  // Check if notifications are supported and enabled
  isNotificationSupported(): boolean {
    return this.isSupported;
  }

  isNotificationEnabled(): boolean {
    return this.isSupported && this.permission === 'granted' && this.settings.enabled;
  }

  // Cleanup
  dispose(): void {
    this.closeAllNotifications();
  }
}

// Singleton instance
export const notificationSystem = new NotificationSystem();