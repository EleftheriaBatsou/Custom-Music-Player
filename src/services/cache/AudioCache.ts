// Smart Caching System - FRD Section 2.1.2
import Dexie from 'dexie';
import type { Table } from 'dexie';
import type { Track, CacheEntry, AudioQuality } from '../../types';

interface CacheStats {
  totalSize: number;
  entryCount: number;
  hitRate: number;
  lastCleanup: Date;
  storageQuota: number;
  availableSpace: number;
}

interface LRUNode {
  trackId: string;
  lastAccessed: Date;
  accessCount: number;
  size: number;
}

class AudioCacheDB extends Dexie {
  tracks!: Table<CacheEntry>;
  metadata!: Table<{ key: string; value: any }>;

  constructor() {
    super('YTMusicClientCache');
    
    this.version(1).stores({
      tracks: 'track.id, track.title, track.artist, cachedAt, lastAccessed, size',
      metadata: 'key',
    });
  }
}

export class AudioCache {
  private db: AudioCacheDB;
  private maxCacheSize: number; // bytes (FRD REQ-CACHE-001: ~2GB for 50 songs)
  private maxSongs: number;
  private lruMap: Map<string, LRUNode>;
  private hitCount: number = 0;
  private missCount: number = 0;

  constructor(maxSongs = 50, maxSizeMB = 2048) {
    this.db = new AudioCacheDB();
    this.maxCacheSize = maxSizeMB * 1024 * 1024; // Convert MB to bytes
    this.maxSongs = maxSongs;
    this.lruMap = new Map();
    
    this.initializeCache();
  }

  private async initializeCache(): Promise<void> {
    try {
      await this.db.open();
      await this.loadLRUState();
      await this.performHealthCheck();
    } catch (error) {
      console.error('Cache initialization failed:', error);
    }
  }

  private async loadLRUState(): Promise<void> {
    try {
      const entries = await this.db.tracks.orderBy('lastAccessed').toArray();
      this.lruMap.clear();
      
      entries.forEach(entry => {
        this.lruMap.set(entry.track.id, {
          trackId: entry.track.id,
          lastAccessed: entry.lastAccessed,
          accessCount: 1,
          size: entry.size,
        });
      });
    } catch (error) {
      console.error('Failed to load LRU state:', error);
    }
  }

  // Cache track audio data (FRD REQ-CACHE-001)
  async cacheTrack(track: Track, audioBlob: Blob, quality: AudioQuality): Promise<boolean> {
    try {
      const now = new Date();
      const cacheEntry: CacheEntry = {
        track,
        audioBlob,
        cachedAt: now,
        lastAccessed: now,
        size: audioBlob.size,
      };

      // Check if we need to evict tracks first
      await this.ensureCapacity(audioBlob.size);

      // Store in IndexedDB
      await this.db.tracks.put(cacheEntry);

      // Update LRU tracking
      this.lruMap.set(track.id, {
        trackId: track.id,
        lastAccessed: now,
        accessCount: 1,
        size: audioBlob.size,
      });

      console.log(`Cached track: ${track.title} (${this.formatBytes(audioBlob.size)})`);
      return true;

    } catch (error) {
      console.error('Failed to cache track:', error);
      return false;
    }
  }

  // Retrieve cached track (FRD REQ-CACHE-003: Offline playback)
  async getCachedTrack(trackId: string): Promise<CacheEntry | null> {
    try {
      const entry = await this.db.tracks.get(trackId);
      
      if (entry) {
        // Update LRU on access
        await this.updateLastAccessed(trackId);
        this.hitCount++;
        return entry;
      }
      
      this.missCount++;
      return null;
    } catch (error) {
      console.error('Failed to retrieve cached track:', error);
      this.missCount++;
      return null;
    }
  }

  private async updateLastAccessed(trackId: string): Promise<void> {
    const now = new Date();
    
    // Update database
    await this.db.tracks.update(trackId, { lastAccessed: now });
    
    // Update LRU map
    const node = this.lruMap.get(trackId);
    if (node) {
      node.lastAccessed = now;
      node.accessCount++;
      this.lruMap.set(trackId, node);
    }
  }

  // Check if track is cached
  async isTrackCached(trackId: string): Promise<boolean> {
    try {
      const count = await this.db.tracks.where('track.id').equals(trackId).count();
      return count > 0;
    } catch {
      return false;
    }
  }

  // LRU Cache eviction (FRD REQ-CACHE-002)
  private async ensureCapacity(newEntrySize: number): Promise<void> {
    const currentStats = await this.getCacheStats();
    
    // Check if we need to evict by size or count
    while (
      currentStats.totalSize + newEntrySize > this.maxCacheSize ||
      currentStats.entryCount >= this.maxSongs
    ) {
      const evicted = await this.evictLeastRecentlyUsed();
      if (!evicted) break; // Safety check
      
      // Recalculate stats
      Object.assign(currentStats, await this.getCacheStats());
    }
  }

  private async evictLeastRecentlyUsed(): Promise<boolean> {
    try {
      // Find least recently used track from LRU map
      let oldestTrackId: string | null = null;
      let oldestTime = Date.now();

      for (const [trackId, node] of this.lruMap.entries()) {
        if (node.lastAccessed.getTime() < oldestTime) {
          oldestTime = node.lastAccessed.getTime();
          oldestTrackId = trackId;
        }
      }

      if (oldestTrackId) {
        // Remove from database
        await this.db.tracks.delete(oldestTrackId);
        
        // Remove from LRU map
        this.lruMap.delete(oldestTrackId);
        
        console.log(`Evicted track from cache: ${oldestTrackId}`);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Cache eviction failed:', error);
      return false;
    }
  }

  // Cache health monitoring (FRD REQ-CACHE-004)
  async performHealthCheck(): Promise<boolean> {
    try {
      // Check database health
      const count = await this.db.tracks.count();
      const stats = await this.getCacheStats();
      
      // Verify data integrity
      if (count !== this.lruMap.size) {
        console.warn('Cache inconsistency detected, rebuilding LRU map');
        await this.loadLRUState();
      }

      // Check storage quota
      if (navigator.storage && navigator.storage.estimate) {
        const estimate = await navigator.storage.estimate();
        const usagePercent = estimate.usage && estimate.quota 
          ? (estimate.usage / estimate.quota) * 100 
          : 0;
        
        if (usagePercent > 90) {
          console.warn('Storage quota nearly exceeded, performing cleanup');
          await this.performCleanup();
        }
      }

      // Auto-cleanup if needed
      if (stats.entryCount > this.maxSongs * 1.1) { // 10% buffer
        await this.performCleanup();
      }

      return true;
    } catch (error) {
      console.error('Cache health check failed:', error);
      return false;
    }
  }

  // Automatic cleanup (FRD REQ-CACHE-004)
  async performCleanup(): Promise<void> {
    try {
      const stats = await this.getCacheStats();
      
      // If over limits, evict tracks until within limits
      while (stats.entryCount > this.maxSongs || stats.totalSize > this.maxCacheSize) {
        const evicted = await this.evictLeastRecentlyUsed();
        if (!evicted) break;
        
        // Update stats
        Object.assign(stats, await this.getCacheStats());
      }

      // Clean up orphaned entries
      await this.cleanupOrphanedEntries();
      
      // Update metadata
      await this.db.metadata.put({ key: 'lastCleanup', value: new Date() });
      
      console.log('Cache cleanup completed');
    } catch (error) {
      console.error('Cache cleanup failed:', error);
    }
  }

  private async cleanupOrphanedEntries(): Promise<void> {
    try {
      // Find entries in DB that aren't in LRU map
      const allEntries = await this.db.tracks.toArray();
      const orphaned = allEntries.filter(entry => !this.lruMap.has(entry.track.id));
      
      if (orphaned.length > 0) {
        const orphanedIds = orphaned.map(entry => entry.track.id);
        await this.db.tracks.bulkDelete(orphanedIds);
        console.log(`Cleaned up ${orphaned.length} orphaned cache entries`);
      }
    } catch (error) {
      console.error('Orphaned entry cleanup failed:', error);
    }
  }

  // User-configurable cache limits (FRD REQ-CACHE-005)
  async setCacheSize(maxSongs: number, maxSizeMB: number): Promise<void> {
    this.maxSongs = maxSongs;
    this.maxCacheSize = maxSizeMB * 1024 * 1024;
    
    // Store preferences
    await this.db.metadata.put({ key: 'maxSongs', value: maxSongs });
    await this.db.metadata.put({ key: 'maxSizeMB', value: maxSizeMB });
    
    // Cleanup if new limits are smaller
    await this.performCleanup();
  }

  async getCacheSize(): Promise<{ maxSongs: number; maxSizeMB: number }> {
    try {
      const maxSongs = await this.db.metadata.get('maxSongs');
      const maxSizeMB = await this.db.metadata.get('maxSizeMB');
      
      return {
        maxSongs: maxSongs?.value || this.maxSongs,
        maxSizeMB: maxSizeMB?.value || (this.maxCacheSize / 1024 / 1024),
      };
    } catch {
      return {
        maxSongs: this.maxSongs,
        maxSizeMB: this.maxCacheSize / 1024 / 1024,
      };
    }
  }

  // Cache statistics and monitoring
  async getCacheStats(): Promise<CacheStats> {
    try {
      const entries = await this.db.tracks.toArray();
      const totalSize = entries.reduce((sum, entry) => sum + entry.size, 0);
      
      let storageQuota = 0;
      let availableSpace = 0;
      
      if (navigator.storage && navigator.storage.estimate) {
        const estimate = await navigator.storage.estimate();
        storageQuota = estimate.quota || 0;
        availableSpace = (estimate.quota || 0) - (estimate.usage || 0);
      }

      const lastCleanup = await this.db.metadata.get('lastCleanup');
      
      return {
        totalSize,
        entryCount: entries.length,
        hitRate: this.hitCount + this.missCount > 0 
          ? (this.hitCount / (this.hitCount + this.missCount)) * 100 
          : 0,
        lastCleanup: lastCleanup?.value || new Date(),
        storageQuota,
        availableSpace,
      };
    } catch (error) {
      console.error('Failed to get cache stats:', error);
      return {
        totalSize: 0,
        entryCount: 0,
        hitRate: 0,
        lastCleanup: new Date(),
        storageQuota: 0,
        availableSpace: 0,
      };
    }
  }

  // Get all cached tracks for offline mode
  async getCachedTracks(): Promise<Track[]> {
    try {
      const entries = await this.db.tracks.orderBy('lastAccessed').reverse().toArray();
      return entries.map(entry => entry.track);
    } catch (error) {
      console.error('Failed to get cached tracks:', error);
      return [];
    }
  }

  // Bulk operations
  async preloadTracks(tracks: Track[], quality: AudioQuality): Promise<void> {
    const promises = tracks.map(async track => {
      try {
        if (!(await this.isTrackCached(track.id))) {
          // Mock audio blob creation - in real implementation would download
          const mockBlob = new Blob(['mock-audio-data'], { type: `audio/${quality.format}` });
          await this.cacheTrack(track, mockBlob, quality);
        }
      } catch (error) {
        console.warn(`Failed to preload track ${track.id}:`, error);
      }
    });

    await Promise.allSettled(promises);
  }

  async removeCachedTrack(trackId: string): Promise<boolean> {
    try {
      await this.db.tracks.delete(trackId);
      this.lruMap.delete(trackId);
      return true;
    } catch (error) {
      console.error('Failed to remove cached track:', error);
      return false;
    }
  }

  async clearCache(): Promise<void> {
    try {
      await this.db.tracks.clear();
      this.lruMap.clear();
      this.hitCount = 0;
      this.missCount = 0;
      console.log('Cache cleared successfully');
    } catch (error) {
      console.error('Failed to clear cache:', error);
    }
  }

  // Offline support utilities
  async getOfflinePlayableCount(): Promise<number> {
    return await this.db.tracks.count();
  }

  async isOfflineModeViable(): Promise<boolean> {
    const count = await this.getOfflinePlayableCount();
    return count > 0;
  }

  // Storage management
  async getStorageInfo(): Promise<{
    used: number;
    available: number;
    percentage: number;
  }> {
    try {
      if (navigator.storage && navigator.storage.estimate) {
        const estimate = await navigator.storage.estimate();
        const used = estimate.usage || 0;
        const total = estimate.quota || 0;
        
        return {
          used,
          available: total - used,
          percentage: total > 0 ? (used / total) * 100 : 0,
        };
      }
    } catch (error) {
      console.error('Failed to get storage info:', error);
    }
    
    return { used: 0, available: 0, percentage: 0 };
  }

  // Utility functions
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Cache health monitoring
  async scheduledHealthCheck(): Promise<void> {
    const interval = setInterval(async () => {
      try {
        await this.performHealthCheck();
      } catch (error) {
        console.error('Scheduled health check failed:', error);
      }
    }, 5 * 60 * 1000); // Every 5 minutes

    // Store interval reference for cleanup
    await this.db.metadata.put({ key: 'healthCheckInterval', value: interval });
  }

  async stopHealthCheck(): Promise<void> {
    try {
      const intervalData = await this.db.metadata.get('healthCheckInterval');
      if (intervalData?.value) {
        clearInterval(intervalData.value);
        await this.db.metadata.delete('healthCheckInterval');
      }
    } catch (error) {
      console.error('Failed to stop health check:', error);
    }
  }

  // Export cache data for backup
  async exportCacheData(): Promise<{
    tracks: CacheEntry[];
    metadata: any;
    stats: CacheStats;
  }> {
    try {
      const tracks = await this.db.tracks.toArray();
      const metadata = await this.db.metadata.toArray();
      const stats = await this.getCacheStats();
      
      return { tracks, metadata, stats };
    } catch (error) {
      console.error('Cache export failed:', error);
      throw error;
    }
  }

  // Import cache data from backup
  async importCacheData(data: { tracks: CacheEntry[]; metadata: any[] }): Promise<boolean> {
    try {
      await this.clearCache();
      
      await this.db.tracks.bulkAdd(data.tracks);
      await this.db.metadata.bulkAdd(data.metadata);
      
      await this.loadLRUState();
      
      console.log(`Imported ${data.tracks.length} tracks from backup`);
      return true;
    } catch (error) {
      console.error('Cache import failed:', error);
      return false;
    }
  }
}

// Cache Manager for coordinating cache operations
export class CacheManager {
  private audioCache: AudioCache;
  private isOnline: boolean = navigator.onLine;

  constructor() {
    this.audioCache = new AudioCache();
    this.setupOnlineStatusMonitoring();
  }

  private setupOnlineStatusMonitoring(): void {
    window.addEventListener('online', () => {
      this.isOnline = true;
      console.log('Connection restored - cache sync available');
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      console.log('Connection lost - entering offline mode');
    });
  }

  getAudioCache(): AudioCache {
    return this.audioCache;
  }

  isOnlineMode(): boolean {
    return this.isOnline;
  }

  async getOfflineCapabilities(): Promise<{
    canPlayOffline: boolean;
    cachedTrackCount: number;
    estimatedPlaytime: number;
  }> {
    const cachedTracks = await this.audioCache.getCachedTracks();
    const totalDuration = cachedTracks.reduce((sum, track) => sum + track.duration, 0);
    
    return {
      canPlayOffline: cachedTracks.length > 0,
      cachedTrackCount: cachedTracks.length,
      estimatedPlaytime: totalDuration,
    };
  }
}

// Singleton instance
export const cacheManager = new CacheManager();