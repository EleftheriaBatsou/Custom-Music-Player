import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Chip,
  IconButton,
  useTheme,
  alpha,
  LinearProgress,
  Tabs,
  Tab,
  Stack,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  TrendingFlat as TrendingFlatIcon,
  Whatshot as HotIcon,
  Star as StarIcon,
  Schedule as RecentIcon,
  Public as GlobalIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import type { Track, Artist, Album } from '../../types';

interface TrendingItem {
  id: string;
  type: 'track' | 'artist' | 'album';
  rank: number;
  previousRank?: number;
  title: string;
  artist: string;
  image: string;
  playCount: number;
  trend: 'up' | 'down' | 'same' | 'new';
  trendAmount?: number;
  popularity: number; // 0-100
  isPlaying?: boolean;
  data: Track | Artist | Album;
}

interface TrendingChartsProps {
  trendingTracks?: TrendingItem[];
  trendingArtists?: TrendingItem[];
  trendingAlbums?: TrendingItem[];
  currentPlayingId?: string;
  isPlaying?: boolean;
  onPlayItem?: (item: TrendingItem) => void;
  onPauseItem?: () => void;
  onItemClick?: (item: TrendingItem) => void;
  refreshInterval?: number;
}

type ChartTab = 'tracks' | 'artists' | 'albums';

const getTrendIcon = (trend: string, trendAmount?: number) => {
  const color = {
    up: '#4CAF50',
    down: '#F44336',
    same: '#FFC107',
    new: '#2196F3',
  };

  const icons = {
    up: TrendingUpIcon,
    down: TrendingDownIcon,
    same: TrendingFlatIcon,
    new: StarIcon,
  };

  const Icon = icons[trend as keyof typeof icons] || TrendingFlatIcon;
  return <Icon sx={{ color: color[trend as keyof typeof color] || '#FFC107' }} />;
};

const RankBadge: React.FC<{ 
  rank: number; 
  previousRank?: number; 
  trend: string;
  animate?: boolean;
}> = ({ rank, previousRank, trend, animate = true }) => {
  const theme = useTheme();
  
  const getBadgeColor = (position: number) => {
    if (position === 1) return theme.palette.warning.main; // Gold
    if (position === 2) return '#C0C0C0'; // Silver
    if (position === 3) return '#CD7F32'; // Bronze
    return theme.palette.primary.main;
  };

  return (
    <motion.div
      initial={animate ? { scale: 0.8, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ 
        type: "spring", 
        stiffness: 300, 
        damping: 25,
        delay: rank * 0.05 
      }}
    >
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 48,
          height: 48,
          borderRadius: '50%',
          background: `linear-gradient(135deg, ${getBadgeColor(rank)}, ${alpha(getBadgeColor(rank), 0.7)})`,
          color: rank <= 3 ? '#000' : '#fff',
          fontWeight: 'bold',
          fontSize: '1.1rem',
          boxShadow: `0 4px 12px ${alpha(getBadgeColor(rank), 0.3)}`,
          '&::before': rank <= 3 ? {
            content: '""',
            position: 'absolute',
            top: -2,
            left: -2,
            right: -2,
            bottom: -2,
            borderRadius: '50%',
            background: `linear-gradient(45deg, ${alpha(getBadgeColor(rank), 0.3)}, transparent)`,
            zIndex: -1,
          } : {},
        }}
      >
        {rank}
        
        {/* Trend indicator */}
        {previousRank && trend !== 'new' && (
          <Box
            sx={{
              position: 'absolute',
              top: -8,
              right: -8,
              width: 20,
              height: 20,
              borderRadius: '50%',
              bgcolor: theme.palette.background.paper,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 2px 8px ${alpha(theme.palette.common.black, 0.2)}`,
            }}
          >
            {getTrendIcon(trend)}
          </Box>
        )}
        
        {trend === 'new' && (
          <Chip
            label="NEW"
            size="small"
            sx={{
              position: 'absolute',
              top: -12,
              right: -20,
              height: 20,
              fontSize: '0.6rem',
              fontWeight: 'bold',
              bgcolor: theme.palette.info.main,
              color: theme.palette.info.contrastText,
            }}
          />
        )}
      </Box>
    </motion.div>
  );
};

const TrendingItemRow: React.FC<{
  item: TrendingItem;
  index: number;
  onPlay: () => void;
  onPause: () => void;
  onClick: () => void;
  isPlaying: boolean;
}> = ({ item, index, onPlay, onPause, onClick, isPlaying }) => {
  const theme = useTheme();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      layout
    >
      <Card
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        sx={{
          mb: 1,
          cursor: 'pointer',
          background: `linear-gradient(135deg, 
            ${alpha(theme.palette.background.paper, 0.8)}, 
            ${alpha(theme.palette.background.paper, 0.95)}
          )`,
          backdropFilter: 'blur(10px)',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          borderRadius: 3,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isHovered ? 'translateX(8px)' : 'translateX(0)',
          boxShadow: isHovered
            ? `0 12px 24px ${alpha(theme.palette.common.black, 0.1)}`
            : `0 4px 12px ${alpha(theme.palette.common.black, 0.05)}`,
          '&:hover': {
            border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
          },
        }}
      >
        <CardContent sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, '&:last-child': { pb: 2 } }}>
          {/* Rank Badge */}
          <RankBadge
            rank={item.rank}
            previousRank={item.previousRank}
            trend={item.trend}
            animate={false}
          />

          {/* Album/Artist Image */}
          <Avatar
            src={item.image}
            alt={item.title}
            sx={{
              width: 56,
              height: 56,
              borderRadius: 2,
              boxShadow: `0 4px 8px ${alpha(theme.palette.common.black, 0.2)}`,
            }}
          >
            {item.title.charAt(0)}
          </Avatar>

          {/* Content */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 'bold',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                mb: 0.5,
              }}
            >
              {item.title}
            </Typography>
            
            <Typography
              variant="body2"
              sx={{
                color: theme.palette.text.secondary,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                mb: 1,
              }}
            >
              {item.artist}
            </Typography>

            {/* Popularity Bar */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <LinearProgress
                variant="determinate"
                value={item.popularity}
                sx={{
                  flex: 1,
                  height: 6,
                  borderRadius: 3,
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 3,
                    background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  },
                }}
              />
              <Typography variant="caption" sx={{ minWidth: 35, textAlign: 'right' }}>
                {item.popularity}%
              </Typography>
            </Box>
          </Box>

          {/* Stats */}
          <Box sx={{ textAlign: 'right', minWidth: 80 }}>
            <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 0.5 }}>
              {item.playCount.toLocaleString()}
            </Typography>
            <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
              plays
            </Typography>
          </Box>

          {/* Trend Info */}
          <Box sx={{ textAlign: 'center', minWidth: 60 }}>
            {getTrendIcon(item.trend, item.trendAmount)}
            {item.trendAmount && (
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  mt: 0.5,
                  color: item.trend === 'up' ? theme.palette.success.main : 
                         item.trend === 'down' ? theme.palette.error.main : 
                         theme.palette.text.secondary,
                  fontWeight: 'bold',
                }}
              >
                {item.trend === 'up' ? '+' : item.trend === 'down' ? '-' : ''}
                {item.trendAmount}
              </Typography>
            )}
          </Box>

          {/* Play Button */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: isHovered ? 1 : 0.8, opacity: isHovered ? 1 : 0.7 }}
            transition={{ duration: 0.2 }}
          >
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                isPlaying ? onPause() : onPlay();
              }}
              sx={{
                bgcolor: isPlaying ? theme.palette.secondary.main : theme.palette.primary.main,
                color: 'white',
                '&:hover': {
                  bgcolor: isPlaying ? theme.palette.secondary.dark : theme.palette.primary.dark,
                  transform: 'scale(1.1)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </IconButton>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export const TrendingCharts: React.FC<TrendingChartsProps> = ({
  trendingTracks = [],
  trendingArtists = [],
  trendingAlbums = [],
  currentPlayingId,
  isPlaying = false,
  onPlayItem = () => {},
  onPauseItem = () => {},
  onItemClick = () => {},
  refreshInterval = 30000,
}) => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState<ChartTab>('tracks');
  const [lastUpdate, setLastUpdate] = useState(Date.now());

  // Generate sample data if none provided
  const sampleTrendingTracks: TrendingItem[] = useMemo(() => [
    {
      id: '1',
      type: 'track',
      rank: 1,
      previousRank: 2,
      title: 'Flowers',
      artist: 'Miley Cyrus',
      image: '/api/placeholder/300/300',
      playCount: 2847392,
      trend: 'up',
      trendAmount: 1,
      popularity: 98,
      data: {} as Track,
    },
    {
      id: '2',
      type: 'track',
      rank: 2,
      previousRank: 1,
      title: 'Anti-Hero',
      artist: 'Taylor Swift',
      image: '/api/placeholder/300/300',
      playCount: 2654821,
      trend: 'down',
      trendAmount: 1,
      popularity: 95,
      data: {} as Track,
    },
    {
      id: '3',
      type: 'track',
      rank: 3,
      title: 'Unholy',
      artist: 'Sam Smith ft. Kim Petras',
      image: '/api/placeholder/300/300',
      playCount: 2234567,
      trend: 'new',
      popularity: 92,
      data: {} as Track,
    },
    {
      id: '4',
      type: 'track',
      rank: 4,
      previousRank: 3,
      title: 'As It Was',
      artist: 'Harry Styles',
      image: '/api/placeholder/300/300',
      playCount: 2156432,
      trend: 'down',
      trendAmount: 1,
      popularity: 89,
      data: {} as Track,
    },
    {
      id: '5',
      type: 'track',
      rank: 5,
      previousRank: 5,
      title: 'Lavender Haze',
      artist: 'Taylor Swift',
      image: '/api/placeholder/300/300',
      playCount: 1987654,
      trend: 'same',
      popularity: 87,
      data: {} as Track,
    },
  ], []);

  const sampleTrendingArtists: TrendingItem[] = useMemo(() => [
    {
      id: '1',
      type: 'artist',
      rank: 1,
      title: 'Taylor Swift',
      artist: '145.2M monthly listeners',
      image: '/api/placeholder/300/300',
      playCount: 145200000,
      trend: 'up',
      trendAmount: 2,
      popularity: 100,
      data: {} as Artist,
    },
    {
      id: '2',
      type: 'artist',
      rank: 2,
      title: 'The Weeknd',
      artist: '89.4M monthly listeners',
      image: '/api/placeholder/300/300',
      playCount: 89400000,
      trend: 'same',
      popularity: 96,
      data: {} as Artist,
    },
  ], []);

  // Auto-refresh functionality
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(Date.now());
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [refreshInterval]);

  const getCurrentData = () => {
    switch (activeTab) {
      case 'tracks':
        return trendingTracks.length > 0 ? trendingTracks : sampleTrendingTracks;
      case 'artists':
        return trendingArtists.length > 0 ? trendingArtists : sampleTrendingArtists;
      case 'albums':
        return trendingAlbums.length > 0 ? trendingAlbums : [];
      default:
        return [];
    }
  };

  const currentData = getCurrentData();

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 'bold',
            mb: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <HotIcon sx={{ fontSize: 40, color: theme.palette.error.main }} />
          Trending Charts
        </Typography>
        
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
            Real-time rankings updated every {Math.floor(refreshInterval / 1000)} seconds
          </Typography>
          
          <Chip
            icon={<RecentIcon />}
            label={`Updated ${new Date(lastUpdate).toLocaleTimeString()}`}
            size="small"
            sx={{ bgcolor: alpha(theme.palette.info.main, 0.1) }}
          />
        </Stack>
      </Box>

      {/* Tabs */}
      <Box sx={{ mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => setActiveTab(newValue)}
          sx={{
            '& .MuiTabs-indicator': {
              height: 3,
              borderRadius: 1.5,
            },
          }}
        >
          <Tab
            icon={<TrendingUpIcon />}
            label="Tracks"
            value="tracks"
            iconPosition="start"
            sx={{ minHeight: 48 }}
          />
          <Tab
            icon={<StarIcon />}
            label="Artists"
            value="artists"
            iconPosition="start"
            sx={{ minHeight: 48 }}
          />
          <Tab
            icon={<GlobalIcon />}
            label="Albums"
            value="albums"
            iconPosition="start"
            sx={{ minHeight: 48 }}
          />
        </Tabs>
      </Box>

      {/* Chart List */}
      <Box>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {currentData.length > 0 ? (
              currentData.map((item, index) => (
                <TrendingItemRow
                  key={`${item.id}-${activeTab}`}
                  item={item}
                  index={index}
                  onPlay={() => onPlayItem(item)}
                  onPause={onPauseItem}
                  onClick={() => onItemClick(item)}
                  isPlaying={currentPlayingId === item.id && isPlaying}
                />
              ))
            ) : (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography variant="h6" sx={{ color: theme.palette.text.secondary }}>
                  No trending {activeTab} available
                </Typography>
                <Typography variant="body2" sx={{ color: theme.palette.text.disabled, mt: 1 }}>
                  Check back later for updates
                </Typography>
              </Box>
            )}
          </motion.div>
        </AnimatePresence>
      </Box>
    </Box>
  );
};