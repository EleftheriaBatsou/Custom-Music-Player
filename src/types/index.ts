// Core data models from FRD Section 4.3

export interface Track {
  id: string;
  title: string;
  artist: string;
  artistId?: string;
  album: string;
  albumId?: string;
  duration: number;
  artwork: string;
  audioUrl: string;
  quality: 'standard' | 'high' | 'lossless';
  genre?: string;
  year?: number;
  isExplicit?: boolean;
  isLiked?: boolean;
  trackNumber?: number;
  bitrate?: number;
  fileSize?: number;
  language?: string;
  copyright?: string;
  publishedYear?: number;
  dateAdded?: Date;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  tracks: Track[];
  createdAt: Date;
  updatedAt: Date;
  isPublic: boolean;
  artwork?: string;
  owner?: string;
  trackCount?: number;
  duration?: number;
}

export interface Artist {
  id: string;
  name: string;
  image?: string;
  imageUrl?: string;
  biography?: string;
  bio?: string;
  genres?: string[];
  followerCount?: number;
  followers?: number;
  monthlyListeners?: number;
  bannerImage?: string;
  externalUrls?: Record<string, string>;
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  artistId?: string;
  artwork: string;
  tracks?: Track[];
  releaseDate?: Date;
  year: number;
  genre?: string;
  duration: number;
  trackCount: number;
  description?: string;
  externalUrls?: Record<string, string>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  preferences: UserPreferences;
  subscription: SubscriptionType;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  audioQuality: 'standard' | 'high' | 'lossless';
  volume: number;
  crossfadeDuration: number;
  enableEQ: boolean;
  eqSettings: EqualizerSettings;
  enableNormalization: boolean;
  cacheSize: number;
}

export interface EqualizerSettings {
  enabled: boolean;
  preset: string;
  bands: number[];
}

export type SubscriptionType = 'free' | 'premium' | 'family';

export interface QueueItem {
  track: Track;
  id: string;
  addedAt: Date;
  source: 'playlist' | 'album' | 'search' | 'radio' | 'player' | 'library' | 'suggestion';
}

export interface PlayerState {
  currentTrack: Track | null;
  isPlaying: boolean;
  volume: number;
  isMuted: boolean;
  duration: number;
  currentTime: number;
  queue: QueueItem[];
  queueIndex: number;
  shuffle: boolean;
  repeat: 'none' | 'one' | 'all';
  crossfadeEnabled: boolean;
  playbackSpeed: number;
}

export interface SearchResult {
  tracks: Track[];
  artists: Artist[];
  albums: Album[];
  playlists: Playlist[];
  query: string;
  total: number;
}

export interface CacheEntry {
  track: Track;
  audioBlob: Blob;
  cachedAt: Date;
  lastAccessed: Date;
  size: number;
}

export interface APIResponse<T> {
  data: T;
  success: boolean;
  error?: string;
  timestamp: Date;
}

// Audio engine types
export interface AudioContext {
  context: AudioContext;
  gainNode: GainNode;
  analyserNode: AnalyserNode;
  compressorNode: DynamicsCompressorNode;
  eqNodes: BiquadFilterNode[];
}

export interface AudioQuality {
  bitrate: number;
  sampleRate: number;
  format: string;
}

// External integration types
export interface LastFmScrobble {
  track: string;
  artist: string;
  album?: string;
  timestamp: number;
  duration?: number;
}

export interface DiscordPresence {
  details: string;
  state: string;
  startTimestamp?: number;
  endTimestamp?: number;
  largeImageKey?: string;
  largeImageText?: string;
  smallImageKey?: string;
  smallImageText?: string;
}

// Additional types needed for components
export interface LyricLine {
  time: number; // Time in seconds
  text: string;
  id: string;
}

export type QualityLevel = 'standard' | 'high' | 'lossless';

export type VisualizationMode = 'bars' | 'wave' | 'circle';

// Mixtapes feature types
export type MixtapeTheme = 'Discover New' | 'Morning Focus' | 'Energy Boost' | 'Deep Cuts';

export interface Mixtape {
  id: string;
  name: string;
  theme: MixtapeTheme;
  description?: string;
  tracks: Track[];
  lastGenerated: Date;
  participants?: string[]; // usernames participating in collaborative mixes
  stats?: {
    trackCount: number;
    knownRatio?: number; // 0..1
    noveltyRatio?: number; // 0..1
  };
}