import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Grid,
  Skeleton,
  Typography,
  CircularProgress,
  Alert,
  useTheme,
  alpha,
  Fade,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import type { Track, Playlist, Album, Artist } from '../../types';

interface InfiniteScrollItem {
  id: string;
  type: 'track' | 'playlist' | 'album' | 'artist';
  data: Track | Playlist | Album | Artist;
}

interface InfiniteScrollGridProps {
  items: InfiniteScrollItem[];
  hasMore: boolean;
  isLoading: boolean;
  error?: string | null;
  onLoadMore: () => void;
  onItemClick?: (item: InfiniteScrollItem) => void;
  onRetry?: () => void;
  columns?: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  itemHeight?: number;
  gap?: number;
}

// Simple Grid Item Component
const GridItem: React.FC<{
  item: InfiniteScrollItem;
  onClick?: () => void;
}> = ({ item, onClick }) => {
  const theme = useTheme();

  const renderContent = () => {
    switch (item.type) {
      case 'track':
        const track = item.data as Track;
        return (
          <>
            <Box
              sx={{
                width: '100%',
                paddingTop: '100%',
                position: 'relative',
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                borderRadius: 1,
                overflow: 'hidden',
              }}
            >
              {track.artwork && (
                <Box
                  component="img"
                  src={track.artwork}
                  alt={track.title}
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              )}
            </Box>
            <Typography variant="subtitle2" noWrap>{track.title}</Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {track.artist}
            </Typography>
          </>
        );

      case 'playlist':
        const playlist = item.data as Playlist;
        return (
          <>
            <Box
              sx={{
                width: '100%',
                paddingTop: '100%',
                position: 'relative',
                backgroundColor: alpha(theme.palette.secondary.main, 0.1),
                borderRadius: 1,
                overflow: 'hidden',
              }}
            >
              {playlist.artwork && (
                <Box
                  component="img"
                  src={playlist.artwork}
                  alt={playlist.name}
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              )}
            </Box>
            <Typography variant="subtitle2" noWrap>{playlist.name}</Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {playlist.trackCount} tracks
            </Typography>
          </>
        );

      default:
        return (
          <>
            <Skeleton variant="rectangular" width="100%" height={200} />
            <Skeleton width="80%" />
            <Skeleton width="60%" />
          </>
        );
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
    >
      <Box
        onClick={onClick}
        sx={{
          cursor: 'pointer',
          p: 1,
          borderRadius: 2,
          transition: 'all 0.2s',
          '&:hover': {
            backgroundColor: alpha(theme.palette.action.hover, 0.1),
          },
        }}
      >
        {renderContent()}
      </Box>
    </motion.div>
  );
};

// Skeleton Loader Component
const SkeletonLoader: React.FC<{ count: number }> = ({ count }) => (
  <>
    {Array.from({ length: count }).map((_, index) => (
      <Box key={`skeleton-${index}`}>
        <Skeleton variant="rectangular" width="100%" sx={{ paddingTop: '100%' }} />
        <Box sx={{ pt: 0.5 }}>
          <Skeleton />
          <Skeleton width="60%" />
        </Box>
      </Box>
    ))}
  </>
);

export const InfiniteScrollGrid: React.FC<InfiniteScrollGridProps> = ({
  items,
  hasMore,
  isLoading,
  error,
  onLoadMore,
  onItemClick,
  onRetry,
  columns = { xs: 2, sm: 3, md: 4, lg: 5, xl: 6 },
  gap = 2,
}) => {
  const theme = useTheme();
  const loader = useRef<HTMLDivElement>(null);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          onLoadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (loader.current) {
      observer.observe(loader.current);
    }

    return () => {
      if (loader.current) {
        observer.unobserve(loader.current);
      }
    };
  }, [hasMore, isLoading, onLoadMore]);

  return (
    <Box sx={{ width: '100%', p: 2 }}>
      <Grid container spacing={gap}>
        <AnimatePresence mode="popLayout">
          {items.map((item, index) => (
            <Grid 
              item 
              key={item.id}
              xs={12 / columns.xs}
              sm={12 / columns.sm}
              md={12 / columns.md}
              lg={12 / columns.lg}
              xl={12 / columns.xl}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ 
                  delay: index * 0.02,
                  type: 'spring',
                  stiffness: 300,
                  damping: 20
                }}
              >
                <GridItem
                  item={item}
                  onClick={() => onItemClick?.(item)}
                />
              </motion.div>
            </Grid>
          ))}
        </AnimatePresence>

        {/* Loading Skeleton */}
        {isLoading && (
          <>
            {Array.from({ length: 12 }).map((_, index) => (
              <Grid 
                item 
                key={`loading-${index}`}
                xs={12 / columns.xs}
                sm={12 / columns.sm}
                md={12 / columns.md}
                lg={12 / columns.lg}
                xl={12 / columns.xl}
              >
                <Box>
                  <Skeleton variant="rectangular" width="100%" sx={{ paddingTop: '100%' }} />
                  <Box sx={{ pt: 0.5 }}>
                    <Skeleton />
                    <Skeleton width="60%" />
                  </Box>
                </Box>
              </Grid>
            ))}
          </>
        )}
      </Grid>

      {/* Error State */}
      {error && (
        <Fade in>
          <Alert 
            severity="error" 
            sx={{ mt: 2 }}
            action={
              onRetry && (
                <Box
                  component="button"
                  onClick={onRetry}
                  sx={{
                    background: 'none',
                    border: 'none',
                    color: 'inherit',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  Retry
                </Box>
              )
            }
          >
            {error}
          </Alert>
        </Fade>
      )}

      {/* Load More Trigger */}
      {hasMore && !error && (
        <Box 
          ref={loader}
          sx={{ 
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            py: 4,
            minHeight: 100,
          }}
        >
          {isLoading && <CircularProgress />}
        </Box>
      )}

      {/* No More Items */}
      {!hasMore && items.length > 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="body2" color="text.secondary">
            You've reached the end
          </Typography>
        </Box>
      )}

      {/* Empty State */}
      {!isLoading && items.length === 0 && !error && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No items to display
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default InfiniteScrollGrid;