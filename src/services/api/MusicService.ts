// Music Service Layer - FRD Section 2.5.1 & 2.4
import type { Track, Playlist, Album, Artist, SearchResult, APIResponse } from '../../types';
import { youtubeMusicAPI } from './YouTubeMusicAPI';

export class MusicService {
  private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();
  private defaultCacheTTL = 5 * 60 * 1000; // 5 minutes

  // Search functionality (FRD REQ-SEARCH-001 to REQ-SEARCH-004)
  async search(query: string, filters?: {
    type?: 'track' | 'artist' | 'album' | 'playlist';
    genre?: string;
    year?: number;
    duration?: 'short' | 'medium' | 'long';
  }): Promise<APIResponse<SearchResult>> {
    const cacheKey = `search:${query}:${JSON.stringify(filters || {})}`;
    
    // Check cache first
    const cached = this.getCachedResult(cacheKey);
    if (cached) {
      return {
        data: cached,
        success: true,
        timestamp: new Date(),
      };
    }

    try {
      const result = await youtubeMusicAPI.searchTracks(query);
      
      if (result.success && result.data) {
        // Apply filters if provided
        let filteredResult = result.data;
        
        if (filters) {
          filteredResult = this.applySearchFilters(result.data, filters);
        }

        // Cache the result
        this.setCachedResult(cacheKey, filteredResult);
        
        return {
          data: filteredResult,
          success: true,
          timestamp: new Date(),
        };
      }
      
      return result;
    } catch (error) {
      return {
        data: null as any,
        success: false,
        error: `Search failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date(),
      };
    }
  }

  private applySearchFilters(result: SearchResult, filters: any): SearchResult {
    let filteredTracks = result.tracks;
    let filteredArtists = result.artists;
    let filteredAlbums = result.albums;
    let filteredPlaylists = result.playlists;

    if (filters.type) {
      switch (filters.type) {
        case 'track':
          filteredArtists = [];
          filteredAlbums = [];
          filteredPlaylists = [];
          break;
        case 'artist':
          filteredTracks = [];
          filteredAlbums = [];
          filteredPlaylists = [];
          break;
        case 'album':
          filteredTracks = [];
          filteredArtists = [];
          filteredPlaylists = [];
          break;
        case 'playlist':
          filteredTracks = [];
          filteredArtists = [];
          filteredAlbums = [];
          break;
      }
    }

    if (filters.genre) {
      filteredTracks = filteredTracks.filter(track => 
        track.genre?.toLowerCase().includes(filters.genre.toLowerCase())
      );
    }

    if (filters.year) {
      filteredTracks = filteredTracks.filter(track => track.year === filters.year);
      filteredAlbums = filteredAlbums.filter(album => 
        album.releaseDate && album.releaseDate.getFullYear() === filters.year
      );
    }

    if (filters.duration) {
      filteredTracks = filteredTracks.filter(track => {
        switch (filters.duration) {
          case 'short': return track.duration < 180; // < 3 minutes
          case 'medium': return track.duration >= 180 && track.duration < 360; // 3-6 minutes
          case 'long': return track.duration >= 360; // > 6 minutes
          default: return true;
        }
      });
    }

    return {
      tracks: filteredTracks,
      artists: filteredArtists,
      albums: filteredAlbums,
      playlists: filteredPlaylists,
      query: result.query,
      total: filteredTracks.length + filteredArtists.length + filteredAlbums.length + filteredPlaylists.length,
    };
  }

  // Auto-complete and suggestions (FRD REQ-SEARCH-003)
  async getSearchSuggestions(query: string): Promise<APIResponse<string[]>> {
    if (query.length < 2) {
      return {
        data: [],
        success: true,
        timestamp: new Date(),
      };
    }

    const cacheKey = `suggestions:${query}`;
    const cached = this.getCachedResult(cacheKey);
    
    if (cached) {
      return {
        data: cached,
        success: true,
        timestamp: new Date(),
      };
    }

    try {
      // Mock implementation - in real app would call YT Music suggestions API
      const suggestions = [
        `${query} remix`,
        `${query} live`,
        `${query} acoustic`,
        `${query} instrumental`,
        `${query} cover`,
      ].filter(suggestion => suggestion.length > query.length);

      this.setCachedResult(cacheKey, suggestions, 2 * 60 * 1000); // 2 minute cache

      return {
        data: suggestions,
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        data: [],
        success: false,
        error: `Suggestions failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date(),
      };
    }
  }

  // Trending and recommendations
  async getTrendingTracks(genre?: string): Promise<APIResponse<Track[]>> {
    const cacheKey = `trending:${genre || 'all'}`;
    const cached = this.getCachedResult(cacheKey);
    
    if (cached) {
      return {
        data: cached,
        success: true,
        timestamp: new Date(),
      };
    }

    try {
      // Mock implementation
      const mockTracks: Track[] = [];
      
      this.setCachedResult(cacheKey, mockTracks, 30 * 60 * 1000); // 30 minute cache

      return {
        data: mockTracks,
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        data: [],
        success: false,
        error: `Trending fetch failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date(),
      };
    }
  }

  // Recently played (FRD REQ-LIB-002)
  async getRecentlyPlayed(limit = 100): Promise<APIResponse<Track[]>> {
    try {
      // Mock implementation - would require public method on YouTubeMusicAPI
      const tracks: Track[] = [];
      
      return {
        data: tracks,
        success: true,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        data: [],
        success: false,
        error: `Recent tracks fetch failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date(),
      };
    }
  }

  // Cache management
  private getCachedResult(key: string): any | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() < cached.timestamp + cached.ttl) {
      return cached.data;
    }
    
    if (cached) {
      this.cache.delete(key);
    }
    
    return null;
  }

  private setCachedResult(key: string, data: any, ttl = this.defaultCacheTTL): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });

    // Cleanup old cache entries
    if (this.cache.size > 1000) {
      this.cleanupCache();
    }
  }

  private cleanupCache(): void {
    const now = Date.now();
    for (const [key, cached] of this.cache.entries()) {
      if (now > cached.timestamp + cached.ttl) {
        this.cache.delete(key);
      }
    }
  }

  // Service health
  async checkServiceHealth(): Promise<boolean> {
    try {
      return await youtubeMusicAPI.healthCheck();
    } catch {
      return false;
    }
  }

  // Authentication management
  async authenticate(): Promise<boolean> {
    const clientId = import.meta.env.VITE_YT_MUSIC_CLIENT_ID;
    const clientSecret = import.meta.env.VITE_YT_MUSIC_CLIENT_SECRET;
    
    return await youtubeMusicAPI.authenticate(clientId, clientSecret);
  }

  isAuthenticated(): boolean {
    return youtubeMusicAPI.isAuthenticated();
  }

  logout(): void {
    youtubeMusicAPI.logout();
    this.cache.clear();
  }

  // Cache statistics
  getCacheStats(): { size: number; hitRate: number } {
    return {
      size: this.cache.size,
      hitRate: 0, // Would track in real implementation
    };
  }
}

// Singleton instance
export const musicService = new MusicService();