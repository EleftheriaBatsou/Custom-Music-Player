import React, { useState, useRef, useCallback } from 'react';
import {
  Box,
  Card,
  CardMedia,
  Typography,
  IconButton,
  Skeleton,
  Fade,
  Grow,
  useTheme,
  alpha,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Favorite as LikeIcon,
  FavoriteBorder as UnlikeIcon,
  MoreVert as MoreIcon,
  QueueMusic as QueueIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import type { Track } from '../../types';

interface PremiumTrackGridProps {
  tracks: Track[];
  isLoading?: boolean;
  currentPlayingId?: string;
  isPlaying?: boolean;
  onPlayTrack?: (track: Track) => void;
  onPauseTrack?: () => void;
  onToggleLike?: (track: Track) => void;
  onAddToQueue?: (track: Track) => void;
  onContextMenu?: (track: Track, event: React.MouseEvent) => void;
}

interface TrackCardProps {
  track: Track;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onToggleLike: () => void;
  onAddToQueue: () => void;
  onContextMenu: (event: React.MouseEvent) => void;
}

const TrackCard: React.FC<TrackCardProps> = ({
  track,
  isPlaying,
  onPlay,
  onPause,
  onToggleLike,
  onAddToQueue,
  onContextMenu,
}) => {
  const theme = useTheme();
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <Card
        sx={{
          position: 'relative',
          borderRadius: 3,
          overflow: 'hidden',
          cursor: 'pointer',
          background: `linear-gradient(145deg, ${alpha(theme.palette.background.paper, 0.7)}, ${alpha(theme.palette.background.paper, 0.95)})`,
          backdropFilter: 'blur(10px)',
          border: `1px solid ${alpha(theme.palette.primary.main, isHovered ? 0.3 : 0.1)}`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
          boxShadow: isHovered 
            ? `0 20px 40px ${alpha(theme.palette.common.black, 0.15)}, 0 0 0 1px ${alpha(theme.palette.primary.main, 0.2)}`
            : `0 4px 12px ${alpha(theme.palette.common.black, 0.08)}`,
        }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onContextMenu={onContextMenu}
      >
        {/* Album Art */}
        <Box sx={{ position: 'relative', aspectRatio: '1', overflow: 'hidden' }}>
          {!imageLoaded && (
            <Skeleton
              variant="rectangular"
              width="100%"
              height="100%"
              sx={{ position: 'absolute' }}
            />
          )}
          <CardMedia
            component="img"
            image={track.artwork}
            alt={track.title}
            onLoad={() => setImageLoaded(true)}
            sx={{
              transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: isHovered ? 'scale(1.1)' : 'scale(1)',
              opacity: imageLoaded ? 1 : 0,
            }}
          />
          
          {/* Gradient Overlay */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '50%',
              background: `linear-gradient(transparent, ${alpha(theme.palette.common.black, 0.8)})`,
              opacity: isHovered ? 1 : 0,
              transition: 'opacity 0.3s ease',
            }}
          />

          {/* Play Button Overlay */}
          <AnimatePresence>
            {isHovered && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ duration: 0.2 }}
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
                    isPlaying ? onPause() : onPlay();
                  }}
                  sx={{
                    bgcolor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                    width: 56,
                    height: 56,
                    boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.4)}`,
                    '&:hover': {
                      bgcolor: theme.palette.primary.dark,
                      transform: 'scale(1.1)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  {isPlaying ? <PauseIcon /> : <PlayIcon />}
                </IconButton>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Buttons */}
          <Fade in={isHovered}>
            <Box
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                display: 'flex',
                gap: 0.5,
              }}
            >
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleLike();
                }}
                sx={{
                  bgcolor: alpha(theme.palette.background.paper, 0.8),
                  backdropFilter: 'blur(10px)',
                  color: track.isLiked ? theme.palette.error.main : theme.palette.text.secondary,
                  '&:hover': {
                    bgcolor: alpha(theme.palette.background.paper, 0.9),
                    transform: 'scale(1.1)',
                  },
                }}
              >
                {track.isLiked ? <LikeIcon /> : <UnlikeIcon />}
              </IconButton>
              
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToQueue();
                }}
                sx={{
                  bgcolor: alpha(theme.palette.background.paper, 0.8),
                  backdropFilter: 'blur(10px)',
                  color: theme.palette.text.secondary,
                  '&:hover': {
                    bgcolor: alpha(theme.palette.background.paper, 0.9),
                    transform: 'scale(1.1)',
                  },
                }}
              >
                <QueueIcon />
              </IconButton>
            </Box>
          </Fade>

          {/* Duration Badge */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              bgcolor: alpha(theme.palette.common.black, 0.7),
              color: theme.palette.common.white,
              px: 1,
              py: 0.5,
              borderRadius: 1,
              fontSize: '0.75rem',
              fontWeight: 'medium',
              opacity: isHovered ? 1 : 0,
              transition: 'opacity 0.3s ease',
            }}
          >
            {formatDuration(track.duration)}
          </Box>
        </Box>

        {/* Track Info */}
        <Box sx={{ p: 2 }}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 'bold',
              mb: 0.5,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              color: theme.palette.text.primary,
            }}
          >
            {track.title}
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
            {track.artist}
          </Typography>

          {track.album && (
            <Typography
              variant="caption"
              sx={{
                color: theme.palette.text.disabled,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                display: 'block',
              }}
            >
              {track.album}
            </Typography>
          )}
        </Box>
      </Card>
    </motion.div>
  );
};

export const PremiumTrackGrid: React.FC<PremiumTrackGridProps> = ({
  tracks,
  isLoading = false,
  currentPlayingId,
  isPlaying = false,
  onPlayTrack = () => {},
  onPauseTrack = () => {},
  onToggleLike = () => {},
  onAddToQueue = () => {},
  onContextMenu = () => {},
}) => {
  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 3,
          p: 3,
        }}
      >
        {Array.from({ length: 12 }).map((_, index) => (
          <Card key={index} sx={{ borderRadius: 3 }}>
            <Skeleton variant="rectangular" height={200} />
            <Box sx={{ p: 2 }}>
              <Skeleton variant="text" height={20} sx={{ mb: 1 }} />
              <Skeleton variant="text" height={16} width="60%" />
            </Box>
          </Card>
        ))}
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: 3,
        p: 3,
      }}
    >
      <AnimatePresence>
        {tracks.map((track) => (
          <TrackCard
            key={track.id}
            track={track}
            isPlaying={currentPlayingId === track.id && isPlaying}
            onPlay={() => onPlayTrack(track)}
            onPause={onPauseTrack}
            onToggleLike={() => onToggleLike(track)}
            onAddToQueue={() => onAddToQueue(track)}
            onContextMenu={(event) => onContextMenu(track, event)}
          />
        ))}
      </AnimatePresence>
    </Box>
  );
};