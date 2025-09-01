// Last.fm Scrobbling Integration - FRD REQ-EXT-001
import type { Track, LastFmScrobble } from '../../types';
import axios from 'axios';

interface LastFmSession {
  sessionKey: string;
  username: string;
  isAuthenticated: boolean;
}

interface ScrobbleQueue {
  track: Track;
  timestamp: number;
  duration: number;
  playedDuration: number;
}

export class LastFmIntegration {
  private apiKey: string;
  private apiSecret: string;
  private session: LastFmSession | null = null;
  private scrobbleQueue: ScrobbleQueue[] = [];
  private baseUrl = 'https://ws.audioscrobbler.com/2.0/';
  private scrobbleThreshold = 0.5; // Scrobble when 50% played or 4 minutes

  constructor() {
    this.apiKey = import.meta.env.VITE_LASTFM_API_KEY || 'placeholder_key';
    this.apiSecret = import.meta.env.VITE_LASTFM_API_SECRET || 'placeholder_secret';
    
    // Restore session if exists
    this.restoreSession();
    
    // Setup periodic scrobble submission
    this.startScrobbleWorker();
  }

  private restoreSession(): void {
    try {
      const stored = localStorage.getItem('lastfm_session');
      if (stored) {
        this.session = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to restore Last.fm session:', error);
      localStorage.removeItem('lastfm_session');
    }
  }

  private saveSession(): void {
    if (this.session) {
      localStorage.setItem('lastfm_session', JSON.stringify(this.session));
    }
  }

  async authenticate(username: string, password: string): Promise<boolean> {
    try {
      // Get session token
      const authResponse = await axios.post(this.baseUrl, {
        method: 'auth.getMobileSession',
        username,
        password,
        api_key: this.apiKey,
        format: 'json',
      });

      if (authResponse.data.session) {
        this.session = {
          sessionKey: authResponse.data.session.key,
          username: authResponse.data.session.name,
          isAuthenticated: true,
        };
        
        this.saveSession();
        console.log('Last.fm authentication successful');
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Last.fm authentication failed:', error);
      return false;
    }
  }

  logout(): void {
    this.session = null;
    localStorage.removeItem('lastfm_session');
    this.scrobbleQueue = [];
  }

  isAuthenticated(): boolean {
    return this.session?.isAuthenticated || false;
  }

  // Track scrobbling
  startTrackListening(track: Track): void {
    if (!this.isAuthenticated()) return;

    // Add to scrobble queue with timestamp
    const queueEntry: ScrobbleQueue = {
      track,
      timestamp: Date.now(),
      duration: track.duration,
      playedDuration: 0,
    };

    this.scrobbleQueue.push(queueEntry);
  }

  updateTrackProgress(trackId: string, currentTime: number): void {
    const queueEntry = this.scrobbleQueue.find(entry => entry.track.id === trackId);
    if (queueEntry) {
      queueEntry.playedDuration = currentTime;
      
      // Check if track should be scrobbled
      const playedPercentage = currentTime / queueEntry.duration;
      const shouldScrobble = playedPercentage >= this.scrobbleThreshold || currentTime >= 240; // 4 minutes
      
      if (shouldScrobble && !queueEntry.track.isLiked) {
        this.queueScrobble(queueEntry);
        // Mark as processed
        queueEntry.track.isLiked = true;
      }
    }
  }

  private queueScrobble(queueEntry: ScrobbleQueue): void {
    const scrobble: LastFmScrobble = {
      track: queueEntry.track.title,
      artist: queueEntry.track.artist,
      album: queueEntry.track.album,
      timestamp: Math.floor(queueEntry.timestamp / 1000),
      duration: queueEntry.duration,
    };

    this.submitScrobble(scrobble).catch(error => {
      console.error('Scrobble submission failed:', error);
    });
  }

  private async submitScrobble(scrobble: LastFmScrobble): Promise<boolean> {
    if (!this.session) return false;

    try {
      const response = await axios.post(this.baseUrl, {
        method: 'track.scrobble',
        'track[0]': scrobble.track,
        'artist[0]': scrobble.artist,
        'album[0]': scrobble.album,
        'timestamp[0]': scrobble.timestamp,
        'duration[0]': scrobble.duration,
        sk: this.session.sessionKey,
        api_key: this.apiKey,
        format: 'json',
      });

      return response.data.scrobbles?.['@attr']?.accepted > 0;
    } catch (error) {
      console.error('Scrobble submission failed:', error);
      return false;
    }
  }

  // Now playing updates
  async updateNowPlaying(track: Track): Promise<boolean> {
    if (!this.isAuthenticated() || !this.session) return false;

    try {
      await axios.post(this.baseUrl, {
        method: 'track.updateNowPlaying',
        track: track.title,
        artist: track.artist,
        album: track.album,
        duration: track.duration,
        sk: this.session.sessionKey,
        api_key: this.apiKey,
        format: 'json',
      });

      return true;
    } catch (error) {
      console.error('Now playing update failed:', error);
      return false;
    }
  }

  // Batch scrobble submission
  private startScrobbleWorker(): void {
    setInterval(() => {
      this.processScrobbleQueue();
    }, 30000); // Process every 30 seconds
  }

  private async processScrobbleQueue(): Promise<void> {
    const readyToScrobble = this.scrobbleQueue.filter(entry => {
      const playedPercentage = entry.playedDuration / entry.duration;
      return playedPercentage >= this.scrobbleThreshold || entry.playedDuration >= 240;
    });

    if (readyToScrobble.length === 0) return;

    try {
      // Submit scrobbles in batch
      const promises = readyToScrobble.map(entry => 
        this.submitScrobble({
          track: entry.track.title,
          artist: entry.track.artist,
          album: entry.track.album,
          timestamp: Math.floor(entry.timestamp / 1000),
          duration: entry.duration,
        })
      );

      await Promise.allSettled(promises);
      
      // Remove processed entries
      readyToScrobble.forEach(entry => {
        const index = this.scrobbleQueue.indexOf(entry);
        if (index > -1) {
          this.scrobbleQueue.splice(index, 1);
        }
      });

    } catch (error) {
      console.error('Batch scrobble processing failed:', error);
    }
  }

  getScrobbleStats(): {
    queueSize: number;
    scrobblesSubmitted: number;
    lastScrobbleTime: number | null;
  } {
    return {
      queueSize: this.scrobbleQueue.length,
      scrobblesSubmitted: 0, // Would track in real implementation
      lastScrobbleTime: null, // Would track in real implementation
    };
  }
}