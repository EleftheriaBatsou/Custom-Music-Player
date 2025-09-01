import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Chip,
  Button,
  IconButton,
  useTheme,
  alpha,
  Stack,
  LinearProgress,
  Fade,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingIcon,
  Psychology as AIIcon,
  MusicNote as MusicIcon,
  Favorite as LikeIcon,
  Schedule as RecentIcon,
  Whatshot as HotIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import type { Track, Playlist, Artist, Album } from '../../types';
import { HorizontalCarousel } from './HorizontalCarousel';

interface ForYouRecommendation {
  id: string;
  type: 'track' | 'playlist' | 'album' | 'artist' | 'mix' | 'radio';
  title: string;
  subtitle: string;
  image: string;
  confidence: number; // AI confidence score 0-1
  reason: string;
  tags: string[];
  data: Track | Playlist | Album | Artist | any;
}

interface MoodPlaylist {
  id: string;
  name: string;
  description: string;
  mood: string;
  gradient: [string, string];
  tracks: Track[];
  artwork?: string;
}

interface ForYouSectionProps {
  userId: string;
  listeningHistory?: Track[];
  likedTracks?: Track[];
  followedArtists?: Artist[];
  recommendations?: ForYouRecommendation[];
  moodPlaylists?: MoodPlaylist[];
  isLoading?: boolean;
  onPlayItem?: (item: any, type: string) => void;
  onRefreshRecommendations?: () => void;
  onLikeItem?: (item: any) => void;
}

const generateMoodGradient = (mood: string): [string, string] => {
  const moodGradients: Record<string, [string, string]> = {
    happy: ['#FFD700', '#FF6B6B'],
    chill: ['#667eea', '#764ba2'],
    energetic: ['#f093fb', '#f5576c'],
    focus: ['#4facfe', '#00f2fe'],
    romantic: ['#fa709a', '#fee140'],
    party: ['#a8edea', '#fed6e3'],
    workout: ['#ff9a9e', '#fecfef'],
    sad: ['#667db6', '#0082c8'],
    nostalgic: ['#ffecd2', '#fcb69f'],
    creative: ['#a8edea', '#fed6e3'],
  };
  return moodGradients[mood.toLowerCase()] || moodGradients.chill;
};

const RecommendationCard: React.FC<{
  recommendation: ForYouRecommendation;
  onPlay: () => void;
  onLike?: () => void;
}> = ({ recommendation, onPlay, onLike }) => {
  const theme = useTheme();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card
        onClick={onPlay}
        sx={{
          minWidth: 280,
          height: 360,
          cursor: 'pointer',
          borderRadius: 4,
          background: `linear-gradient(135deg, 
            ${alpha(theme.palette.background.paper, 0.9)}, 
            ${alpha(theme.palette.background.default, 0.7)}
          )`,
          backdropFilter: 'blur(20px)',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: isHovered
            ? `0 20px 40px ${alpha(theme.palette.common.black, 0.15)}`
            : `0 8px 24px ${alpha(theme.palette.common.black, 0.08)}`,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background Image */}
        <Box
          sx={{
            height: '50%',
            backgroundImage: `url(${recommendation.image})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative',
          }}
        >
          {/* Gradient Overlay */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `linear-gradient(45deg, ${alpha(theme.palette.primary.main, 0.3)}, ${alpha(theme.palette.secondary.main, 0.2)})`,
              opacity: isHovered ? 0.8 : 0.6,
              transition: 'opacity 0.3s ease',
            }}
          />

          {/* Confidence Badge */}
          <Chip
            icon={<AIIcon />}
            label={`${Math.round(recommendation.confidence * 100)}% match`}
            size="small"
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              bgcolor: alpha(theme.palette.success.main, 0.9),
              color: theme.palette.success.contrastText,
              fontWeight: 'bold',
              fontSize: '0.75rem',
            }}
          />

          {/* Play Button */}
          <AnimatePresence>
            {isHovered && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <IconButton
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlay();
                  }}
                  sx={{
                    bgcolor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                    width: 64,
                    height: 64,
                    boxShadow: `0 12px 28px ${alpha(theme.palette.primary.main, 0.4)}`,
                    '&:hover': {
                      bgcolor: theme.palette.primary.dark,
                      transform: 'scale(1.1)',
                    },
                  }}
                >
                  <PlayIcon sx={{ fontSize: 32 }} />
                </IconButton>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>

        {/* Content */}
        <CardContent sx={{ height: '50%', p: 3, position: 'relative' }}>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 'bold',
              mb: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {recommendation.title}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: theme.palette.text.secondary,
              mb: 2,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {recommendation.subtitle}
          </Typography>

          {/* AI Reason */}
          <Box
            sx={{
              bgcolor: alpha(theme.palette.info.main, 0.1),
              borderRadius: 2,
              p: 1.5,
              mb: 2,
              border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
            }}
          >
            <Typography
              variant="caption"
              sx={{
                color: theme.palette.info.main,
                fontWeight: 'medium',
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
              }}
            >
              <AIIcon sx={{ fontSize: 14 }} />
              {recommendation.reason}
            </Typography>
          </Box>

          {/* Tags */}
          {recommendation.tags.length > 0 && (
            <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
              {recommendation.tags.slice(0, 3).map((tag, index) => (
                <Chip
                  key={index}
                  label={tag}
                  size="small"
                  sx={{
                    fontSize: '0.7rem',
                    height: 24,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: theme.palette.primary.main,
                  }}
                />
              ))}
            </Stack>
          )}

          {/* Like Button */}
          {onLike && (
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                onLike();
              }}
              sx={{
                position: 'absolute',
                bottom: 16,
                right: 16,
                bgcolor: alpha(theme.palette.background.paper, 0.8),
                opacity: isHovered ? 1 : 0,
                transition: 'opacity 0.3s ease',
              }}
            >
              <LikeIcon />
            </IconButton>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

const MoodPlaylistCard: React.FC<{
  playlist: MoodPlaylist;
  onPlay: () => void;
}> = ({ playlist, onPlay }) => {
  const theme = useTheme();
  const [startColor, endColor] = playlist.gradient;

  return (
    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
      <Card
        onClick={onPlay}
        sx={{
          minWidth: 240,
          height: 200,
          cursor: 'pointer',
          borderRadius: 4,
          background: `linear-gradient(135deg, ${startColor}, ${endColor})`,
          color: 'white',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: `0 12px 24px ${alpha(startColor, 0.3)}`,
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: `0 20px 40px ${alpha(startColor, 0.4)}`,
          },
        }}
      >
        {/* Pattern Overlay */}
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: 0.2,
            backgroundImage: `
              radial-gradient(circle at 20% 80%, white 1px, transparent 1px),
              radial-gradient(circle at 80% 20%, white 1px, transparent 1px),
              radial-gradient(circle at 40% 40%, white 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px, 30px 30px, 70px 70px',
          }}
        />

        <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
              {playlist.name}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9, mb: 2 }}>
              {playlist.description}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Chip
              label={playlist.mood}
              size="small"
              sx={{
                bgcolor: alpha('white', 0.2),
                color: 'white',
                fontWeight: 'medium',
              }}
            />
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                onPlay();
              }}
              sx={{
                bgcolor: alpha('white', 0.2),
                color: 'white',
                '&:hover': {
                  bgcolor: alpha('white', 0.3),
                  transform: 'scale(1.1)',
                },
              }}
            >
              <PlayIcon />
            </IconButton>
          </Box>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export const ForYouSection: React.FC<ForYouSectionProps> = ({
  userId,
  listeningHistory = [],
  likedTracks = [],
  followedArtists = [],
  recommendations = [],
  moodPlaylists = [],
  isLoading = false,
  onPlayItem = () => {},
  onRefreshRecommendations = () => {},
  onLikeItem = () => {},
}) => {
  const theme = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  // Generate sample mood playlists if none provided
  const sampleMoodPlaylists: MoodPlaylist[] = useMemo(() => {
    if (moodPlaylists.length > 0) return moodPlaylists;
    
    const moods = [
      { mood: 'Chill', description: 'Relax and unwind' },
      { mood: 'Energetic', description: 'Pump up the energy' },
      { mood: 'Focus', description: 'Music for concentration' },
      { mood: 'Happy', description: 'Feel-good vibes' },
      { mood: 'Romantic', description: 'Love songs' },
      { mood: 'Workout', description: 'High-energy fitness' },
    ];

    return moods.map((m, index) => ({
      id: `mood-${index}`,
      name: `${m.mood} Mix`,
      description: m.description,
      mood: m.mood,
      gradient: generateMoodGradient(m.mood),
      tracks: [],
    }));
  }, [moodPlaylists]);

  // Generate sample recommendations if none provided
  const sampleRecommendations: ForYouRecommendation[] = useMemo(() => {
    if (recommendations.length > 0) return recommendations;

    return [
      {
        id: 'rec-1',
        type: 'playlist',
        title: 'Discover Weekly',
        subtitle: 'Your weekly mix of fresh music',
        image: '/api/placeholder/300/300',
        confidence: 0.92,
        reason: 'Based on your recent listening to indie rock',
        tags: ['Alternative', 'Indie', 'Discovery'],
        data: {},
      },
      {
        id: 'rec-2',
        type: 'artist',
        title: 'Similar to Arctic Monkeys',
        subtitle: 'Artists you might like',
        image: '/api/placeholder/300/300',
        confidence: 0.87,
        reason: 'Fans of Arctic Monkeys also enjoy these artists',
        tags: ['Rock', 'British', 'Alternative'],
        data: {},
      },
      {
        id: 'rec-3',
        type: 'album',
        title: 'New Release Radar',
        subtitle: 'Fresh releases from your favorite artists',
        image: '/api/placeholder/300/300',
        confidence: 0.95,
        reason: 'New music from artists you follow',
        tags: ['New Releases', 'Following'],
        data: {},
      },
    ];
  }, [recommendations]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await onRefreshRecommendations();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const getUserStats = () => {
    const totalTracks = listeningHistory.length;
    const totalLiked = likedTracks.length;
    const totalArtists = followedArtists.length;
    
    return { totalTracks, totalLiked, totalArtists };
  };

  const stats = getUserStats();

  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
          For You
        </Typography>
        <LinearProgress sx={{ borderRadius: 2 }} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
            For You
          </Typography>
          <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
            Personalized recommendations powered by AI
          </Typography>
        </Box>
        
        <Button
          onClick={handleRefresh}
          disabled={refreshing}
          startIcon={<RefreshIcon sx={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />}
          variant="outlined"
          sx={{ borderRadius: 3 }}
        >
          Refresh
        </Button>
      </Box>

      {/* User Stats */}
      <Box sx={{ mb: 4 }}>
        <Stack direction="row" spacing={3}>
          <Card sx={{ p: 2, minWidth: 120, textAlign: 'center', borderRadius: 3 }}>
            <TrendingIcon sx={{ color: theme.palette.primary.main, mb: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              {stats.totalTracks}
            </Typography>
            <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
              Tracks Played
            </Typography>
          </Card>
          
          <Card sx={{ p: 2, minWidth: 120, textAlign: 'center', borderRadius: 3 }}>
            <LikeIcon sx={{ color: theme.palette.error.main, mb: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              {stats.totalLiked}
            </Typography>
            <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
              Liked Songs
            </Typography>
          </Card>
          
          <Card sx={{ p: 2, minWidth: 120, textAlign: 'center', borderRadius: 3 }}>
            <MusicIcon sx={{ color: theme.palette.secondary.main, mb: 1 }} />
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              {stats.totalArtists}
            </Typography>
            <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
              Following
            </Typography>
          </Card>
        </Stack>
      </Box>

      {/* AI Recommendations */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
          <AIIcon sx={{ color: theme.palette.primary.main }} />
          AI Recommendations
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 3, overflowX: 'auto', pb: 2 }}>
          <AnimatePresence>
            {sampleRecommendations.map((recommendation, index) => (
              <motion.div
                key={recommendation.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <RecommendationCard
                  recommendation={recommendation}
                  onPlay={() => onPlayItem(recommendation.data, recommendation.type)}
                  onLike={() => onLikeItem(recommendation.data)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </Box>
      </Box>

      {/* Mood Playlists */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
          <HotIcon sx={{ color: theme.palette.warning.main }} />
          Mood Playlists
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 2 }}>
          <AnimatePresence>
            {sampleMoodPlaylists.map((playlist, index) => (
              <motion.div
                key={playlist.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <MoodPlaylistCard
                  playlist={playlist}
                  onPlay={() => onPlayItem(playlist, 'playlist')}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </Box>
      </Box>

      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </Box>
  );
};