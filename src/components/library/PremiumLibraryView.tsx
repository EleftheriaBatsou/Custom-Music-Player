import React, { useState, useMemo } from 'react';
import {
  Box,
  Tabs,
  Tab,
  Fab,
  useTheme,
  alpha,
  Slide,
} from '@mui/material';
import {
  Home as HomeIcon,
  Explore as ExploreIcon,
  TrendingUp as TrendingIcon,
  Favorite as LikeIcon,
  LibraryMusic as LibraryIcon,
  Palette as ArtIcon,
  BarChart as StatsIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { AnimatePresence, motion } from 'framer-motion';
import type { Track, Playlist, Artist, Album, User } from '../../types';

// Import all premium components
import { ForYouSection } from './ForYouSection';
import { GenreExplorer3D } from './GenreExplorer3D';
import { TrendingCharts } from './TrendingCharts';
import { PremiumTrackGrid } from './PremiumTrackGrid';
import { MasonryGrid } from './MasonryGrid';
import { MusicStatsComponents } from './MusicStatsComponents';
import { AnimatedFilters, FilterConfig } from './AnimatedFilters';
import { GlassmorphismContextMenu, useContextMenu } from './GlassmorphismContextMenu';
import { PremiumSearchInterface } from '../search/PremiumSearchInterface';

interface PremiumLibraryViewProps {
  user: User;
  likedTracks?: Track[];
  playlists?: Playlist[];
  recentlyPlayed?: Track[];
  followedArtists?: Artist[];
  isLoading?: boolean;
  onPlayTrack?: (track: Track) => void;
  onPauseTrack?: () => void;
  onToggleLike?: (track: Track) => void;
  onCreatePlaylist?: () => void;
  onPlayPlaylist?: (playlist: Playlist) => void;
  onPlayArtist?: (artist: Artist) => void;
  currentPlayingId?: string;
  isPlaying?: boolean;
}

type LibraryTab = 'home' | 'explore' | 'trending' | 'library' | 'stats';

export const PremiumLibraryView: React.FC<PremiumLibraryViewProps> = ({
  user,
  likedTracks = [],
  playlists = [],
  recentlyPlayed = [],
  followedArtists = [],
  isLoading = false,
  onPlayTrack = () => {},
  onPauseTrack = () => {},
  onToggleLike = () => {},
  onCreatePlaylist = () => {},
  onPlayPlaylist = () => {},
  onPlayArtist = () => {},
  currentPlayingId,
  isPlaying = false,
}) => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState<LibraryTab>('home');
  const [filters, setFilters] = useState<FilterConfig>({
    search: '',
    genres: [],
    years: [1960, new Date().getFullYear()],
    duration: [0, 600],
    quality: [],
    sortBy: 'dateAdded',
    sortOrder: 'desc',
    showLikedOnly: false,
    showExplicitOnly: false,
  });

  const { contextMenu, handleContextMenu, handleClose } = useContextMenu();

  // Generate sample listening stats
  const sampleStats = useMemo(() => ({
    totalMinutes: 2847,
    totalTracks: 1234,
    totalArtists: 89,
    totalGenres: 12,
    averageSessionLength: 45,
    topGenres: [
      { genre: 'Pop', count: 456, percentage: 37 },
      { genre: 'Rock', count: 234, percentage: 19 },
      { genre: 'Electronic', count: 187, percentage: 15 },
      { genre: 'Hip Hop', count: 123, percentage: 10 },
      { genre: 'Indie', count: 98, percentage: 8 },
      { genre: 'Jazz', count: 67, percentage: 5 },
    ],
    topArtists: followedArtists.slice(0, 10).map((artist, index) => ({
      artist,
      playCount: 150 - (index * 15),
      minutes: 450 - (index * 45),
    })),
    listeningByHour: Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      count: Math.floor(Math.random() * 50) + 10,
    })),
    listeningByDay: [
      { day: 'Mon', count: 45 },
      { day: 'Tue', count: 67 },
      { day: 'Wed', count: 54 },
      { day: 'Thu', count: 78 },
      { day: 'Fri', count: 89 },
      { day: 'Sat', count: 123 },
      { day: 'Sun', count: 98 },
    ],
    monthlyTrends: [
      { month: 'Jan', minutes: 2100 },
      { month: 'Feb', minutes: 2400 },
      { month: 'Mar', minutes: 2200 },
      { month: 'Apr', minutes: 2800 },
      { month: 'May', minutes: 3200 },
      { month: 'Jun', minutes: 2900 },
    ],
  }), [followedArtists]);

  // Transform data for masonry grid
  const masonryItems = useMemo(() => {
    const items = [];
    
    // Add tracks
    likedTracks.slice(0, 20).forEach((track, index) => {
      items.push({
        id: track.id,
        type: 'track' as const,
        title: track.title,
        subtitle: track.artist,
        image: track.artwork,
        description: `${track.album} • ${Math.floor(track.duration / 60)}:${(track.duration % 60).toString().padStart(2, '0')}`,
        tags: [track.genre, track.year?.toString()].filter(Boolean),
        data: track,
        size: Math.random() > 0.7 ? 'large' : Math.random() > 0.4 ? 'medium' : 'small',
        featured: index < 3,
      });
    });

    // Add playlists
    playlists.slice(0, 10).forEach((playlist) => {
      items.push({
        id: playlist.id,
        type: 'playlist' as const,
        title: playlist.name,
        subtitle: `${playlist.trackCount || 0} tracks`,
        image: playlist.artwork || '/api/placeholder/300/300',
        description: playlist.description,
        tags: ['playlist'],
        data: playlist,
        size: 'medium' as const,
      });
    });

    return items;
  }, [likedTracks, playlists]);

  const handleSearch = (query: string, searchFilters?: any) => {
    console.log('Search:', query, searchFilters);
    // Implement search logic
  };

  const handleVoiceSearch = (transcript: string) => {
    console.log('Voice search:', transcript);
    // Implement voice search logic
  };

  const handleImageSearch = (image: File) => {
    console.log('Image search:', image);
    // Implement image search logic
  };

  const handleContextMenuAction = (actionId: string, item?: any) => {
    console.log('Context menu action:', actionId, item);
    // Implement context menu actions
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <ForYouSection
            userId={user.id}
            listeningHistory={recentlyPlayed}
            likedTracks={likedTracks}
            followedArtists={followedArtists}
            onPlayItem={onPlayTrack}
            onLikeItem={onToggleLike}
          />
        );

      case 'explore':
        return (
          <Box>
            <GenreExplorer3D
              genres={[]}
              onGenreSelect={(genre) => console.log('Selected genre:', genre)}
              onPlayGenre={(genre) => console.log('Play genre:', genre)}
            />
          </Box>
        );

      case 'trending':
        return (
          <TrendingCharts
            currentPlayingId={currentPlayingId}
            isPlaying={isPlaying}
            onPlayItem={(item) => onPlayTrack(item.data as Track)}
            onPauseItem={onPauseTrack}
            onItemClick={(item) => console.log('Trending item clicked:', item)}
          />
        );

      case 'library':
        return (
          <Box>
            <Box sx={{ mb: 4 }}>
              <AnimatedFilters
                filters={filters}
                onFiltersChange={setFilters}
                isLoading={isLoading}
              />
            </Box>
            
            <MasonryGrid
              items={masonryItems}
              isLoading={isLoading}
              onItemClick={(item) => console.log('Item clicked:', item)}
              onPlayItem={(item) => {
                if (item.type === 'track') {
                  onPlayTrack(item.data as Track);
                } else if (item.type === 'playlist') {
                  onPlayPlaylist(item.data as Playlist);
                }
              }}
              onLikeItem={(item) => {
                if (item.type === 'track') {
                  onToggleLike(item.data as Track);
                }
              }}
              currentPlayingId={currentPlayingId}
              isPlaying={isPlaying}
            />
          </Box>
        );

      case 'stats':
        return (
          <MusicStatsComponents stats={sampleStats} />
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ 
      height: '100vh',
      background: `linear-gradient(135deg, 
        ${alpha(theme.palette.background.default, 0.95)}, 
        ${alpha(theme.palette.background.paper, 0.8)}
      )`,
      backdropFilter: 'blur(20px)',
    }}>
      {/* Premium Search Bar */}
      <Box sx={{ p: 3, pb: 0 }}>
        <PremiumSearchInterface
          onSearch={handleSearch}
          onVoiceSearch={handleVoiceSearch}
          onImageSearch={handleImageSearch}
          autoFocus={false}
        />
      </Box>

      {/* Navigation Tabs */}
      <Box sx={{ 
        borderBottom: 1, 
        borderColor: alpha(theme.palette.divider, 0.1),
        mx: 3,
        mt: 2,
      }}>
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => setActiveTab(newValue)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            '& .MuiTabs-indicator': {
              height: 3,
              borderRadius: 1.5,
              background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            },
            '& .MuiTab-root': {
              minHeight: 64,
              fontWeight: 'medium',
              textTransform: 'none',
              fontSize: '1rem',
            },
          }}
        >
          <Tab
            icon={<HomeIcon />}
            label="For You"
            value="home"
            iconPosition="start"
          />
          <Tab
            icon={<ExploreIcon />}
            label="Explore"
            value="explore"
            iconPosition="start"
          />
          <Tab
            icon={<TrendingIcon />}
            label="Trending"
            value="trending"
            iconPosition="start"
          />
          <Tab
            icon={<LibraryIcon />}
            label="Your Library"
            value="library"
            iconPosition="start"
          />
          <Tab
            icon={<StatsIcon />}
            label="Statistics"
            value="stats"
            iconPosition="start"
          />
        </Tabs>
      </Box>

      {/* Tab Content */}
      <Box sx={{ 
        flex: 1, 
        overflow: 'hidden',
        height: 'calc(100vh - 180px)',
      }}>
        <Box sx={{ height: '100%', overflow: 'auto' }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              style={{ height: '100%' }}
            >
              {renderTabContent()}
            </motion.div>
          </AnimatePresence>
        </Box>
      </Box>

      {/* Floating Action Button */}
      <Slide direction="up" in={activeTab === 'library'} mountOnEnter unmountOnExit>
        <Fab
          color="primary"
          onClick={onCreatePlaylist}
          sx={{
            position: 'fixed',
            bottom: 32,
            right: 32,
            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            boxShadow: `0 12px 24px ${alpha(theme.palette.primary.main, 0.3)}`,
            '&:hover': {
              background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.secondary.dark})`,
              transform: 'scale(1.1)',
            },
            transition: 'all 0.3s ease',
          }}
        >
          <AddIcon />
        </Fab>
      </Slide>

      {/* Context Menu */}
      <GlassmorphismContextMenu
        open={Boolean(contextMenu)}
        anchorPosition={
          contextMenu ? { top: contextMenu.mouseY, left: contextMenu.mouseX } : undefined
        }
        onClose={handleClose}
        item={contextMenu?.item}
        itemType={contextMenu?.itemType}
        onAction={handleContextMenuAction}
      />
    </Box>
  );
};