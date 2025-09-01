// YouTube Music API Integration - FRD Section 2.5.1
import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig } from 'axios';
import type { Track, Playlist, Album, Artist, SearchResult, User, APIResponse } from '../../types';

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

interface RateLimitState {
  requests: number;
  resetTime: number;
  maxRequests: number;
}

export class YouTubeMusicAPI {
  private client: AxiosInstance;
  private tokens: AuthTokens | null = null;
  private rateLimitState: RateLimitState;
  private baseURL: string;

  constructor() {
    this.baseURL = import.meta.env.VITE_YT_MUSIC_API_BASE_URL || 'https://music.youtube.com/youtubei/v1';
    this.rateLimitState = {
      requests: 0,
      resetTime: Date.now() + 60000, // Reset every minute
      maxRequests: 100, // Conservative rate limiting
    };

    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'YTMusicClient/1.0.0',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor for auth and rate limiting
    this.client.interceptors.request.use(
      async (config) => {
        // Rate limiting (FRD REQ-API-005)
        await this.enforceRateLimit();
        
        // Add authentication token
        if (this.tokens?.accessToken) {
          config.headers.Authorization = `Bearer ${this.tokens.accessToken}`;
        }

        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling and token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401 && this.tokens) {
          // Token expired, try to refresh
          try {
            await this.refreshAccessToken();
            // Retry original request
            return this.client.request(error.config);
          } catch (refreshError) {
            // Refresh failed, need re-authentication
            this.tokens = null;
            throw new Error('Authentication expired. Please log in again.');
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Authentication (FRD REQ-API-001)
  async authenticate(clientId: string, clientSecret: string): Promise<boolean> {
    try {
      // Note: In real implementation, this would use OAuth2 flow
      // For development, using placeholder implementation
      const response = await this.client.post('/auth/token', {
        client_id: clientId || import.meta.env.VITE_YT_MUSIC_CLIENT_ID,
        client_secret: clientSecret || import.meta.env.VITE_YT_MUSIC_CLIENT_SECRET,
        grant_type: 'client_credentials',
      });

      if (response.data.access_token) {
        this.tokens = {
          accessToken: response.data.access_token,
          refreshToken: response.data.refresh_token,
          expiresAt: Date.now() + (response.data.expires_in * 1000),
        };
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Authentication failed:', error);
      return false;
    }
  }

  private async refreshAccessToken(): Promise<void> {
    if (!this.tokens?.refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await this.client.post('/auth/refresh', {
      refresh_token: this.tokens.refreshToken,
    });

    this.tokens = {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token || this.tokens.refreshToken,
      expiresAt: Date.now() + (response.data.expires_in * 1000),
    };
  }

  private async enforceRateLimit(): Promise<void> {
    const now = Date.now();
    
    // Reset rate limit counter if window expired
    if (now > this.rateLimitState.resetTime) {
      this.rateLimitState.requests = 0;
      this.rateLimitState.resetTime = now + 60000;
    }

    // Check if we've exceeded rate limit
    if (this.rateLimitState.requests >= this.rateLimitState.maxRequests) {
      const waitTime = this.rateLimitState.resetTime - now;
      await new Promise(resolve => setTimeout(resolve, waitTime));
      this.rateLimitState.requests = 0;
      this.rateLimitState.resetTime = Date.now() + 60000;
    }

    this.rateLimitState.requests++;
  }

  // Track search and metadata (FRD REQ-API-002)
  async searchTracks(query: string, limit = 20): Promise<APIResponse<SearchResult>> {
    try {
      const response = await this.client.get('/search', {
        params: {
          q: query,
          type: 'track,artist,album,playlist',
          limit,
        },
      });

      const searchResult: SearchResult = {
        tracks: response.data.tracks?.map(this.mapTrackData) || [],
        artists: response.data.artists?.map(this.mapArtistData) || [],
        albums: response.data.albums?.map(this.mapAlbumData) || [],
        playlists: response.data.playlists?.map(this.mapPlaylistData) || [],
        query,
        total: response.data.total || 0,
      };

      return {
        data: searchResult,
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return this.handleAPIError('Search failed', error);
    }
  }

  async getTrackDetails(trackId: string): Promise<APIResponse<Track>> {
    try {
      const response = await this.client.get(`/tracks/${trackId}`);
      const track = this.mapTrackData(response.data);
      
      return {
        data: track,
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return this.handleAPIError('Track details fetch failed', error);
    }
  }

  // Playlist and album data (FRD REQ-API-003)
  async getPlaylist(playlistId: string): Promise<APIResponse<Playlist>> {
    try {
      const response = await this.client.get(`/playlists/${playlistId}`);
      const playlist = this.mapPlaylistData(response.data);
      
      return {
        data: playlist,
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return this.handleAPIError('Playlist fetch failed', error);
    }
  }

  async getAlbum(albumId: string): Promise<APIResponse<Album>> {
    try {
      const response = await this.client.get(`/albums/${albumId}`);
      const album = this.mapAlbumData(response.data);
      
      return {
        data: album,
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return this.handleAPIError('Album fetch failed', error);
    }
  }

  // User profile and preferences (FRD REQ-API-004)
  async getUserProfile(): Promise<APIResponse<User>> {
    try {
      const response = await this.client.get('/me');
      const user = this.mapUserData(response.data);
      
      return {
        data: user,
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return this.handleAPIError('User profile fetch failed', error);
    }
  }

  async updateUserPreferences(preferences: Partial<User['preferences']>): Promise<APIResponse<boolean>> {
    try {
      await this.client.patch('/me/preferences', preferences);
      
      return {
        data: true,
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return this.handleAPIError('Preferences update failed', error);
    }
  }

  async getUserPlaylists(): Promise<APIResponse<Playlist[]>> {
    try {
      const response = await this.client.get('/me/playlists');
      const playlists = response.data.map(this.mapPlaylistData);
      
      return {
        data: playlists,
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return this.handleAPIError('User playlists fetch failed', error);
    }
  }

  // Data mapping functions
  private mapTrackData(data: any): Track {
    return {
      id: data.id || data.videoId,
      title: data.title || data.name,
      artist: data.artist?.name || data.artists?.[0]?.name || 'Unknown Artist',
      album: data.album?.name || 'Unknown Album',
      duration: data.duration || data.lengthSeconds || 0,
      artwork: data.thumbnail?.url || data.thumbnails?.[0]?.url || '',
      audioUrl: data.streamingData?.adaptiveFormats?.[0]?.url || data.url || '',
      quality: this.determineQuality(data.streamingData?.adaptiveFormats),
      genre: data.genre,
      year: data.year || data.releaseDate ? new Date(data.releaseDate).getFullYear() : undefined,
      isExplicit: data.isExplicit || false,
      isLiked: data.isLiked || false,
    };
  }

  private mapArtistData(data: any): Artist {
    return {
      id: data.id || data.browseId,
      name: data.name || data.title,
      imageUrl: data.thumbnail?.url || data.thumbnails?.[0]?.url,
      biography: data.description,
      genres: data.genres || [],
      followerCount: data.subscriberCount ? parseInt(data.subscriberCount) : undefined,
    };
  }

  private mapAlbumData(data: any): Album {
    const tracks = data.tracks?.map(this.mapTrackData.bind(this)) || [];
    return {
      id: data.id || data.browseId,
      title: data.title || data.name,
      artist: (data.artist?.name || data.artists?.[0]?.name || 'Unknown Artist'),
      artwork: data.thumbnail?.url || data.thumbnails?.[0]?.url || '',
      tracks,
      releaseDate: new Date(data.releaseDate || data.year || Date.now()),
      year: data.year || (data.releaseDate ? new Date(data.releaseDate).getFullYear() : new Date().getFullYear()),
      genre: data.genre,
      duration: data.duration || tracks.reduce((sum: number, track: any) => sum + (track.duration || 0), 0),
      trackCount: tracks.length,
    };
  }

  private mapPlaylistData(data: any): Playlist {
    return {
      id: data.id || data.browseId,
      name: data.title || data.name,
      description: data.description || '',
      tracks: data.tracks?.map(this.mapTrackData.bind(this)) || [],
      createdAt: new Date(data.createdAt || Date.now()),
      updatedAt: new Date(data.updatedAt || Date.now()),
      isPublic: data.isPublic !== false, // Default to public
      artwork: data.thumbnail?.url || data.thumbnails?.[0]?.url,
      owner: data.owner?.name,
      trackCount: data.trackCount || data.tracks?.length || 0,
    };
  }

  private mapUserData(data: any): User {
    return {
      id: data.id,
      name: data.name || data.displayName,
      email: data.email,
      avatar: data.avatar?.url || data.thumbnails?.[0]?.url,
      subscription: data.subscription?.type || 'free',
      preferences: {
        theme: data.preferences?.theme || 'system',
        language: data.preferences?.language || 'en',
        audioQuality: data.preferences?.audioQuality || 'high',
        volume: data.preferences?.volume || 0.8,
        crossfadeDuration: data.preferences?.crossfadeDuration || 2,
        enableEQ: data.preferences?.enableEQ || false,
        eqSettings: data.preferences?.eqSettings || { enabled: false, preset: 'flat', bands: new Array(10).fill(0) },
        enableNormalization: data.preferences?.enableNormalization || true,
        cacheSize: data.preferences?.cacheSize || 50,
      },
    };
  }

  private determineQuality(adaptiveFormats: any[]): Track['quality'] {
    if (!adaptiveFormats || adaptiveFormats.length === 0) return 'standard';
    
    const highestBitrate = Math.max(...adaptiveFormats.map(f => f.bitrate || 0));
    
    if (highestBitrate >= 1411000) return 'lossless'; // CD quality
    if (highestBitrate >= 320000) return 'high';
    return 'standard';
  }

  private handleAPIError<T>(message: string, error: any): APIResponse<T> {
    const errorMessage = error.response?.data?.error?.message || error.message || 'Unknown error';
    console.error(`${message}:`, errorMessage);
    
    return {
      data: null as T,
      success: false,
      error: `${message}: ${errorMessage}`,
      timestamp: new Date(),
    };
  }

  // Health check and connectivity
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get('/health', { timeout: 5000 });
      return response.status === 200;
    } catch {
      return false;
    }
  }

  // Rate limiting status
  getRateLimitStatus(): { remaining: number; resetTime: number } {
    const remaining = Math.max(0, this.rateLimitState.maxRequests - this.rateLimitState.requests);
    return {
      remaining,
      resetTime: this.rateLimitState.resetTime,
    };
  }

  // Authentication status
  isAuthenticated(): boolean {
    return this.tokens !== null && this.tokens.expiresAt > Date.now();
  }

  // Logout
  logout(): void {
    this.tokens = null;
  }
}

// Singleton instance
export const youtubeMusicAPI = new YouTubeMusicAPI();