// Search and Discovery System - FRD Section 2.4.2
import type { Track, Playlist, Album, Artist, SearchResult } from '../../types';
import { musicService } from '../api/MusicService';
import Dexie from 'dexie';
import type { Table } from 'dexie';

interface SearchHistoryEntry {
  id: string;
  query: string;
  timestamp: Date;
  resultCount: number;
  clickedResults: string[];
}

interface SearchSuggestion {
  text: string;
  type: 'query' | 'track' | 'artist' | 'album';
  popularity: number;
  source: 'history' | 'trending' | 'api';
}

interface SearchFilters {
  type?: 'track' | 'artist' | 'album' | 'playlist' | 'all';
  genre?: string[];
  year?: { min?: number; max?: number };
  duration?: { min?: number; max?: number };
  quality?: 'standard' | 'high' | 'lossless';
  explicit?: boolean;
  sortBy?: 'relevance' | 'popularity' | 'date' | 'duration' | 'title';
  sortOrder?: 'asc' | 'desc';
}

class SearchDB extends Dexie {
  history!: Table<SearchHistoryEntry>;
  suggestions!: Table<SearchSuggestion>;

  constructor() {
    super('YTMusicClientSearch');
    
    this.version(1).stores({
      history: '++id, query, timestamp, resultCount',
      suggestions: '++id, text, type, popularity, source',
    });
  }
}

export class SearchEngine {
  private db: SearchDB;
  private searchCache: Map<string, { result: SearchResult; timestamp: number }>;
  private maxHistoryEntries: number = 1000;
  private suggestionCache: Map<string, SearchSuggestion[]>;
  private activeSearches: Map<string, AbortController>;

  constructor() {
    this.db = new SearchDB();
    this.searchCache = new Map();
    this.suggestionCache = new Map();
    this.activeSearches = new Map();
    
    this.initializeDB();
  }

  private async initializeDB(): Promise<void> {
    try {
      await this.db.open();
      await this.cleanupOldHistory();
    } catch (error) {
      console.error('Search database initialization failed:', error);
    }
  }

  // Global search implementation (FRD REQ-SEARCH-001)
  async search(
    query: string, 
    filters: SearchFilters = {}, 
    limit = 50
  ): Promise<SearchResult> {
    // Cancel any existing search for this query
    const searchKey = this.generateSearchKey(query, filters);
    const existingSearch = this.activeSearches.get(searchKey);
    if (existingSearch) {
      existingSearch.abort();
    }

    // Create new abort controller for this search
    const abortController = new AbortController();
    this.activeSearches.set(searchKey, abortController);

    try {
      // Check cache first (5-minute TTL)
      const cached = this.getCachedSearch(searchKey);
      if (cached) {
        this.activeSearches.delete(searchKey);
        await this.recordSearch(query, cached.tracks.length + cached.artists.length + cached.albums.length + cached.playlists.length);
        return cached;
      }

      // Perform search
      const apiFilters = {
        type: filters.type === 'all' ? undefined : filters.type,
        genre: Array.isArray(filters.genre) ? filters.genre[0] : filters.genre,
        year: filters.year?.min || filters.year?.max,
        duration: filters.duration ? (
          filters.duration.min && filters.duration.min > 240 ? 'long' as const :
          filters.duration.max && filters.duration.max < 120 ? 'short' as const : 'medium' as const
        ) : undefined,
      };
      const response = await musicService.search(query, apiFilters);
      
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Search failed');
      }

      let result = response.data;

      // Apply additional filters and sorting
      result = this.applyAdvancedFilters(result, filters);
      result = this.applySorting(result, filters.sortBy, filters.sortOrder);
      
      // Limit results
      result = this.limitResults(result, limit);

      // Cache result
      this.cacheSearch(searchKey, result);

      // Record search history (FRD REQ-SEARCH-004)
      await this.recordSearch(query, result.tracks.length + result.artists.length + result.albums.length + result.playlists.length);

      this.activeSearches.delete(searchKey);
      return result;

    } catch (error) {
      this.activeSearches.delete(searchKey);
      console.error('Search failed:', error);
      throw error;
    }
  }

  // Advanced search filters (FRD REQ-SEARCH-002)
  private applyAdvancedFilters(result: SearchResult, filters: SearchFilters): SearchResult {
    let { tracks, artists, albums, playlists } = result;

    // Filter by genre
    if (filters.genre && filters.genre.length > 0) {
      tracks = tracks.filter(track => 
        filters.genre!.some(genre => 
          track.genre?.toLowerCase().includes(genre.toLowerCase())
        )
      );
    }

    // Filter by year range
    if (filters.year) {
      tracks = tracks.filter(track => {
        if (!track.year) return true;
        const min = filters.year!.min || 0;
        const max = filters.year!.max || new Date().getFullYear();
        return track.year >= min && track.year <= max;
      });

      albums = albums.filter(album => {
        if (!album.releaseDate) return true;
        const year = album.releaseDate.getFullYear();
        const min = filters.year!.min || 0;
        const max = filters.year!.max || new Date().getFullYear();
        return year >= min && year <= max;
      });
    }

    // Filter by duration range
    if (filters.duration) {
      tracks = tracks.filter(track => {
        const min = filters.duration!.min || 0;
        const max = filters.duration!.max || Infinity;
        return track.duration >= min && track.duration <= max;
      });
    }

    // Filter by quality
    if (filters.quality) {
      tracks = tracks.filter(track => track.quality === filters.quality);
    }

    // Filter explicit content
    if (filters.explicit === false) {
      tracks = tracks.filter(track => !track.isExplicit);
    }

    return { ...result, tracks, artists, albums, playlists };
  }

  private applySorting(result: SearchResult, sortBy?: string, sortOrder: 'asc' | 'desc' = 'desc'): SearchResult {
    if (!sortBy || sortBy === 'relevance') {
      return result; // Keep API relevance order
    }

    const sortMultiplier = sortOrder === 'asc' ? 1 : -1;

    // Sort tracks
    result.tracks.sort((a, b) => {
      switch (sortBy) {
        case 'popularity':
          // Would use actual popularity metrics in real implementation
          return 0;
        case 'date':
          return sortMultiplier * ((a.year || 0) - (b.year || 0));
        case 'duration':
          return sortMultiplier * (a.duration - b.duration);
        case 'title':
          return sortMultiplier * a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    // Sort albums
    result.albums.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          const aTime = a.releaseDate?.getTime() || 0;
          const bTime = b.releaseDate?.getTime() || 0;
          return sortMultiplier * (aTime - bTime);
        case 'title':
          return sortMultiplier * a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    // Sort artists and playlists by name
    result.artists.sort((a, b) => sortMultiplier * a.name.localeCompare(b.name));
    result.playlists.sort((a, b) => sortMultiplier * a.name.localeCompare(b.name));

    return result;
  }

  private limitResults(result: SearchResult, limit: number): SearchResult {
    const perCategory = Math.ceil(limit / 4); // Distribute across categories
    
    return {
      ...result,
      tracks: result.tracks.slice(0, perCategory * 2), // Give tracks more weight
      artists: result.artists.slice(0, perCategory),
      albums: result.albums.slice(0, perCategory),
      playlists: result.playlists.slice(0, perCategory),
    };
  }

  // Search suggestions and autocomplete (FRD REQ-SEARCH-003)
  async getSuggestions(query: string): Promise<SearchSuggestion[]> {
    if (query.length < 2) return [];

    const cacheKey = `suggestions:${query.toLowerCase()}`;
    
    // Check cache first
    if (this.suggestionCache.has(cacheKey)) {
      return this.suggestionCache.get(cacheKey)!;
    }

    try {
      const suggestions: SearchSuggestion[] = [];

      // Get suggestions from history
      const historySuggestions = await this.getHistorySuggestions(query);
      suggestions.push(...historySuggestions);

      // Get API suggestions
      const apiResponse = await musicService.getSearchSuggestions(query);
      if (apiResponse.success && apiResponse.data) {
        const apiSuggestions = apiResponse.data.map(text => ({
          text,
          type: 'query' as const,
          popularity: 50,
          source: 'api' as const,
        }));
        suggestions.push(...apiSuggestions);
      }

      // Get trending suggestions
      const trendingSuggestions = await this.getTrendingSuggestions(query);
      suggestions.push(...trendingSuggestions);

      // Deduplicate and sort by popularity
      const uniqueSuggestions = this.deduplicateSuggestions(suggestions);
      const sortedSuggestions = uniqueSuggestions
        .sort((a, b) => b.popularity - a.popularity)
        .slice(0, 10); // Limit to top 10

      // Cache for 2 minutes
      this.suggestionCache.set(cacheKey, sortedSuggestions);
      setTimeout(() => {
        this.suggestionCache.delete(cacheKey);
      }, 2 * 60 * 1000);

      return sortedSuggestions;
    } catch (error) {
      console.error('Suggestion generation failed:', error);
      return [];
    }
  }

  private async getHistorySuggestions(query: string): Promise<SearchSuggestion[]> {
    try {
      const historyEntries = await this.db.history
        .where('query')
        .startsWithIgnoreCase(query)
        .reverse()
        .limit(5)
        .toArray();

      return historyEntries.map(entry => ({
        text: entry.query,
        type: 'query' as const,
        popularity: Math.min(100, entry.resultCount * 2), // Higher result count = higher popularity
        source: 'history' as const,
      }));
    } catch (error) {
      console.error('Failed to get history suggestions:', error);
      return [];
    }
  }

  private async getTrendingSuggestions(query: string): Promise<SearchSuggestion[]> {
    // Mock trending suggestions - would integrate with trending API
    const trendingTerms = [
      'playlist', 'remix', 'live', 'acoustic', 'cover', 'instrumental',
      'best of', 'greatest hits', 'new music', 'trending now'
    ];

    return trendingTerms
      .filter(term => term.includes(query.toLowerCase()) || query.toLowerCase().includes(term))
      .map(term => ({
        text: `${query} ${term}`,
        type: 'query' as const,
        popularity: 30,
        source: 'trending' as const,
      }));
  }

  private deduplicateSuggestions(suggestions: SearchSuggestion[]): SearchSuggestion[] {
    const seen = new Set<string>();
    return suggestions.filter(suggestion => {
      const key = suggestion.text.toLowerCase();
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  // Search history management (FRD REQ-SEARCH-004)
  private async recordSearch(query: string, resultCount: number): Promise<void> {
    try {
      const entry: SearchHistoryEntry = {
        id: `search_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        query: query.trim(),
        timestamp: new Date(),
        resultCount,
        clickedResults: [],
      };

      await this.db.history.add(entry);

      // Cleanup old history if needed
      const historyCount = await this.db.history.count();
      if (historyCount > this.maxHistoryEntries) {
        await this.cleanupOldHistory();
      }
    } catch (error) {
      console.error('Failed to record search:', error);
    }
  }

  async recordSearchClick(query: string, resultId: string): Promise<void> {
    try {
      const recentEntry = await this.db.history
        .where('query')
        .equals(query)
        .reverse()
        .first();

      if (recentEntry) {
        recentEntry.clickedResults.push(resultId);
        await this.db.history.put(recentEntry);
      }
    } catch (error) {
      console.error('Failed to record search click:', error);
    }
  }

  async getSearchHistory(limit = 20): Promise<SearchHistoryEntry[]> {
    try {
      return await this.db.history
        .orderBy('timestamp')
        .reverse()
        .limit(limit)
        .toArray();
    } catch (error) {
      console.error('Failed to get search history:', error);
      return [];
    }
  }

  async clearSearchHistory(): Promise<void> {
    try {
      await this.db.history.clear();
      console.log('Search history cleared');
    } catch (error) {
      console.error('Failed to clear search history:', error);
    }
  }

  private async cleanupOldHistory(): Promise<void> {
    try {
      // Keep only the most recent entries
      const oldEntries = await this.db.history
        .orderBy('timestamp')
        .limit(this.maxHistoryEntries - 500) // Remove oldest entries
        .toArray();

      if (oldEntries.length > 0) {
        const idsToDelete = oldEntries.map(entry => entry.id);
        await this.db.history.bulkDelete(idsToDelete);
      }
    } catch (error) {
      console.error('History cleanup failed:', error);
    }
  }

  // Discovery features
  async getRecommendations(basedOn: 'listening_history' | 'liked_tracks' | 'current_track', contextId?: string): Promise<Track[]> {
    try {
      // Mock implementation - would use recommendation algorithm
      const mockRecommendations: Track[] = [];
      
      switch (basedOn) {
        case 'listening_history':
          // Analyze listening patterns and recommend similar tracks
          break;
        case 'liked_tracks':
          // Recommend based on liked tracks characteristics
          break;
        case 'current_track':
          // Recommend similar tracks to currently playing
          if (contextId) {
            // Use contextId as current track ID for recommendations
          }
          break;
      }

      return mockRecommendations;
    } catch (error) {
      console.error('Recommendation generation failed:', error);
      return [];
    }
  }

  async getTrendingMusic(genre?: string, timeframe: 'day' | 'week' | 'month' = 'week'): Promise<{
    tracks: Track[];
    artists: Artist[];
    playlists: Playlist[];
  }> {
    try {
      // Mock implementation - would integrate with trending API
      return {
        tracks: [],
        artists: [],
        playlists: [],
      };
    } catch (error) {
      console.error('Trending music fetch failed:', error);
      return { tracks: [], artists: [], playlists: [] };
    }
  }

  // Voice search preparation (FRD REQ-SEARCH-005: future enhancement)
  prepareVoiceSearch(): {
    isSupported: boolean;
    speechRecognition: any | null;
  } {
    const SpeechRecognitionConstructor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognitionConstructor) {
      return { isSupported: false, speechRecognition: null };
    }

    const recognition = new SpeechRecognitionConstructor();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    return { isSupported: true, speechRecognition: recognition };
  }

  // Smart search with context awareness
  async contextualSearch(query: string, context: {
    currentTrack?: Track;
    currentPlaylist?: Playlist;
    recentSearches?: string[];
    userPreferences?: any;
  }): Promise<SearchResult> {
    // Enhance query based on context
    let enhancedQuery = query;
    
    if (context.currentTrack) {
      // Boost results similar to current track
      enhancedQuery += ` genre:${context.currentTrack.genre || ''}`;
    }

    if (context.currentPlaylist) {
      // Consider playlist context for better recommendations
      enhancedQuery += ` playlist_context:${context.currentPlaylist.id}`;
    }

    // Apply smart filters based on user preferences
    const smartFilters: SearchFilters = {
      type: 'all',
      sortBy: 'relevance',
    };

    if (context.userPreferences?.preferredGenres) {
      smartFilters.genre = context.userPreferences.preferredGenres;
    }

    return await this.search(enhancedQuery, smartFilters);
  }

  // Search analytics
  async getSearchAnalytics(): Promise<{
    totalSearches: number;
    popularQueries: { query: string; count: number }[];
    averageResultCount: number;
    clickThroughRate: number;
  }> {
    try {
      const allHistory = await this.db.history.toArray();
      
      // Calculate popular queries
      const queryCount = new Map<string, number>();
      let totalResults = 0;
      let totalClicks = 0;

      allHistory.forEach(entry => {
        const count = queryCount.get(entry.query) || 0;
        queryCount.set(entry.query, count + 1);
        totalResults += entry.resultCount;
        totalClicks += entry.clickedResults.length;
      });

      const popularQueries = Array.from(queryCount.entries())
        .map(([query, count]) => ({ query, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      return {
        totalSearches: allHistory.length,
        popularQueries,
        averageResultCount: allHistory.length > 0 ? totalResults / allHistory.length : 0,
        clickThroughRate: totalResults > 0 ? (totalClicks / totalResults) * 100 : 0,
      };
    } catch (error) {
      console.error('Search analytics failed:', error);
      return {
        totalSearches: 0,
        popularQueries: [],
        averageResultCount: 0,
        clickThroughRate: 0,
      };
    }
  }

  // Utility methods
  private generateSearchKey(query: string, filters: SearchFilters): string {
    return `${query.toLowerCase()}:${JSON.stringify(filters)}`;
  }

  private getCachedSearch(key: string): SearchResult | null {
    const cached = this.searchCache.get(key);
    if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) { // 5 minute TTL
      return cached.result;
    }
    
    if (cached) {
      this.searchCache.delete(key);
    }
    
    return null;
  }

  private cacheSearch(key: string, result: SearchResult): void {
    this.searchCache.set(key, {
      result,
      timestamp: Date.now(),
    });

    // Cleanup old cache entries
    if (this.searchCache.size > 100) {
      const oldestKeys = Array.from(this.searchCache.keys()).slice(0, 20);
      oldestKeys.forEach(key => this.searchCache.delete(key));
    }
  }

  // Cancel all active searches
  cancelAllSearches(): void {
    this.activeSearches.forEach(controller => controller.abort());
    this.activeSearches.clear();
  }

  // Cleanup and disposal
  dispose(): void {
    this.cancelAllSearches();
    this.searchCache.clear();
    this.suggestionCache.clear();
  }
}

// Singleton instance
export const searchEngine = new SearchEngine();