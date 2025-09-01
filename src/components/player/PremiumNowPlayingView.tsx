// Premium Now Playing View with Advanced 3D Animations
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Box,
  IconButton,
  Typography,
  Slider,
  Avatar,
  Stack,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Fab,
  useTheme,
  Paper,
  Chip
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  SkipPrevious as PreviousIcon,
  SkipNext as NextIcon,
  Shuffle as ShuffleIcon,
  Repeat as RepeatIcon,
  RepeatOne as RepeatOneIcon,
  VolumeUp as VolumeIcon,
  VolumeOff as MuteIcon,
  Close as CloseIcon,
  Lyrics as LyricsIcon,
  QueueMusic as QueueIcon,
  Equalizer as EqualizerIcon,
  Favorite as LikeIcon,
  FavoriteBorder as UnlikeIcon,
  Share as ShareIcon,
  CloudDownload as DownloadIcon,
  MoreVert as MoreIcon,
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon
} from '@mui/icons-material';
import { motion, AnimatePresence, useAnimation, PanInfo } from 'framer-motion';
import { useGesture } from 'react-use-gesture';
import * as THREE from 'three';
import confetti from 'canvas-confetti';
import type { Track, QueueItem } from '../../types';
import { 
  GlassmorphicBox, 
  RippleEffect, 
  ParticleSystem, 
  PremiumTooltip,
  premiumSpringConfig,
  LiquidTransition
} from '../animations/PremiumAnimations';
import { extractColorsWithCache, generateAmbientColors } from '../../utils/colorExtraction';
import { AudioVisualizer } from './AudioVisualizer';

interface PremiumNowPlayingViewProps {
  currentTrack?: Track | null;
  isPlaying?: boolean;
  volume?: number;
  isMuted?: boolean;
  currentTime?: number;
  duration?: number;
  shuffle?: boolean;
  repeat?: 'none' | 'one' | 'all';
  playbackSpeed?: number;
  queue?: QueueItem[];
  queueIndex?: number;
  lyrics?: string[];
  currentLyricIndex?: number;
  isLiked?: boolean;
  isFullscreen?: boolean;
  audioData?: Uint8Array;
  onPlay?: () => void;
  onPause?: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  onSeek?: (time: number) => void;
  onVolumeChange?: (volume: number) => void;
  onMute?: () => void;
  onShuffleToggle?: () => void;
  onRepeatToggle?: () => void;
  onSpeedChange?: (speed: number) => void;
  onLikeToggle?: () => void;
  onClose?: () => void;
  onQueueItemSelect?: (index: number) => void;
  onShare?: () => void;
  onDownload?: () => void;
}

export const PremiumNowPlayingView: React.FC<PremiumNowPlayingViewProps> = ({
  currentTrack = null,
  isPlaying = false,
  volume = 0.8,
  isMuted = false,
  currentTime = 0,
  duration = 0,
  shuffle = false,
  repeat = 'none',
  playbackSpeed = 1,
  queue = [],
  queueIndex = -1,
  lyrics = [],
  currentLyricIndex = -1,
  isLiked = false,
  isFullscreen = false,
  audioData,
  onPlay = () => {},
  onPause = () => {},
  onPrevious = () => {},
  onNext = () => {},
  onSeek = () => {},
  onVolumeChange = () => {},
  onMute = () => {},
  onShuffleToggle = () => {},
  onRepeatToggle = () => {},
  onSpeedChange = () => {},
  onLikeToggle = () => {},
  onClose = () => {},
  onQueueItemSelect = () => {},
  onShare = () => {},
  onDownload = () => {},
}) => {
  const theme = useTheme();
  const [isDragging, setIsDragging] = useState(false);
  const [dragTime, setDragTime] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [showVisualizer, setShowVisualizer] = useState(true);
  const [extractedColors, setExtractedColors] = useState({
    dominant: '#2196f3',
    palette: ['#2196f3', '#1976d2', '#1565c0'],
    gradient: 'linear-gradient(135deg, #2196f3, #1976d2)',
    isDark: true
  });
  const [ambientColors, setAmbientColors] = useState<string[]>([]);
  const [vinylRotation, setVinylRotation] = useState(0);
  const [isImmersive, setIsImmersive] = useState(false);
  
  const artworkRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const albumArtControls = useAnimation();
  const backgroundControls = useAnimation();
  const lyricsControls = useAnimation();
  
  // Format time for display
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Extract colors from album art
  useEffect(() => {
    if (currentTrack?.artwork) {
      extractColorsWithCache(currentTrack.artwork)
        .then((colors) => {
          setExtractedColors(colors);
          setAmbientColors(generateAmbientColors(colors.palette));
        })
        .catch(() => {
          const defaultColors = {
            dominant: '#2196f3',
            palette: ['#2196f3', '#1976d2', '#1565c0'],
            gradient: 'linear-gradient(135deg, #2196f3, #1976d2)',
            isDark: true
          };
          setExtractedColors(defaultColors);
          setAmbientColors(generateAmbientColors(defaultColors.palette));
        });
    }
  }, [currentTrack?.artwork]);

  // Vinyl rotation animation
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setVinylRotation(prev => prev + 1);
      }, 50);
      return () => clearInterval(interval);
    }
  }, [isPlaying]);

  // Album art 3D perspective animation
  useEffect(() => {
    albumArtControls.start({
      rotateY: isPlaying ? [0, 5, -5, 0] : 0,
      rotateX: isPlaying ? [0, 2, -2, 0] : 0,
      transition: {
        duration: isPlaying ? 8 : 0.5,
        repeat: isPlaying ? Infinity : 0,
        ease: 'easeInOut'
      }
    });
  }, [isPlaying, albumArtControls]);

  // Background color animation
  useEffect(() => {
    if (extractedColors.palette.length > 0) {
      backgroundControls.start({
        background: [
          extractedColors.gradient,
          `linear-gradient(135deg, ${extractedColors.palette[1]}, ${extractedColors.palette[2]})`,
          `linear-gradient(135deg, ${extractedColors.palette[2]}, ${extractedColors.palette[0]})`,
          extractedColors.gradient
        ],
        transition: {
          duration: 12,
          repeat: Infinity,
          ease: 'easeInOut'
        }
      });
    }
  }, [extractedColors, backgroundControls]);

  // Progress bar handlers
  const handleProgressChange = (_: Event | React.SyntheticEvent, value: number | number[]) => {
    const time = Array.isArray(value) ? value[0] : value;
    setDragTime(time);
    setIsDragging(true);
  };

  const handleProgressCommit = (_: Event | React.SyntheticEvent, value: number | number[]) => {
    const time = Array.isArray(value) ? value[0] : value;
    onSeek?.(time);
    setIsDragging(false);
  };

  // Volume control handlers
  const handleVolumeChange = (_: Event, value: number | number[]) => {
    const vol = Array.isArray(value) ? value[0] : value;
    onVolumeChange(vol / 100);
  };

  // Repeat mode cycling
  const handleRepeatClick = () => {
    onRepeatToggle();
  };

  const getRepeatIcon = () => {
    switch (repeat) {
      case 'one': return <RepeatOneIcon />;
      case 'all': return <RepeatIcon />;
      default: return <RepeatIcon />;
    }
  };

  // Swipe gestures for track control
  const bind = useGesture({
    onDrag: ({ direction: [xDir], velocity: [xVel] }) => {
      if (Math.abs(xVel) > 0.5) {
        if (xDir > 0) {
          onPrevious();
        } else {
          onNext();
        }
      }
    }
  });

  // Like animation with confetti
  const handleLikeToggle = useCallback(() => {
    onLikeToggle();
    if (!isLiked) {
      // Trigger confetti animation
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: [extractedColors.dominant, '#ff1744', '#e91e63']
      });
    }
  }, [onLikeToggle, isLiked, extractedColors.dominant]);

  // Share animation
  const handleShare = useCallback(() => {
    onShare();
    // Add share animation effect
    confetti({
      particleCount: 50,
      spread: 45,
      origin: { y: 0.7 },
      colors: ['#4caf50', '#8bc34a', '#cddc39']
    });
  }, [onShare]);

  // Get current lyric with highlighting
  const getCurrentLyric = () => {
    if (currentLyricIndex >= 0 && lyrics[currentLyricIndex]) {
      return lyrics[currentLyricIndex];
    }
    return null;
  };

  if (!currentTrack) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(135deg, #0a0a0a, #1a1a1a)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1400,
        }}
      >
        <Stack spacing={3} alignItems="center">
          <motion.div
            animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <EqualizerIcon sx={{ fontSize: 80, color: 'rgba(255,255,255,0.3)' }} />
          </motion.div>
          <Typography variant="h5" color="rgba(255,255,255,0.7)">
            No track playing
          </Typography>
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <Fab onClick={onClose} sx={{ background: 'rgba(255,255,255,0.1)' }}>
              <CloseIcon sx={{ color: 'white' }} />
            </Fab>
          </motion.div>
        </Stack>
      </motion.div>
    );
  }

  return (
    <motion.div
      ref={containerRef}
      {...bind()}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={premiumSpringConfig.gentle}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1400,
        overflow: 'hidden',
        touchAction: 'none'
      }}
    >
      {/* Animated Background */}
      <motion.div
        animate={backgroundControls}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: isImmersive ? 1 : 0.8
        }}
      />

      {/* Ambient Lighting Overlay */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `radial-gradient(circle at 20% 80%, ${ambientColors[0] || 'transparent'} 0%, transparent 50%),
                       radial-gradient(circle at 80% 20%, ${ambientColors[1] || 'transparent'} 0%, transparent 50%),
                       radial-gradient(circle at 40% 40%, ${ambientColors[2] || 'transparent'} 0%, transparent 50%)`,
          opacity: 0.6,
          animation: isPlaying ? 'ambientPulse 4s ease-in-out infinite' : 'none',
          '@keyframes ambientPulse': {
            '0%, 100%': { opacity: 0.4 },
            '50%': { opacity: 0.8 }
          }
        }}
      />

      {/* Particle System */}
      <ParticleSystem
        isPlaying={isPlaying}
        color={extractedColors.dominant}
        particleCount={isImmersive ? 100 : 50}
      />

      {/* Header */}
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, ...premiumSpringConfig.gentle }}
      >
        <Box sx={{ 
          p: 2, 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          background: isImmersive ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.1)',
          backdropFilter: 'blur(20px)'
        }}>
          <Typography variant="h6" color="white" sx={{ textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>
            Now Playing
          </Typography>
          <Stack direction="row" spacing={1}>
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <PremiumTooltip content={isImmersive ? "Exit Immersive" : "Immersive Mode"}>
                <IconButton 
                  onClick={() => setIsImmersive(!isImmersive)} 
                  sx={{ color: 'white' }}
                >
                  {isImmersive ? <FullscreenExitIcon /> : <FullscreenIcon />}
                </IconButton>
              </PremiumTooltip>
            </motion.div>
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <PremiumTooltip content="Close">
                <IconButton onClick={onClose} sx={{ color: 'white' }}>
                  <CloseIcon />
                </IconButton>
              </PremiumTooltip>
            </motion.div>
          </Stack>
        </Box>
      </motion.div>

      {/* Main Content */}
      <Box sx={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        px: 3, 
        pb: 3,
        pt: isImmersive ? 0 : 3
      }}>
        {/* Album Artwork with Premium Effects */}
        <motion.div
          ref={artworkRef}
          animate={albumArtControls}
          style={{
            perspective: '1000px',
            marginBottom: isImmersive ? 20 : 32
          }}
        >
          <Box sx={{ position: 'relative' }}>
            {/* Vinyl Record Background */}
            <motion.div
              animate={{ rotate: isPlaying ? vinylRotation * 3.6 : 0 }}
              transition={{ ease: 'linear' }}
              style={{
                position: 'absolute',
                top: -20,
                left: -20,
                right: -20,
                bottom: -20,
                borderRadius: '50%',
                background: `conic-gradient(from 0deg, ${extractedColors.dominant}20, transparent 10%, ${extractedColors.dominant}20 20%, transparent 30%, ${extractedColors.dominant}20 40%)`,
                filter: 'blur(1px)',
                zIndex: -1
              }}
            />

            {/* Main Album Art */}
            <motion.div
              whileHover={{ scale: 1.02, rotateY: 5 }}
              transition={premiumSpringConfig.gentle}
            >
              <LiquidTransition trigger={isPlaying}>
                <Avatar
                  src={currentTrack.artwork}
                  alt={`${currentTrack.title} artwork`}
                  sx={{ 
                    width: { xs: 280, sm: 320, md: isImmersive ? 300 : 400 }, 
                    height: { xs: 280, sm: 320, md: isImmersive ? 300 : 400 },
                    borderRadius: 4,
                    boxShadow: `0 20px 60px ${extractedColors.dominant}40`,
                    border: '4px solid rgba(255,255,255,0.1)',
                    filter: isPlaying ? 'brightness(1.1)' : 'brightness(1)',
                    transition: 'all 0.3s ease'
                  }}
                  variant="rounded"
                />
              </LiquidTransition>
            </motion.div>
            
            {/* Floating Action Buttons */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, ...premiumSpringConfig.wobbly }}
              style={{
                position: 'absolute',
                top: 16,
                right: 16
              }}
            >
              <Stack spacing={2}>
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <Fab
                    size="small"
                    onClick={handleLikeToggle}
                    sx={{
                      background: isLiked ? 'linear-gradient(45deg, #ff1744, #e91e63)' : 'rgba(255,255,255,0.2)',
                      color: 'white',
                      backdropFilter: 'blur(10px)',
                      boxShadow: isLiked ? '0 8px 32px #ff174460' : '0 8px 32px rgba(0,0,0,0.3)',
                      border: '1px solid rgba(255,255,255,0.2)'
                    }}
                  >
                    {isLiked ? <LikeIcon /> : <UnlikeIcon />}
                  </Fab>
                </motion.div>

                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <Fab
                    size="small"
                    onClick={handleShare}
                    sx={{
                      background: 'rgba(255,255,255,0.2)',
                      color: 'white',
                      backdropFilter: 'blur(10px)',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                      border: '1px solid rgba(255,255,255,0.2)'
                    }}
                  >
                    <ShareIcon />
                  </Fab>
                </motion.div>

                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <Fab
                    size="small"
                    onClick={onDownload}
                    sx={{
                      background: 'rgba(255,255,255,0.2)',
                      color: 'white',
                      backdropFilter: 'blur(10px)',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                      border: '1px solid rgba(255,255,255,0.2)'
                    }}
                  >
                    <DownloadIcon />
                  </Fab>
                </motion.div>
              </Stack>
            </motion.div>

            {/* Real-time Audio Spectrum Overlay */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: 80,
                borderRadius: '0 0 16px 16px',
                overflow: 'hidden',
                background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
                display: 'flex',
                alignItems: 'flex-end',
                px: 2,
                pb: 1
              }}
            >
              <AudioVisualizer 
                isPlaying={isPlaying} 
                height={60} 
                barCount={16}
                color={extractedColors.dominant}
              />
            </Box>
          </Box>
        </motion.div>

        {/* Track Information with Premium Styling */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, ...premiumSpringConfig.gentle }}
          style={{ textAlign: 'center', marginBottom: isImmersive ? 16 : 24, width: '100%' }}
        >
          <Typography
            variant={isImmersive ? "h5" : "h4"}
            color="white"
            gutterBottom
            noWrap
            sx={{ 
              fontWeight: 700,
              fontSize: { xs: '1.5rem', sm: '2rem', md: isImmersive ? '1.8rem' : '2.5rem' },
              textShadow: '0 4px 12px rgba(0,0,0,0.7)',
              background: `linear-gradient(45deg, ${extractedColors.palette[0]}, ${extractedColors.palette[1]})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              maxWidth: '100%'
            }}
          >
            {currentTrack.title}
          </Typography>
          
          <Typography
            variant={isImmersive ? "body1" : "h6"}
            color="rgba(255,255,255,0.9)"
            gutterBottom
            noWrap
            sx={{ 
              fontSize: { xs: '1rem', sm: '1.25rem' },
              textShadow: '0 2px 8px rgba(0,0,0,0.5)',
              maxWidth: '100%'
            }}
          >
            {currentTrack.artist}
          </Typography>
          
          {currentTrack.album && (
            <Typography
              variant="body2"
              color="rgba(255,255,255,0.7)"
              noWrap
              sx={{ 
                textShadow: '0 1px 4px rgba(0,0,0,0.5)',
                maxWidth: '100%'
              }}
            >
              {currentTrack.album}
            </Typography>
          )}

          {/* Current Lyric Display */}
          <AnimatePresence>
            {getCurrentLyric() && !isImmersive && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={premiumSpringConfig.gentle}
                style={{ marginTop: 16 }}
              >
                <GlassmorphicBox
                  sx={{
                    px: 3,
                    py: 2,
                    maxWidth: 600,
                    mx: 'auto',
                    background: 'rgba(255,255,255,0.1)'
                  }}
                >
                  <Typography
                    variant="body1"
                    color="white"
                    sx={{ 
                      fontStyle: 'italic',
                      textAlign: 'center',
                      textShadow: '0 2px 8px rgba(0,0,0,0.7)'
                    }}
                  >
                    "{getCurrentLyric()}"
                  </Typography>
                </GlassmorphicBox>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Progress Bar with Premium Styling */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, ...premiumSpringConfig.gentle }}
          style={{ width: '100%', maxWidth: isImmersive ? 400 : 600, marginBottom: isImmersive ? 16 : 24 }}
        >
          <Slider
            value={isDragging ? dragTime : currentTime}
            max={duration}
            onChange={handleProgressChange}
            onChangeCommitted={handleProgressCommit}
            aria-label="Track progress"
            sx={{
              color: 'white',
              '& .MuiSlider-thumb': {
                width: 20,
                height: 20,
                backgroundColor: 'white',
                border: `4px solid ${extractedColors.dominant}`,
                boxShadow: `0 0 30px ${extractedColors.dominant}80`,
                '&:hover, &.Mui-focusVisible': {
                  boxShadow: `0 0 40px ${extractedColors.dominant}`,
                  transform: 'scale(1.2)'
                },
              },
              '& .MuiSlider-track': {
                height: 8,
                background: `linear-gradient(90deg, white, ${extractedColors.dominant})`,
                border: 'none',
                borderRadius: 4
              },
              '& .MuiSlider-rail': {
                height: 8,
                backgroundColor: 'rgba(255,255,255,0.2)',
                borderRadius: 4
              },
            }}
          />
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1, px: 1 }}>
            <Typography variant="caption" color="rgba(255,255,255,0.8)" sx={{ fontWeight: 600 }}>
              {formatTime(isDragging ? dragTime : currentTime)}
            </Typography>
            <Typography variant="caption" color="rgba(255,255,255,0.8)" sx={{ fontWeight: 600 }}>
              {formatTime(duration)}
            </Typography>
          </Box>
        </motion.div>

        {/* Premium Control Buttons */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, ...premiumSpringConfig.gentle }}
        >
          <Stack direction="row" spacing={isImmersive ? 1 : 3} alignItems="center" sx={{ mb: isImmersive ? 2 : 4 }}>
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <PremiumTooltip content={`Shuffle ${shuffle ? 'ON' : 'OFF'}`}>
                <RippleEffect>
                  <IconButton
                    onClick={onShuffleToggle}
                    sx={{ 
                      color: shuffle ? '#4caf50' : 'rgba(255,255,255,0.8)',
                      fontSize: isImmersive ? '1.2rem' : '1.5rem',
                      '&:hover': { color: shuffle ? '#66bb6a' : 'white' }
                    }}
                  >
                    <ShuffleIcon fontSize={isImmersive ? "medium" : "large"} />
                  </IconButton>
                </RippleEffect>
              </PremiumTooltip>
            </motion.div>

            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <PremiumTooltip content="Previous Track">
                <RippleEffect>
                  <IconButton
                    onClick={onPrevious}
                    sx={{ color: 'white', fontSize: isImmersive ? '1.8rem' : '2rem' }}
                  >
                    <PreviousIcon fontSize={isImmersive ? "large" : "large"} />
                  </IconButton>
                </RippleEffect>
              </PremiumTooltip>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <PremiumTooltip content={isPlaying ? 'Pause' : 'Play'}>
                <RippleEffect color={extractedColors.dominant}>
                  <Fab
                    onClick={isPlaying ? onPause : onPlay}
                    size={isImmersive ? "large" : "large"}
                    sx={{
                      width: isImmersive ? 70 : 90,
                      height: isImmersive ? 70 : 90,
                      background: `linear-gradient(45deg, ${extractedColors.dominant}, ${extractedColors.palette[1] || extractedColors.dominant})`,
                      color: 'white',
                      boxShadow: `0 12px 40px ${extractedColors.dominant}60`,
                      border: '2px solid rgba(255,255,255,0.3)',
                      '&:hover': {
                        boxShadow: `0 16px 50px ${extractedColors.dominant}80`,
                        transform: 'scale(1.02)'
                      },
                    }}
                  >
                    <motion.div
                      animate={{ scale: isPlaying ? [1, 1.1, 1] : 1 }}
                      transition={{ duration: 1, repeat: isPlaying ? Infinity : 0 }}
                    >
                      {isPlaying ? (
                        <PauseIcon sx={{ fontSize: isImmersive ? '2rem' : '3rem' }} />
                      ) : (
                        <PlayIcon sx={{ fontSize: isImmersive ? '2rem' : '3rem' }} />
                      )}
                    </motion.div>
                  </Fab>
                </RippleEffect>
              </PremiumTooltip>
            </motion.div>

            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <PremiumTooltip content="Next Track">
                <RippleEffect>
                  <IconButton
                    onClick={onNext}
                    sx={{ color: 'white', fontSize: isImmersive ? '1.8rem' : '2rem' }}
                  >
                    <NextIcon fontSize={isImmersive ? "large" : "large"} />
                  </IconButton>
                </RippleEffect>
              </PremiumTooltip>
            </motion.div>

            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <PremiumTooltip content={`Repeat: ${repeat.toUpperCase()}`}>
                <RippleEffect>
                  <IconButton
                    onClick={handleRepeatClick}
                    sx={{ 
                      color: repeat !== 'none' ? '#ff9800' : 'rgba(255,255,255,0.8)',
                      fontSize: isImmersive ? '1.2rem' : '1.5rem',
                      '&:hover': { color: repeat !== 'none' ? '#ffb74d' : 'white' }
                    }}
                  >
                    {getRepeatIcon()}
                  </IconButton>
                </RippleEffect>
              </PremiumTooltip>
            </motion.div>
          </Stack>
        </motion.div>

        {/* Volume Control */}
        {!isImmersive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 16, 
              width: '100%', 
              maxWidth: 500, 
              marginBottom: 24 
            }}
          >
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <PremiumTooltip content={isMuted ? 'Unmute' : 'Mute'}>
                <IconButton
                  onClick={onMute}
                  sx={{ color: 'white' }}
                >
                  {isMuted ? <MuteIcon /> : <VolumeIcon />}
                </IconButton>
              </PremiumTooltip>
            </motion.div>
            
            <Slider
              value={isMuted ? 0 : volume * 100}
              onChange={handleVolumeChange}
              aria-label="Volume"
              disabled={isMuted}
              sx={{
                color: 'white',
                '& .MuiSlider-thumb': {
                  backgroundColor: 'white',
                  border: `2px solid ${extractedColors.dominant}`,
                  '&:hover': {
                    boxShadow: `0 0 20px ${extractedColors.dominant}60`,
                  }
                },
                '& .MuiSlider-track': {
                  backgroundColor: 'white'
                },
                '& .MuiSlider-rail': {
                  backgroundColor: 'rgba(255,255,255,0.3)'
                }
              }}
            />
          </motion.div>
        )}

        {/* Tabs for Lyrics/Queue/Visualizer */}
        {!isImmersive && (
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, ...premiumSpringConfig.gentle }}
            style={{ width: '100%', maxWidth: 700 }}
          >
            <GlassmorphicBox sx={{ overflow: 'hidden' }}>
              <Tabs
                value={activeTab}
                onChange={(_, newValue) => setActiveTab(newValue)}
                variant="fullWidth"
                sx={{
                  '& .MuiTab-root': {
                    color: 'rgba(255,255,255,0.7)',
                    '&.Mui-selected': {
                      color: extractedColors.dominant
                    }
                  },
                  '& .MuiTabs-indicator': {
                    backgroundColor: extractedColors.dominant
                  }
                }}
              >
                <Tab icon={<LyricsIcon />} label="Lyrics" />
                <Tab icon={<QueueIcon />} label="Queue" />
                <Tab icon={<EqualizerIcon />} label="Visualizer" />
              </Tabs>

              <Box sx={{ height: 300, overflow: 'hidden' }}>
                {/* Lyrics Tab */}
                {activeTab === 0 && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={premiumSpringConfig.gentle}
                    style={{ height: '100%', overflow: 'auto', padding: 16 }}
                  >
                    {lyrics.length > 0 ? (
                      <Stack spacing={2}>
                        {lyrics.map((line, index) => (
                          <motion.div
                            key={index}
                            animate={{
                              scale: index === currentLyricIndex ? 1.05 : 1,
                              opacity: index === currentLyricIndex ? 1 : 0.7,
                            }}
                            transition={premiumSpringConfig.gentle}
                          >
                            <Typography
                              variant="body1"
                              sx={{ 
                                textAlign: 'center',
                                lineHeight: 1.8,
                                fontSize: '1.1rem',
                                color: index === currentLyricIndex ? extractedColors.dominant : 'rgba(255,255,255,0.8)',
                                fontWeight: index === currentLyricIndex ? 600 : 400,
                                textShadow: index === currentLyricIndex ? `0 2px 8px ${extractedColors.dominant}60` : 'none',
                                cursor: 'pointer'
                              }}
                              onClick={() => {
                                // Seek to lyric timing if available
                                const lyricTime = index * (duration / lyrics.length);
                                onSeek(lyricTime);
                              }}
                            >
                              {line}
                            </Typography>
                          </motion.div>
                        ))}
                      </Stack>
                    ) : (
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                        <Typography variant="body1" color="rgba(255,255,255,0.5)">
                          No lyrics available
                        </Typography>
                      </Box>
                    )}
                  </motion.div>
                )}

                {/* Queue Tab */}
                {activeTab === 1 && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={premiumSpringConfig.gentle}
                    style={{ height: '100%', overflow: 'auto' }}
                  >
                    <List dense>
                      {queue.map((item, index) => (
                        <motion.div
                          key={item.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <ListItem
                            component="button"
                            onClick={() => onQueueItemSelect?.(index)}
                            sx={{
                              borderLeft: index === queueIndex ? `4px solid ${extractedColors.dominant}` : 'none',
                              backgroundColor: index === queueIndex ? `${extractedColors.dominant}20` : 'transparent',
                              '&:hover': {
                                backgroundColor: `${extractedColors.dominant}10`
                              },
                              borderRadius: 1,
                              mb: 0.5
                            }}
                          >
                            <ListItemAvatar>
                              <Avatar
                                src={item.track.artwork}
                                alt={`${item.track.title} artwork`}
                                variant="rounded"
                                sx={{ width: 48, height: 48 }}
                              />
                            </ListItemAvatar>
                            <ListItemText
                              primary={
                                <Typography 
                                  color={index === queueIndex ? extractedColors.dominant : 'white'}
                                  fontWeight={index === queueIndex ? 600 : 400}
                                  noWrap
                                >
                                  {item.track.title}
                                </Typography>
                              }
                              secondary={
                                <Typography 
                                  color="rgba(255,255,255,0.7)" 
                                  variant="body2" 
                                  noWrap
                                >
                                  {item.track.artist}
                                </Typography>
                              }
                            />
                          </ListItem>
                        </motion.div>
                      ))}
                    </List>
                  </motion.div>
                )}

                {/* Visualizer Tab */}
                {activeTab === 2 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={premiumSpringConfig.gentle}
                    style={{ 
                      height: '100%', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      background: 'radial-gradient(circle, rgba(0,0,0,0.3), rgba(0,0,0,0.8))'
                    }}
                  >
                    <AudioVisualizer 
                      isPlaying={isPlaying} 
                      height={250} 
                      width={600}
                      barCount={64}
                      color={extractedColors.dominant}
                      style="bars"
                    />
                  </motion.div>
                )}
              </Box>
            </GlassmorphicBox>
          </motion.div>
        )}
      </Box>
    </motion.div>
  );
};

export default PremiumNowPlayingView;