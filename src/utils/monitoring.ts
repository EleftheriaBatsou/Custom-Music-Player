// Monitoring and Analytics Utilities
import type { Track, QueueItem } from '../types';

// Error tracking interface
export interface ErrorInfo {
  message: string;
  stack?: string;
  component?: string;
  action?: string;
  userId?: string;
  sessionId: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

// Performance metrics interface
export interface PerformanceMetric {
  name: string;
  value: number;
  unit: 'ms' | 'bytes' | 'count' | 'percentage';
  timestamp: Date;
  tags?: Record<string, string>;
}

// Analytics event interface
export interface AnalyticsEvent {
  category: string;
  action: string;
  label?: string;
  value?: number;
  customDimensions?: Record<string, any>;
}

class MonitoringService {
  private sessionId: string;
  private userId?: string;
  private sentryEnabled: boolean;
  private analyticsEnabled: boolean;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.sentryEnabled = !!import.meta.env.VITE_SENTRY_DSN;
    this.analyticsEnabled = !!import.meta.env.VITE_ANALYTICS_ID;
    this.init();
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private init() {
    // Initialize Sentry if enabled
    if (this.sentryEnabled && typeof window !== 'undefined') {
      this.initSentry();
    }

    // Initialize analytics if enabled
    if (this.analyticsEnabled && typeof window !== 'undefined') {
      this.initAnalytics();
    }

    // Set up performance monitoring
    this.initPerformanceMonitoring();
  }

  private async initSentry() {
    try {
      const Sentry = await import('@sentry/browser');
      
      Sentry.init({
        dsn: import.meta.env.VITE_SENTRY_DSN,
        environment: import.meta.env.VITE_APP_ENVIRONMENT || 'development',
        release: import.meta.env.VITE_APP_VERSION || '1.0.0',
        tracesSampleRate: 0.1,
        beforeSend: (event: any) => {
          // Filter out non-critical errors
          if (event.exception?.values?.[0]?.type === 'ChunkLoadError') {
            return null; // Don't report chunk load errors
          }
          return event;
        },
      });

      Sentry.setTag('component', 'ytmusic-client');
      Sentry.setContext('session', {
        id: this.sessionId,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.warn('Failed to initialize Sentry:', error);
    }
  }

  private initAnalytics() {
    // Privacy-compliant analytics initialization
    if (import.meta.env.VITE_ANALYTICS_ID) {
      // Initialize your preferred analytics service here
      // This is a placeholder for Google Analytics or similar
      console.log('Analytics initialized with ID:', import.meta.env.VITE_ANALYTICS_ID);
    }
  }

  private initPerformanceMonitoring() {
    if (typeof window === 'undefined') return;

    // Monitor initial page load
    window.addEventListener('load', () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      this.trackPerformance({
        name: 'page_load_time',
        value: navigation.loadEventEnd - navigation.fetchStart,
        unit: 'ms',
        timestamp: new Date(),
        tags: { type: 'navigation' },
      });
    });

    // Monitor resource loading
    if ('PerformanceObserver' in window) {
      const resourceObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.name.includes('.js') || entry.name.includes('.css')) {
            this.trackPerformance({
              name: 'resource_load_time',
              value: entry.duration,
              unit: 'ms',
              timestamp: new Date(),
              tags: {
                resource: entry.name.split('/').pop() || 'unknown',
                type: (entry as PerformanceResourceTiming).initiatorType,
              },
            });
          }
        });
      });
      
      resourceObserver.observe({ entryTypes: ['resource'] });
    }
  }

  // Public methods for error tracking
  captureError(error: Error, context?: Record<string, any>) {
    const errorInfo: ErrorInfo = {
      message: error.message,
      stack: error.stack,
      sessionId: this.sessionId,
      userId: this.userId,
      timestamp: new Date(),
      metadata: context,
    };

    // Log to console in development
    if (import.meta.env.DEV) {
      console.error('Error captured:', errorInfo);
    }

    // TODO: Send to Sentry when API key is available
    // Stubbed out for now - no Sentry API key
    /*
    if (this.sentryEnabled && typeof window !== 'undefined') {
      import('@sentry/browser').then(({ captureException, withScope }) => {
        withScope((scope) => {
          if (context) {
            scope.setContext('error_context', context);
          }
          captureException(error);
        });
      });
    }
    */

    return errorInfo;
  }

  captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info', context?: Record<string, any>) {
    if (import.meta.env.DEV) {
      console.log(`[${level.toUpperCase()}] ${message}`, context);
    }

    // TODO: Send to Sentry when API key is available
    // Stubbed out for now - no Sentry API key
    /*
    if (this.sentryEnabled && typeof window !== 'undefined') {
      import('@sentry/browser').then(({ captureMessage: sentryCaptureMessage, withScope }) => {
        withScope((scope) => {
          if (context) {
            scope.setContext('message_context', context);
          }
          sentryCaptureMessage(message, level);
        });
      });
    }
    */
  }

  // Performance tracking
  trackPerformance(metric: PerformanceMetric) {
    if (import.meta.env.DEV) {
      console.log('Performance metric:', metric);
    }

    // Send to analytics service
    this.trackEvent({
      category: 'Performance',
      action: metric.name,
      value: metric.value,
      customDimensions: {
        unit: metric.unit,
        ...metric.tags,
      },
    });
  }

  // User interaction tracking
  trackEvent(event: AnalyticsEvent) {
    if (!this.analyticsEnabled) return;

    if (import.meta.env.DEV) {
      console.log('Analytics event:', event);
    }

    // Send to analytics service
    // Implementation depends on your chosen analytics provider
  }

  // Music-specific tracking
  trackMusicEvent(action: 'play' | 'pause' | 'skip' | 'like' | 'add_to_queue', track?: Track) {
    this.trackEvent({
      category: 'Music',
      action,
      label: track?.title,
      customDimensions: {
        artist: track?.artist,
        album: track?.album,
        duration: track?.duration,
        quality: track?.quality,
      },
    });
  }

  trackSearchEvent(query: string, resultCount: number) {
    this.trackEvent({
      category: 'Search',
      action: 'search_performed',
      label: query,
      value: resultCount,
    });
  }

  trackPlaylistEvent(action: 'create' | 'edit' | 'delete' | 'share', playlistId?: string) {
    this.trackEvent({
      category: 'Playlist',
      action,
      label: playlistId,
    });
  }

  // Health checks
  async performHealthCheck(): Promise<boolean> {
    try {
      // Check critical services
      const checks = await Promise.allSettled([
        this.checkAudioEngine(),
        this.checkAPIConnectivity(),
        this.checkLocalStorage(),
      ]);

      const failures = checks.filter((check) => check.status === 'rejected');
      
      if (failures.length > 0) {
        this.captureMessage('Health check failures detected', 'warning', {
          failures: failures.length,
          total: checks.length,
        });
        return false;
      }

      return true;
    } catch (error) {
      this.captureError(error as Error, { context: 'health_check' });
      return false;
    }
  }

  private async checkAudioEngine(): Promise<void> {
    // Check if audio context is available
    if (!window.AudioContext && !(window as any).webkitAudioContext) {
      throw new Error('Audio context not available');
    }
  }

  private async checkAPIConnectivity(): Promise<void> {
    // Test API connectivity (simplified check)
    try {
      const response = await fetch('https://music.youtube.com', { method: 'HEAD', mode: 'no-cors' });
      // No-cors mode doesn't allow reading response, so just check if it doesn't throw
    } catch (error) {
      throw new Error('API connectivity check failed');
    }
  }

  private async checkLocalStorage(): Promise<void> {
    try {
      const testKey = '__health_check__';
      localStorage.setItem(testKey, 'test');
      localStorage.removeItem(testKey);
    } catch (error) {
      throw new Error('Local storage not available');
    }
  }

  // Set user ID for tracking
  setUserId(userId: string) {
    this.userId = userId;
    
    // TODO: Set Sentry user when API key is available
    // Stubbed out for now - no Sentry API key
    /*
    if (this.sentryEnabled && typeof window !== 'undefined') {
      import('@sentry/browser').then(({ configureScope }) => {
        configureScope((scope) => {
          scope.setUser({ id: userId });
        });
      });
    }
    */
  }

  // Get session info
  getSessionInfo() {
    return {
      sessionId: this.sessionId,
      userId: this.userId,
      timestamp: new Date(),
    };
  }
}

// Export singleton instance
export const monitoring = new MonitoringService();

// Convenience exports
export const captureError = (error: Error, context?: Record<string, any>) => 
  monitoring.captureError(error, context);

export const captureMessage = (message: string, level?: 'info' | 'warning' | 'error', context?: Record<string, any>) => 
  monitoring.captureMessage(message, level, context);

export const trackPerformance = (metric: PerformanceMetric) => 
  monitoring.trackPerformance(metric);

export const trackEvent = (event: AnalyticsEvent) => 
  monitoring.trackEvent(event);

export const trackMusicEvent = (action: 'play' | 'pause' | 'skip' | 'like' | 'add_to_queue', track?: Track) =>
  monitoring.trackMusicEvent(action, track);

export const trackSearchEvent = (query: string, resultCount: number) =>
  monitoring.trackSearchEvent(query, resultCount);

export const trackPlaylistEvent = (action: 'create' | 'edit' | 'delete' | 'share', playlistId?: string) =>
  monitoring.trackPlaylistEvent(action, playlistId);

export default monitoring;