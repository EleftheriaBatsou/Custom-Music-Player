import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Card,
  CardMedia,
  Skeleton,
  useTheme,
  alpha,
  Chip,
  Stack,
} from '@mui/material';
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  PlayArrow as PlayIcon,
  Favorite as LikeIcon,
  FavoriteBorder as UnlikeIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion';
import type { Track, Playlist } from '../../types';

interface CarouselItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  type: 'track' | 'playlist' | 'album' | 'artist';
  data: Track | Playlist | any;
}

interface HorizontalCarouselProps {
  title: string;
  subtitle?: string;
  items: CarouselItem[];
  isLoading?: boolean;
  onItemClick?: (item: CarouselItem) => void;
  onPlayItem?: (item: CarouselItem) => void;
  onLikeItem?: (item: CarouselItem) => void;
  showSeeAll?: boolean;
  onSeeAll?: () => void;
}

interface CarouselCardProps {
  item: CarouselItem;
  index: number;
  onPlay: () => void;
  onLike?: () => void;
  onClick: () => void;
}

const CarouselCard: React.FC<CarouselCardProps> = ({
  item,
  index,
  onPlay,
  onLike,
  onClick,
}) => {
  const theme = useTheme();
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const x = useMotionValue(0);
  const rotateY = useTransform(x, [-100, 0, 100], [-10, 0, 10]);

  const getGradientColors = (type: string) => {
    switch (type) {
      case 'track':
        return ['#667eea', '#764ba2'];
      case 'playlist':
        return ['#f093fb', '#f5576c'];
      case 'album':
        return ['#4facfe', '#00f2fe'];
      case 'artist':
        return ['#43e97b', '#38f9d7'];
      default:
        return ['#667eea', '#764ba2'];
    }
  };

  const [startColor, endColor] = getGradientColors(item.type);

  return (
    <motion.div
      style={{ x, rotateY }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.05, z: 10 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Card
        onClick={onClick}
        sx={{
          minWidth: 220,
          height: 280,
          position: 'relative',
          borderRadius: 3,
          cursor: 'pointer',
          overflow: 'hidden',
          background: `linear-gradient(135deg, ${alpha(startColor, 0.1)}, ${alpha(endColor, 0.1)})`,
          backdropFilter: 'blur(10px)',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          transform: isHovered ? 'translateY(-8px)' : 'translateY(0)',
          boxShadow: isHovered
            ? `0 25px 50px ${alpha(theme.palette.common.black, 0.2)}, 0 0 30px ${alpha(startColor, 0.3)}`
            : `0 8px 24px ${alpha(theme.palette.common.black, 0.1)}`,
        }}
      >
        {/* Background Image */}
        <Box sx={{ position: 'relative', height: '70%', overflow: 'hidden' }}>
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

          {/* Gradient Overlays */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '100%',
              background: `linear-gradient(45deg, ${alpha(startColor, 0.3)}, ${alpha(endColor, 0.2)})`,
              opacity: isHovered ? 0.8 : 0.4,
              transition: 'opacity 0.3s ease',
            }}
          />

          <Box
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '60%',
              background: `linear-gradient(transparent, ${alpha(theme.palette.common.black, 0.9)})`,
              opacity: 0.8,
            }}
          />

          {/* Type Badge */}
          <Chip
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
              transform: isHovered ? 'scale(1.1)' : 'scale(1)',
              transition: 'transform 0.2s ease',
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
                    width: 60,
                    height: 60,
                    boxShadow: `0 12px 28px ${alpha(theme.palette.primary.main, 0.4)}`,
                    '&:hover': {
                      bgcolor: theme.palette.primary.dark,
                      transform: 'scale(1.15)',
                    },
                    transition: 'all 0.2s ease',
                  }}
                >
                  <PlayIcon sx={{ fontSize: 32 }} />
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
                top: 12,
                right: 12,
                bgcolor: alpha(theme.palette.background.paper, 0.8),
                backdropFilter: 'blur(10px)',
                opacity: isHovered ? 1 : 0,
                transition: 'opacity 0.3s ease',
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
        </Box>

        {/* Content */}
        <Box
          sx={{
            p: 2,
            height: '30%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.95)}, ${alpha(theme.palette.background.default, 0.8)})`,
            backdropFilter: 'blur(20px)',
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 'bold',
              mb: 0.5,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: '1rem',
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
              fontSize: '0.875rem',
            }}
          >
            {item.subtitle}
          </Typography>
        </Box>
      </Card>
    </motion.div>
  );
};

export const HorizontalCarousel: React.FC<HorizontalCarouselProps> = ({
  title,
  subtitle,
  items,
  isLoading = false,
  onItemClick = () => {},
  onPlayItem = () => {},
  onLikeItem,
  showSeeAll = true,
  onSeeAll = () => {},
}) => {
  const theme = useTheme();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [showScrollButtons, setShowScrollButtons] = useState(false);

  const checkScrollButtons = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScrollButtons();
    const handleResize = () => checkScrollButtons();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [items]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 440; // Width of 2 cards
      const currentScrollLeft = scrollContainerRef.current.scrollLeft;
      const targetScrollLeft = direction === 'left' 
        ? currentScrollLeft - scrollAmount 
        : currentScrollLeft + scrollAmount;
      
      scrollContainerRef.current.scrollTo({
        left: targetScrollLeft,
        behavior: 'smooth',
      });
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, px: 3 }}>
          <Skeleton variant="text" width={200} height={32} />
        </Box>
        <Box sx={{ display: 'flex', gap: 2, px: 3, overflowX: 'hidden' }}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} sx={{ minWidth: 220, height: 280, borderRadius: 3 }}>
              <Skeleton variant="rectangular" height="70%" />
              <Box sx={{ p: 2 }}>
                <Skeleton variant="text" height={20} sx={{ mb: 1 }} />
                <Skeleton variant="text" height={16} width="80%" />
              </Box>
            </Card>
          ))}
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{ mb: 4, position: 'relative' }}
      onMouseEnter={() => setShowScrollButtons(true)}
      onMouseLeave={() => setShowScrollButtons(false)}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, px: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 0.5 }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        
        {showSeeAll && (
          <Typography
            variant="body2"
            onClick={onSeeAll}
            sx={{
              color: theme.palette.primary.main,
              cursor: 'pointer',
              fontWeight: 'medium',
              '&:hover': {
                textDecoration: 'underline',
              },
            }}
          >
            See all
          </Typography>
        )}
      </Box>

      {/* Carousel Container */}
      <Box sx={{ position: 'relative' }}>
        {/* Scroll Buttons */}
        <AnimatePresence>
          {showScrollButtons && canScrollLeft && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'absolute',
                left: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 10,
              }}
            >
              <IconButton
                onClick={() => scroll('left')}
                sx={{
                  bgcolor: alpha(theme.palette.background.paper, 0.95),
                  backdropFilter: 'blur(10px)',
                  boxShadow: `0 4px 16px ${alpha(theme.palette.common.black, 0.2)}`,
                  '&:hover': {
                    bgcolor: alpha(theme.palette.background.paper, 1),
                    transform: 'scale(1.1)',
                  },
                }}
              >
                <ChevronLeftIcon />
              </IconButton>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showScrollButtons && canScrollRight && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'absolute',
                right: 8,
                top: '50%',
                transform: 'translateY(-50%)',
                zIndex: 10,
              }}
            >
              <IconButton
                onClick={() => scroll('right')}
                sx={{
                  bgcolor: alpha(theme.palette.background.paper, 0.95),
                  backdropFilter: 'blur(10px)',
                  boxShadow: `0 4px 16px ${alpha(theme.palette.common.black, 0.2)}`,
                  '&:hover': {
                    bgcolor: alpha(theme.palette.background.paper, 1),
                    transform: 'scale(1.1)',
                  },
                }}
              >
                <ChevronRightIcon />
              </IconButton>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scrollable Content */}
        <Box
          ref={scrollContainerRef}
          onScroll={checkScrollButtons}
          sx={{
            display: 'flex',
            gap: 2,
            px: 3,
            overflowX: 'auto',
            overflowY: 'hidden',
            scrollBehavior: 'smooth',
            '&::-webkit-scrollbar': {
              display: 'none',
            },
            scrollbarWidth: 'none',
            pb: 1,
          }}
        >
          {items.map((item, index) => (
            <CarouselCard
              key={item.id}
              item={item}
              index={index}
              onPlay={() => onPlayItem(item)}
              onLike={onLikeItem ? () => onLikeItem(item) : undefined}
              onClick={() => onItemClick(item)}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
};