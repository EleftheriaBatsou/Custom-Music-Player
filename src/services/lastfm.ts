import axios from 'axios';

const LASTFM_API_BASE = 'https://ws.audioscrobbler.com/2.0/';
const LASTFM_API_KEY = import.meta.env.VITE_LASTFM_API_KEY;
const LASTFM_SECRET = import.meta.env.VITE_LASTFM_SECRET;

export interface LastFmTrack {
  name: string;
  artist: {
    '#text': string;
    mbid?: string;
  };
  album?: {
    '#text': string;
    mbid?: string;
  };
  image?: Array<{
    '#text': string;
    size: 'small' | 'medium' | 'large' | 'extralarge';
  }>;
  url?: string;
  date?: {
    '#text': string;
    uts: string;
  };
  loved?: string;
  mbid?: string;
}

export interface LastFmUser {
  name: string;
  realname?: string;
  image: Array<{
    '#text': string;
    size: 'small' | 'medium' | 'large' | 'extralarge';
  }>;
  url: string;
  country?: string;
  playcount: string;
  registered: {
    '#text': string;
    unixtime: string;
  };
}

export interface LastFmArtist {
  name: string;
  playcount?: string;
  image: Array<{
    '#text': string;
    size: 'small' | 'medium' | 'large' | 'extralarge';
  }>;
  url: string;
  mbid?: string;
}

class LastFmService {
  private apiKey: string;
  private secret?: string;
  private sessionKey?: string;
  private username?: string;

  constructor() {
    this.apiKey = LASTFM_API_KEY || '';
    this.secret = LASTFM_SECRET;
    this.loadSession();
  }

  private loadSession() {
    const session = localStorage.getItem('lastfm_session');
    const username = localStorage.getItem('lastfm_username');
    if (session && username) {
      this.sessionKey = session;
      this.username = username;
    }
  }

  private saveSession(sessionKey: string, username: string) {
    this.sessionKey = sessionKey;
    this.username = username;
    localStorage.setItem('lastfm_session', sessionKey);
    localStorage.setItem('lastfm_username', username);
  }

  public clearSession() {
    this.sessionKey = undefined;
    this.username = undefined;
    localStorage.removeItem('lastfm_session');
    localStorage.removeItem('lastfm_username');
  }

  private async makeRequest(method: string, params: Record<string, any> = {}) {
    const requestParams = {
      method,
      api_key: this.apiKey,
      format: 'json',
      ...params,
    };

    if (this.sessionKey && ['track.scrobble', 'track.updateNowPlaying', 'track.love', 'track.unlove'].includes(method)) {
      requestParams.sk = this.sessionKey;
    }

    try {
      const response = await axios.get(LASTFM_API_BASE, {
        params: requestParams,
      });

      if (response.data.error) {
        throw new Error(`Last.fm API Error: ${response.data.message}`);
      }

      return response.data;
    } catch (error) {
      console.error('Last.fm API request failed:', error);
      throw error;
    }
  }

  // Authentication methods
  public isAuthenticated(): boolean {
    return !!(this.sessionKey && this.username);
  }

  public getAuthUrl(): string {
    return `https://www.last.fm/api/auth/?api_key=${this.apiKey}&cb=${window.location.origin}/lastfm/callback`;
  }

  public async authenticate(token: string): Promise<{ sessionKey: string; username: string }> {
    try {
      const response = await this.makeRequest('auth.getSession', { token });
      const sessionKey = response.session.key;
      const username = response.session.name;
      this.saveSession(sessionKey, username);
      return { sessionKey, username };
    } catch (error) {
      throw new Error('Failed to authenticate with Last.fm');
    }
  }

  // User methods
  public async getUserInfo(username?: string): Promise<LastFmUser> {
    const user = username || this.username || '';
    const response = await this.makeRequest('user.getInfo', { user });
    return response.user;
  }

  public async getRecentTracks(username?: string, limit: number = 50): Promise<LastFmTrack[]> {
    const user = username || this.username || '';
    const response = await this.makeRequest('user.getRecentTracks', { user, limit });
    
    if (!response.recenttracks?.track) {
      return [];
    }

    return Array.isArray(response.recenttracks.track) 
      ? response.recenttracks.track 
      : [response.recenttracks.track];
  }

  public async getLovedTracks(username?: string, limit: number = 50): Promise<LastFmTrack[]> {
    const user = username || this.username || '';
    const response = await this.makeRequest('user.getLovedTracks', { user, limit });
    
    if (!response.lovedtracks?.track) {
      return [];
    }

    return Array.isArray(response.lovedtracks.track) 
      ? response.lovedtracks.track 
      : [response.lovedtracks.track];
  }

  public async getTopTracks(username?: string, period: 'overall' | '7day' | '1month' | '3month' | '6month' | '12month' = 'overall', limit: number = 50): Promise<LastFmTrack[]> {
    const user = username || this.username || '';
    const response = await this.makeRequest('user.getTopTracks', { user, period, limit });
    
    if (!response.toptracks?.track) {
      return [];
    }

    return Array.isArray(response.toptracks.track) 
      ? response.toptracks.track 
      : [response.toptracks.track];
  }

  public async getTopArtists(username?: string, period: 'overall' | '7day' | '1month' | '3month' | '6month' | '12month' = 'overall', limit: number = 50): Promise<LastFmArtist[]> {
    const user = username || this.username || '';
    const response = await this.makeRequest('user.getTopArtists', { user, period, limit });
    
    if (!response.topartists?.artist) {
      return [];
    }

    return Array.isArray(response.topartists.artist) 
      ? response.topartists.artist 
      : [response.topartists.artist];
  }

  // Scrobbling methods
  public async scrobble(track: string, artist: string, timestamp?: number, album?: string): Promise<void> {
    if (!this.isAuthenticated()) {
      throw new Error('Must be authenticated to scrobble');
    }

    const params = {
      'track[0]': track,
      'artist[0]': artist,
      'timestamp[0]': timestamp || Math.floor(Date.now() / 1000),
    };

    if (album) {
      params['album[0]'] = album;
    }

    await this.makeRequest('track.scrobble', params);
  }

  public async updateNowPlaying(track: string, artist: string, album?: string): Promise<void> {
    if (!this.isAuthenticated()) {
      return; // Silent fail for now playing
    }

    const params = { track, artist };
    if (album) {
      params.album = album;
    }

    try {
      await this.makeRequest('track.updateNowPlaying', params);
    } catch (error) {
      console.warn('Failed to update now playing:', error);
    }
  }

  public async loveTrack(track: string, artist: string): Promise<void> {
    if (!this.isAuthenticated()) {
      throw new Error('Must be authenticated to love tracks');
    }

    await this.makeRequest('track.love', { track, artist });
  }

  public async unloveTrack(track: string, artist: string): Promise<void> {
    if (!this.isAuthenticated()) {
      throw new Error('Must be authenticated to unlove tracks');
    }

    await this.makeRequest('track.unlove', { track, artist });
  }

  // Discovery methods
  public async getSimilarArtists(artist: string, limit: number = 30): Promise<LastFmArtist[]> {
    const response = await this.makeRequest('artist.getSimilar', { artist, limit });
    
    if (!response.similarartists?.artist) {
      return [];
    }

    return Array.isArray(response.similarartists.artist) 
      ? response.similarartists.artist 
      : [response.similarartists.artist];
  }

  public async getSimilarTracks(track: string, artist: string, limit: number = 30): Promise<LastFmTrack[]> {
    const response = await this.makeRequest('track.getSimilar', { track, artist, limit });
    
    if (!response.similartracks?.track) {
      return [];
    }

    return Array.isArray(response.similartracks.track) 
      ? response.similartracks.track 
      : [response.similartracks.track];
  }

  // Chart methods
  public async getTopChartTracks(limit: number = 50): Promise<LastFmTrack[]> {
    const response = await this.makeRequest('chart.getTopTracks', { limit });
    
    if (!response.tracks?.track) {
      return [];
    }

    return Array.isArray(response.tracks.track) 
      ? response.tracks.track 
      : [response.tracks.track];
  }

  public async getTopChartArtists(limit: number = 50): Promise<LastFmArtist[]> {
    const response = await this.makeRequest('chart.getTopArtists', { limit });
    
    if (!response.artists?.artist) {
      return [];
    }

    return Array.isArray(response.artists.artist) 
      ? response.artists.artist 
      : [response.artists.artist];
  }

  // Search methods
  public async searchTracks(query: string, limit: number = 30): Promise<LastFmTrack[]> {
    const response = await this.makeRequest('track.search', { track: query, limit });
    
    if (!response.results?.trackmatches?.track) {
      return [];
    }

    return Array.isArray(response.results.trackmatches.track) 
      ? response.results.trackmatches.track 
      : [response.results.trackmatches.track];
  }

  public async searchArtists(query: string, limit: number = 30): Promise<LastFmArtist[]> {
    const response = await this.makeRequest('artist.search', { artist: query, limit });
    
    if (!response.results?.artistmatches?.artist) {
      return [];
    }

    return Array.isArray(response.results.artistmatches.artist) 
      ? response.results.artistmatches.artist 
      : [response.results.artistmatches.artist];
  }

  // Utility methods
  public getImageUrl(images: Array<{ '#text': string; size: string }>, size: 'small' | 'medium' | 'large' | 'extralarge' = 'large'): string {
    const image = images?.find(img => img.size === size);
    return image?.['#text'] || 'https://via.placeholder.com/300x300/666/fff?text=No+Image';
  }

  public getCurrentUsername(): string | undefined {
    return this.username;
  }
}

export const lastfmService = new LastFmService();
export default lastfmService;