import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Avatar,
  Chip,
  Stack,
  useTheme,
  alpha,
  Paper,
  LinearProgress,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Favorite as LikeIcon,
  FavoriteBorder as UnlikeIcon,
  Share as ShareIcon,
  MoreVert as MoreIcon,
  Shuffle as ShuffleIcon,
  Verified as VerifiedIcon,
} from '@mui/icons-material';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import type { Artist, Track, Album } from '../../types';
import { HorizontalCarousel } from './HorizontalCarousel';

interface ArtistPageViewProps {
  artist: Artist;
  topTracks?: Track[];
  albums?: Album[];
  relatedArtists?: Artist[];
  isPlaying?: boolean;
  isFollowing?: boolean;
  onPlay?: () => void;
  onPause?: () => void;
  onShuffle?: () => void;
  onFollow?: () => void;
  onShare?: () => void;
  onPlayTrack?: (track: Track) => void;
  onPlayAlbum?: (album: Album) => void;
  onPlayArtist?: (artist: Artist) => void;
}

const generateArtistGradient = (artistName: string) => {
  const gradients = [
    ['#667eea', '#764ba2'],
    ['#f093fb', '#f5576c'],
    ['#4facfe', '#00f2fe'],
    ['#43e97b', '#38f9d7'],
    ['#fa709a', '#fee140'],
    ['#a8edea', '#fed6e3'],
    ['#ffecd2', '#fcb69f'],
    ['#ff8a80', '#ea80fc'],
    ['#82b1ff', '#b388ff'],
    ['#84fab0', '#8fd3f4'],
  ];
  
  const hash = artistName.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  
  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
};

const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
};

export const ArtistPageView: React.FC<ArtistPageViewProps> = ({
  artist,
  topTracks = [],
  albums = [],
  relatedArtists = [],
  isPlaying = false,
  isFollowing = false,
  onPlay = () => {},
  onPause = () => {},
  onShuffle = () => {},
  onFollow = () => {},
  onShare = () => {},
  onPlayTrack = () => {},
  onPlayAlbum = () => {},
  onPlayArtist = () => {},
}) => {
  const theme = useTheme();
  const [scrollY, setScrollY] = useState(0);
  const [headerOpacity, setHeaderOpacity] = useState(0);
  const [startColor, endColor] = generateArtistGradient(artist.name);

  const y = useMotionValue(0);
  const backgroundY = useTransform(y, [0, 300], [0, -50]);
  const scale = useTransform(y, [0, 300], [1, 1.1]);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
      setHeaderOpacity(Math.min(window.scrollY / 300, 1));
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Transform tracks for carousel
  const carouselTracks = topTracks.map(track => ({
    id: track.id,
    title: track.title,
    subtitle: `${track.duration ? Math.floor(track.duration / 60) : 0}:${track.duration ? String(track.duration % 60).padStart(2, '0') : '00'}`,
    image: track.artwork,
    type: 'track' as const,
    data: track,
  }));

  // Transform albums for carousel
  const carouselAlbums = albums.map(album => ({
    id: album.id,
    title: album.title,
    subtitle: `${album.year} • ${album.trackCount} tracks`,
    image: album.artwork,
    type: 'album' as const,
    data: album,
  }));

  // Transform related artists for carousel
  const carouselArtists = relatedArtists.map(relatedArtist => ({
    id: relatedArtist.id,
    title: relatedArtist.name,
    subtitle: relatedArtist.monthlyListeners ? `${formatNumber(relatedArtist.monthlyListeners)} monthly listeners` : 'Artist',
    image: relatedArtist.imageUrl || relatedArtist.image || '',
    type: 'artist' as const,
    data: relatedArtist,
  }));

  return (
    <Box sx={{ minHeight: '100vh', position: 'relative' }}>
      {/* Sticky Header */}
      <Paper
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: `linear-gradient(135deg, ${alpha(startColor, 0.95)}, ${alpha(endColor, 0.95)})`,
          backdropFilter: 'blur(20px)',
          opacity: headerOpacity,
          transition: 'opacity 0.2s ease',
          p: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <Avatar
          src={artist.imageUrl || artist.image}
          alt={artist.name}
          sx={{ width: 48, height: 48 }}
        />
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" sx={{ color: 'white', fontWeight: 'bold' }}>
            {artist.name}
          </Typography>
          <Typography variant="body2" sx={{ color: alpha('#fff', 0.8) }}>
            {artist.monthlyListeners && `${formatNumber(artist.monthlyListeners)} monthly listeners`}
          </Typography>
        </Box>
        <IconButton
          onClick={isPlaying ? onPause : onPlay}
          sx={{
            bgcolor: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
            '&:hover': { bgcolor: theme.palette.primary.dark },
          }}
        >
          {isPlaying ? <PauseIcon /> : <PlayIcon />}
        </IconButton>
      </Paper>

      {/* Hero Section */}
      <motion.div style={{ y: backgroundY, scale }}>
        <Box
          sx={{
            height: '100vh',
            background: `linear-gradient(45deg, ${startColor}, ${endColor})`,
            position: 'relative',
            display: 'flex',
            alignItems: 'flex-end',
            overflow: 'hidden',
          }}
        >
          {/* Background Pattern */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              opacity: 0.1,
              backgroundImage: `
                radial-gradient(circle at 20% 50%, white 1px, transparent 1px),
                radial-gradient(circle at 80% 50%, white 1px, transparent 1px),
                radial-gradient(circle at 40% 20%, white 1px, transparent 1px),
                radial-gradient(circle at 60% 80%, white 1px, transparent 1px)
              `,
              backgroundSize: '100px 100px, 150px 150px, 200px 200px, 120px 120px',
              animation: 'twinkle 10s infinite',
            }}
          />

          {/* Artist Image */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8 }}
            style={{
              position: 'absolute',
              top: '50%',
              right: '10%',
              transform: 'translateY(-50%)',
            }}
          >
            <Box
              sx={{
                width: 400,
                height: 400,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${alpha('#fff', 0.2)}, ${alpha('#fff', 0.1)})`,
                backdropFilter: 'blur(20px)',
                border: `2px solid ${alpha('#fff', 0.3)}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <Avatar
                src={artist.imageUrl || artist.image}
                alt={artist.name}
                sx={{
                  width: 360,
                  height: 360,
                  fontSize: 120,
                  background: `linear-gradient(135deg, ${alpha('#fff', 0.1)}, ${alpha('#fff', 0.05)})`,
                }}
              >
                {artist.name.charAt(0)}
              </Avatar>
            </Box>
          </motion.div>

          {/* Content */}
          <Box
            sx={{
              p: 6,
              pb: 8,
              color: 'white',
              zIndex: 10,
              maxWidth: '60%',
            }}
          >
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                <Chip
                  icon={<VerifiedIcon />}
                  label="Verified Artist"
                  size="small"
                  sx={{
                    bgcolor: alpha('#fff', 0.2),
                    color: 'white',
                    backdropFilter: 'blur(10px)',
                  }}
                />
                {artist.genres?.slice(0, 2).map((genre) => (
                  <Chip
                    key={genre}
                    label={genre}
                    size="small"
                    sx={{
                      bgcolor: alpha('#fff', 0.15),
                      color: 'white',
                      backdropFilter: 'blur(10px)',
                    }}
                  />
                ))}
              </Stack>

              <Typography variant="h1" sx={{ fontWeight: 'bold', mb: 2, fontSize: { xs: '3rem', md: '5rem' } }}>
                {artist.name}
              </Typography>

              <Stack direction="row" spacing={3} sx={{ mb: 3 }}>
                {artist.monthlyListeners && (
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>
                    {formatNumber(artist.monthlyListeners)} monthly listeners
                  </Typography>
                )}
                {artist.followers && (
                  <Typography variant="h6" sx={{ opacity: 0.9 }}>
                    {formatNumber(artist.followers)} followers
                  </Typography>
                )}
              </Stack>

              {artist.bio && (
                <Typography
                  variant="body1"
                  sx={{
                    mb: 4,
                    opacity: 0.9,
                    fontSize: '1.1rem',
                    lineHeight: 1.6,
                    maxWidth: 600,
                  }}
                >
                  {artist.bio.length > 200 ? `${artist.bio.substring(0, 200)}...` : artist.bio}
                </Typography>
              )}

              <Stack direction="row" spacing={2}>
                <Button
                  onClick={isPlaying ? onPause : onPlay}
                  variant="contained"
                  size="large"
                  startIcon={isPlaying ? <PauseIcon /> : <PlayIcon />}
                  sx={{
                    bgcolor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                    px: 4,
                    py: 1.5,
                    borderRadius: 3,
                    fontWeight: 'bold',
                    fontSize: '1.1rem',
                    '&:hover': {
                      bgcolor: theme.palette.primary.dark,
                      transform: 'scale(1.05)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  Play
                </Button>

                <Button
                  onClick={onShuffle}
                  variant="outlined"
                  size="large"
                  startIcon={<ShuffleIcon />}
                  sx={{
                    borderColor: alpha('#fff', 0.3),
                    color: 'white',
                    px: 4,
                    py: 1.5,
                    borderRadius: 3,
                    fontWeight: 'bold',
                    '&:hover': {
                      borderColor: alpha('#fff', 0.5),
                      bgcolor: alpha('#fff', 0.1),
                      transform: 'scale(1.05)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  Shuffle
                </Button>

                <Button
                  onClick={onFollow}
                  variant={isFollowing ? 'contained' : 'outlined'}
                  size="large"
                  startIcon={isFollowing ? <LikeIcon /> : <UnlikeIcon />}
                  sx={{
                    borderColor: alpha('#fff', 0.3),
                    color: isFollowing ? theme.palette.primary.contrastText : 'white',
                    bgcolor: isFollowing ? theme.palette.primary.main : 'transparent',
                    px: 4,
                    py: 1.5,
                    borderRadius: 3,
                    fontWeight: 'bold',
                    '&:hover': {
                      borderColor: alpha('#fff', 0.5),
                      bgcolor: isFollowing ? theme.palette.primary.dark : alpha('#fff', 0.1),
                      transform: 'scale(1.05)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </Button>

                <IconButton
                  onClick={onShare}
                  sx={{
                    color: 'white',
                    bgcolor: alpha('#fff', 0.1),
                    backdropFilter: 'blur(10px)',
                    '&:hover': {
                      bgcolor: alpha('#fff', 0.2),
                      transform: 'scale(1.1)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  <ShareIcon />
                </IconButton>
              </Stack>
            </motion.div>
          </Box>

          {/* Gradient Overlay */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '30%',
              background: `linear-gradient(transparent, ${theme.palette.background.default})`,
            }}
          />
        </Box>
      </motion.div>

      {/* Content Sections */}
      <Box sx={{ bgcolor: theme.palette.background.default, position: 'relative', zIndex: 10, pt: 4 }}>
        {/* Popular Tracks */}
        {carouselTracks.length > 0 && (
          <HorizontalCarousel
            title="Popular Tracks"
            subtitle="Most played songs"
            items={carouselTracks}
            onItemClick={(item) => onPlayTrack(item.data as Track)}
            onPlayItem={(item) => onPlayTrack(item.data as Track)}
          />
        )}

        {/* Albums */}
        {carouselAlbums.length > 0 && (
          <HorizontalCarousel
            title="Albums"
            subtitle="Discography"
            items={carouselAlbums}
            onItemClick={(item) => onPlayAlbum(item.data as Album)}
            onPlayItem={(item) => onPlayAlbum(item.data as Album)}
          />
        )}

        {/* Related Artists */}
        {carouselArtists.length > 0 && (
          <HorizontalCarousel
            title="Fans also like"
            subtitle="Similar artists you might enjoy"
            items={carouselArtists}
            onItemClick={(item) => onPlayArtist(item.data as Artist)}
            onPlayItem={(item) => onPlayArtist(item.data as Artist)}
          />
        )}
      </Box>

      <style jsx global>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </Box>
  );
};