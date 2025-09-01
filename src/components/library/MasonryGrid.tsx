import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Box,
  Card,
  CardMedia,
  Typography,
  IconButton,
  Skeleton,
  Chip,
  useTheme,
  alpha,
  Avatar,
  Stack,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Favorite as LikeIcon,
  FavoriteBorder as UnlikeIcon,
  Album as AlbumIcon,
  Person as ArtistIcon,
  QueueMusic as PlaylistIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import type { Track, Playlist, Album, Artist } from '../../types';

interface MasonryItem {
  id: string;
  type: 'track' | 'playlist' | 'album' | 'artist' | 'recommendation' | 'mood';
  title: string;
  subtitle: string;
  image: string;
  description?: string;
  tags?: string[];
  data: Track | Playlist | Album | Artist | any;
  size?: 'small' | 'medium' | 'large';
  featured?: boolean;
}

interface MasonryGridProps {
  items: MasonryItem[];
  isLoading?: boolean;
  columns?: number;
  gap?: number;
  onItemClick?: (item: MasonryItem) => void;
  onPlayItem?: (item: MasonryItem) => void;
  onLikeItem?: (item: MasonryItem) => void;
  currentPlayingId?: string;
  isPlaying?: boolean;
}

interface MasonryCardProps {
  item: MasonryItem;
  height: number;
  onPlay: () => void;
  onLike?: () => void;
  onClick: () => void;
  isPlaying: boolean;
}

const getCardHeight = (item: MasonryItem): number => {
  const baseHeight = 200;
  const multipliers = {
    small: 1,
    medium: 1.4,
    large: 2,
  };
  
  if (item.featured) return baseHeight * 2.2;
  if (item.description && item.description.length > 100) return baseHeight * 1.6;
  
  return baseHeight * (multipliers[item.size || 'medium']);
};

const getTypeColor = (type: string) => {
  const colors = {
    track: ['#667eea', '#764ba2'],
    playlist: ['#f093fb', '#f5576c'],
    album: ['#4facfe', '#00f2fe'],
    artist: ['#43e97b', '#38f9d7'],
    recommendation: ['#fa709a', '#fee140'],
    mood: ['#a8edea', '#fed6e3'],
  };
  return colors[type as keyof typeof colors] || colors.track;
};

const getTypeIcon = (type: string) => {
  const icons = {
    track: PlayIcon,
    playlist: PlaylistIcon,
    album: AlbumIcon,
    artist: ArtistIcon,
    recommendation: PlayIcon,
    mood: PlayIcon,
  };
  return icons[type as keyof typeof icons] || PlayIcon;
};

const MasonryCard: React.FC<MasonryCardProps> = ({
  item,
  height,
  onPlay,
  onLike,
  onClick,
  isPlaying,
}) => {
  const theme = useTheme();
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [startColor, endColor] = getTypeColor(item.type);
  const TypeIcon = getTypeIcon(item.type);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      <Card
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        sx={{
          height,
          position: 'relative',
          cursor: 'pointer',
          borderRadius: 4,
          overflow: 'hidden',
          background: item.featured 
            ? `linear-gradient(135deg, ${alpha(startColor, 0.3)}, ${alpha(endColor, 0.2)})` 
            : `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.background.paper, 0.95)})`,
          backdropFilter: 'blur(20px)',
          border: `1px solid ${alpha(theme.palette.divider, isHovered ? 0.3 : 0.1)}`,
          boxShadow: isHovered
            ? `0 20px 40px ${alpha(theme.palette.common.black, 0.15)}, 0 0 0 1px ${alpha(startColor, 0.2)}`
            : `0 8px 24px ${alpha(theme.palette.common.black, 0.08)}`,
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isHovered ? 'translateY(-6px)' : 'translateY(0)',
        }}
      >
        {/* Background Image */}
        {item.image && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: item.featured || item.size === 'large' ? '60%' : '50%',
              overflow: 'hidden',
            }}
          >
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
              image={item.image}
              alt={item.title}
              onLoad={() => setImageLoaded(true)}
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: isHovered ? 'scale(1.1)' : 'scale(1)',
                opacity: imageLoaded ? 1 : 0,
              }}
            />

            {/* Gradient Overlay */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: `linear-gradient(45deg, ${alpha(startColor, 0.4)}, ${alpha(endColor, 0.3)})`,
                opacity: isHovered ? 0.8 : 0.6,
                transition: 'opacity 0.3s ease',
              }}
            />

            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '70%',
                background: `linear-gradient(transparent, ${alpha(theme.palette.common.black, 0.8)})`,
              }}
            />
          </Box>
        )}

        {/* Type Badge */}
        <Chip
          icon={<TypeIcon sx={{ fontSize: 16 }} />}
          label={item.type.toUpperCase()}
          size="small"
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            bgcolor: alpha(theme.palette.primary.main, 0.9),
            color: theme.palette.primary.contrastText,
            fontWeight: 'bold',
            fontSize: '0.7rem',
            backdropFilter: 'blur(10px)',
            zIndex: 10,
          }}
        />

        {/* Featured Badge */}
        {item.featured && (
          <Chip
            label="FEATURED"
            size="small"
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              bgcolor: alpha('#FFD700', 0.9),
              color: theme.palette.getContrastText('#FFD700'),
              fontWeight: 'bold',
              fontSize: '0.7rem',
              backdropFilter: 'blur(10px)',
              zIndex: 10,
            }}
          />
        )}

        {/* Play Button */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              style={{
                position: 'absolute',
                top: item.image ? (item.featured ? '30%' : '25%') : '20%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: 10,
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
                  width: item.featured ? 72 : 56,
                  height: item.featured ? 72 : 56,
                  boxShadow: `0 12px 28px ${alpha(theme.palette.primary.main, 0.4)}`,
                  '&:hover': {
                    bgcolor: theme.palette.primary.dark,
                    transform: 'scale(1.1)',
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                {isPlaying ? (
                  <PauseIcon sx={{ fontSize: item.featured ? 32 : 24 }} />
                ) : (
                  <PlayIcon sx={{ fontSize: item.featured ? 32 : 24 }} />
                )}
              </IconButton>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Like Button */}
        {onLike && (
          <IconButton
            onClick={(e) => {
              e.stopPropagation();
              onLike();
            }}
            sx={{
              position: 'absolute',
              top: item.featured ? 60 : 12,
              right: item.featured ? 12 : 12,
              bgcolor: alpha(theme.palette.background.paper, 0.8),
              backdropFilter: 'blur(10px)',
              opacity: isHovered ? 1 : 0,
              transition: 'opacity 0.3s ease',
              zIndex: 10,
              '&:hover': {
                bgcolor: alpha(theme.palette.background.paper, 0.95),
                transform: 'scale(1.1)',
              },
            }}
          >
            {(item.data as Track)?.isLiked ? (
              <LikeIcon sx={{ color: theme.palette.error.main }} />
            ) : (
              <UnlikeIcon />
            )}
          </IconButton>
        )}

        {/* Content */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            p: 2,
            background: item.image
              ? `linear-gradient(transparent, ${alpha(theme.palette.background.paper, 0.95)})`
              : 'transparent',
            backdropFilter: item.image ? 'blur(10px)' : 'none',
            color: item.image ? theme.palette.text.primary : theme.palette.text.primary,
          }}
        >
          <Typography
            variant={item.featured ? 'h6' : 'subtitle1'}
            sx={{
              fontWeight: 'bold',
              mb: 0.5,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {item.title}
          </Typography>

          <Typography
            variant={item.featured ? 'body1' : 'body2'}
            sx={{
              color: theme.palette.text.secondary,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: item.featured ? 3 : 2,
              WebkitBoxOrient: 'vertical',
              mb: item.description ? 1 : 0,
            }}
          >
            {item.subtitle}
          </Typography>

          {item.description && (
            <Typography
              variant="caption"
              sx={{
                color: theme.palette.text.disabled,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                mb: item.tags ? 1 : 0,
              }}
            >
              {item.description}
            </Typography>
          )}

          {item.tags && item.tags.length > 0 && (
            <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
              {item.tags.slice(0, 3).map((tag, index) => (
                <Chip
                  key={index}
                  label={tag}
                  size="small"
                  sx={{
                    fontSize: '0.65rem',
                    height: 20,
                    bgcolor: alpha(startColor, 0.2),
                    color: theme.palette.text.secondary,
                  }}
                />
              ))}
            </Stack>
          )}
        </Box>
      </Card>
    </motion.div>
  );
};

export const MasonryGrid: React.FC<MasonryGridProps> = ({
  items,
  isLoading = false,
  columns = 4,
  gap = 16,
  onItemClick = () => {},
  onPlayItem = () => {},
  onLikeItem,
  currentPlayingId,
  isPlaying = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [columnHeights, setColumnHeights] = useState<number[]>([]);

  // Calculate column heights for masonry layout
  const masonryItems = useMemo(() => {
    const heights = new Array(columns).fill(0);
    return items.map((item) => {
      const itemHeight = getCardHeight(item);
      const shortestColumnIndex = heights.indexOf(Math.min(...heights));
      const top = heights[shortestColumnIndex];
      heights[shortestColumnIndex] += itemHeight + gap;
      
      return {
        ...item,
        style: {
          position: 'absolute' as const,
          left: `${(100 / columns) * shortestColumnIndex}%`,
          top,
          width: `calc(${100 / columns}% - ${gap * (columns - 1) / columns}px)`,
          height: itemHeight,
        },
      };
    });
  }, [items, columns, gap]);

  const containerHeight = Math.max(...columnHeights) || 0;

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          gap: `${gap}px`,
          p: 2,
        }}
      >
        {Array.from({ length: 12 }).map((_, index) => (
          <Card key={index} sx={{ borderRadius: 4 }}>
            <Skeleton 
              variant="rectangular" 
              height={Math.random() * 200 + 150} 
              sx={{ borderRadius: 4 }}
            />
          </Card>
        ))}
      </Box>
    );
  }

  return (
    <Box
      ref={containerRef}
      sx={{
        position: 'relative',
        height: containerHeight,
        p: 2,
      }}
    >
      <AnimatePresence>
        {masonryItems.map((item) => (
          <div key={item.id} style={item.style}>
            <MasonryCard
              item={item}
              height={getCardHeight(item)}
              onPlay={() => onPlayItem(item)}
              onLike={onLikeItem ? () => onLikeItem(item) : undefined}
              onClick={() => onItemClick(item)}
              isPlaying={currentPlayingId === item.id && isPlaying}
            />
          </div>
        ))}
      </AnimatePresence>
    </Box>
  );
};