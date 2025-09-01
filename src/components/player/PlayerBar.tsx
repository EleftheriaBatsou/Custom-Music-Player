// Premium Music Player Interface with Advanced Animations
import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Box,
  Paper,
  IconButton,
  Typography,
  Slider,
  Avatar,
  Stack,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Fab,
  Collapse,
  useTheme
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
  QueueMusic as QueueIcon,
  Fullscreen as FullscreenIcon,
  Speed as SpeedIcon,
  GraphicEq as EqualizerIcon,
  Lyrics as LyricsIcon,
  Favorite as HeartIcon,
  FavoriteBorder as HeartOutlineIcon
} from '@mui/icons-material';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { zIndexTokens } from '../../styles/theme';
import { useBreakpoint } from '../ui';
import type { Track } from '../../types';
import { 
  GlassmorphicBox, 
  RippleEffect, 
  useMagneticHover, 
  WaveformVisualizer, 
  PremiumTooltip,
  premiumSpringConfig,
  LiquidTransition
} from '../animations/PremiumAnimations';
import { extractColorsWithCache } from '../../utils/colorExtraction';
import { PremiumEqualizer } from './PremiumEqualizer';

interface PlayerBarProps {
  currentTrack?: Track | null;
  isPlaying?: boolean;
  volume?: number;
  isMuted?: boolean;
  currentTime?: number;
  duration?: number;
  shuffle?: boolean;
  repeat?: 'none' | 'one' | 'all';
  playbackSpeed?: number;
  audioData?: Uint8Array;
  lyrics?: string[];
  currentLyricIndex?: number;
  isLiked?: boolean;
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
  onQueueToggle?: () => void;
  onFullscreenToggle?: () => void;
  onLikeToggle?: () => void;
  onEqChange?: (bands: number[]) => void;
}

export const PlayerBar: React.FC<PlayerBarProps> = ({
  currentTrack = null,
  isPlaying = false,
  volume = 0.8,
  isMuted = false,
  currentTime = 0,
  duration = 0,
  shuffle = false,
  repeat = 'none',
  playbackSpeed = 1,
  audioData,
  lyrics = [],
  currentLyricIndex = -1,
  isLiked = false,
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
  onQueueToggle = () => {},
  onFullscreenToggle = () => {},
  onLikeToggle = () => {},
  onEqChange = () => {},
}) => {
  const theme = useTheme();
  const { isMobile } = useBreakpoint();
  const [isDragging, setIsDragging] = useState(false);
  const [dragTime, setDragTime] = useState(0);
  const [speedMenuAnchor, setSpeedMenuAnchor] = useState<null | HTMLElement>(null);
  const [showEqualizer, setShowEqualizer] = useState(false);
  const [showLyrics, setShowLyrics] = useState(false);
  const [extractedColors, setExtractedColors] = useState({ dominant: '#2196f3', gradient: 'linear-gradient(135deg, #2196f3, #1976d2)', isDark: true });
  const [isHovered, setIsHovered] = useState(false);
  
  const playButtonMagnetic = useMagneticHover(0.4);
  const trackInfoControls = useAnimation();
  const progressBarRef = useRef<HTMLDivElement>(null);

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
        .then(setExtractedColors)
        .catch(() => {
          setExtractedColors({
            dominant: '#2196f3',
            gradient: 'linear-gradient(135deg, #2196f3, #1976d2)',
            isDark: true
          });
        });
    }
  }, [currentTrack?.artwork]);

  // Animate track info when track changes
  useEffect(() => {
    if (currentTrack) {
      trackInfoControls.start({
        opacity: [0, 1],
        x: [-20, 0],
        transition: { duration: 0.6, ease: 'easeOut' }
      });
    }
  }, [currentTrack, trackInfoControls]);

  // Get current lyric for preview
  const currentLyric = useMemo(() => {
    if (currentLyricIndex >= 0 && lyrics[currentLyricIndex]) {
      return lyrics[currentLyricIndex];
    }
    return null;
  }, [lyrics, currentLyricIndex]);

  // Haptic feedback simulation
  const triggerHaptic = () => {
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }
  };

  // Progress bar handlers (FRD REQ-PLAYER-003: Precise seeking)
  const handleProgressChange = (_: Event | React.SyntheticEvent, value: number | number[]) => {
    const time = Array.isArray(value) ? value[0] : value;
    setDragTime(time);
    setIsDragging(true);
  };

  const handleProgressCommit = (_: Event | React.SyntheticEvent, value: number | number[]) => {
    const time = Array.isArray(value) ? value[0] : value;
    onSeek(time);
    setIsDragging(false);
  };

  // Volume control handlers (FRD REQ-PLAYER-002)
  const handleVolumeChange = (_: Event, value: number | number[]) => {
    const vol = Array.isArray(value) ? value[0] : value;
    onVolumeChange(vol / 100);
  };

  // Playback speed control (FRD REQ-PLAYER-004: 0.5x - 2.0x)
  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2];
  
  const handleSpeedMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setSpeedMenuAnchor(event.currentTarget);
  };

  const handleSpeedMenuClose = () => {
    setSpeedMenuAnchor(null);
  };

  const handleSpeedSelect = (speed: number) => {
    onSpeedChange(speed);
    handleSpeedMenuClose();
  };

  // Repeat mode cycling
  const handleRepeatClick = () => {
    const modes: Array<'none' | 'one' | 'all'> = ['none', 'all', 'one'];
    const currentIndex = modes.indexOf(repeat);
    const nextIndex = (currentIndex + 1) % modes.length;
    onRepeatToggle();
  };

  const getRepeatIcon = () => {
    switch (repeat) {
      case 'one': return <RepeatOneIcon />;
      case 'all': return <RepeatIcon />;
      default: return <RepeatIcon />;
    }
  };

  if (!currentTrack) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={premiumSpringConfig.gentle}
      >
        <GlassmorphicBox
          component="aside"
          id="player-controls"
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            height: 90,
            zIndex: zIndexTokens.player,
            borderRadius: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            px: 2,
            background: 'rgba(0,0,0,0.8)',
          }}
          role="region"
          aria-label="Media player controls"
        >
          <Typography variant="body2" color="rgba(255,255,255,0.7)">
            No track selected
          </Typography>
        </GlassmorphicBox>
      </motion.div>
    );
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        transition={premiumSpringConfig.gentle}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Box
          component="aside"
          id="player-controls"
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            height: 90,
            zIndex: zIndexTokens.player,
            background: extractedColors.gradient,
            backdropFilter: 'blur(20px)',
            borderRadius: 0,
            display: 'flex',
            alignItems: 'center',
            px: 2,
            gap: 2,
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '1px',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)'
            }
          }}
          role="region"
          aria-label="Media player controls"
        >
          {/* Waveform Background */}
          <Box
            sx={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '40px',
              opacity: 0.3,
              zIndex: -1
            }}
          >
            <WaveformVisualizer
              audioData={audioData}
              color="rgba(255,255,255,0.5)"
              height={40}
              isPlaying={isPlaying}
            />
          </Box>
          {/* Track Info Section */}
          <motion.div
            animate={trackInfoControls}
            style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0, flex: isMobile ? 0 : 1 }}
          >
            <LiquidTransition trigger={isPlaying} className="artwork-container">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={premiumSpringConfig.gentle}
              >
                <RippleEffect>
                  <Avatar
                    src={currentTrack.artwork}
                    alt={`${currentTrack.title} artwork`}
                    sx={{ 
                      width: 56, 
                      height: 56, 
                      borderRadius: 2,
                      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                      cursor: 'pointer',
                      border: '2px solid rgba(255,255,255,0.2)'
                    }}
                    variant="rounded"
                    onClick={onFullscreenToggle}
                  />
                </RippleEffect>
              </motion.div>
            </LiquidTransition>
            
            {!isMobile && (
              <Box sx={{ minWidth: 0, maxWidth: 200, color: 'white' }}>
                <PremiumTooltip content="Open Now Playing">
                  <Typography
                    variant="body2"
                    noWrap
                    sx={{ 
                      fontWeight: 600, 
                      cursor: 'pointer',
                      color: 'white',
                      textShadow: '0 2px 8px rgba(0,0,0,0.3)',
                      '&:hover': {
                        textShadow: '0 2px 12px rgba(255,255,255,0.3)'
                      }
                    }}
                    onClick={onFullscreenToggle}
                    title={currentTrack.title}
                  >
                    {currentTrack.title}
                  </Typography>
                </PremiumTooltip>
                <Typography
                  variant="caption"
                  sx={{ 
                    color: 'rgba(255,255,255,0.8)',
                    textShadow: '0 1px 4px rgba(0,0,0,0.3)'
                  }}
                  noWrap
                  title={currentTrack.artist}
                >
                  {currentTrack.artist}
                </Typography>
                
                {/* Like Button */}
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  style={{ display: 'inline-block', marginLeft: 8 }}
                >
                  <IconButton
                    size="small"
                    onClick={() => { onLikeToggle(); triggerHaptic(); }}
                    sx={{ 
                      color: isLiked ? '#ff1744' : 'rgba(255,255,255,0.7)',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        color: '#ff1744',
                        transform: 'scale(1.1)'
                      }
                    }}
                  >
                    {isLiked ? <HeartIcon /> : <HeartOutlineIcon />}
                  </IconButton>
                </motion.div>
              </Box>
            )}
            
            {/* Floating Lyrics Preview */}
            <AnimatePresence>
              {currentLyric && isHovered && !isMobile && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.8 }}
                  transition={premiumSpringConfig.gentle}
                  style={{
                    position: 'absolute',
                    top: -60,
                    left: 80,
                    zIndex: 1000
                  }}
                >
                  <GlassmorphicBox
                    sx={{
                      px: 2,
                      py: 1,
                      maxWidth: 300,
                      color: 'white',
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      textAlign: 'center'
                    }}
                  >
                    {currentLyric}
                  </GlassmorphicBox>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Main Player Controls Section */}
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            flex: 2,
            minWidth: 0,
          }}>
            {/* Control Buttons with Premium Interactions */}
            <Stack direction="row" spacing={1} alignItems="center">
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <PremiumTooltip content={`Shuffle ${shuffle ? 'ON' : 'OFF'}`}>
                  <RippleEffect>
                    <IconButton
                      onClick={() => { onShuffleToggle(); triggerHaptic(); }}
                      sx={{ 
                        color: shuffle ? '#4caf50' : 'rgba(255,255,255,0.7)',
                        transition: 'all 0.3s ease'
                      }}
                      aria-label={`Turn shuffle ${shuffle ? 'off' : 'on'}`}
                    >
                      <ShuffleIcon />
                    </IconButton>
                  </RippleEffect>
                </PremiumTooltip>
              </motion.div>

              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <PremiumTooltip content="Previous Track">
                  <RippleEffect>
                    <IconButton
                      onClick={() => { onPrevious(); triggerHaptic(); }}
                      aria-label="Previous track"
                      size="large"
                      sx={{ color: 'white' }}
                    >
                      <PreviousIcon />
                    </IconButton>
                  </RippleEffect>
                </PremiumTooltip>
              </motion.div>

              <motion.div
                {...playButtonMagnetic}
                animate={playButtonMagnetic.controls}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <PremiumTooltip content={isPlaying ? 'Pause' : 'Play'}>
                  <RippleEffect color={extractedColors.dominant}>
                    <Fab
                      onClick={() => { 
                        isPlaying ? onPause() : onPlay(); 
                        triggerHaptic(); 
                      }}
                      size="large"
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                      sx={{
                        width: 56,
                        height: 56,
                        background: 'rgba(255,255,255,0.9)',
                        color: extractedColors.dominant,
                        boxShadow: `0 8px 32px ${extractedColors.dominant}40`,
                        '&:hover': {
                          background: 'rgba(255,255,255,1)',
                          boxShadow: `0 12px 40px ${extractedColors.dominant}60`,
                        },
                      }}
                    >
                      <motion.div
                        animate={{ rotate: isPlaying ? 360 : 0 }}
                        transition={{ duration: 20, repeat: isPlaying ? Infinity : 0, ease: 'linear' }}
                      >
                        {isPlaying ? <PauseIcon sx={{ fontSize: 32 }} /> : <PlayIcon sx={{ fontSize: 32 }} />}
                      </motion.div>
                    </Fab>
                  </RippleEffect>
                </PremiumTooltip>
              </motion.div>

              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <PremiumTooltip content="Next Track">
                  <RippleEffect>
                    <IconButton
                      onClick={() => { onNext(); triggerHaptic(); }}
                      aria-label="Next track"
                      size="large"
                      sx={{ color: 'white' }}
                    >
                      <NextIcon />
                    </IconButton>
                  </RippleEffect>
                </PremiumTooltip>
              </motion.div>

              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <PremiumTooltip content={`Repeat: ${repeat.toUpperCase()}`}>
                  <RippleEffect>
                    <IconButton
                      onClick={() => { handleRepeatClick(); triggerHaptic(); }}
                      sx={{ 
                        color: repeat !== 'none' ? '#ff9800' : 'rgba(255,255,255,0.7)',
                        transition: 'all 0.3s ease'
                      }}
                      aria-label={`Repeat mode: ${repeat}`}
                    >
                      {getRepeatIcon()}
                    </IconButton>
                  </RippleEffect>
                </PremiumTooltip>
              </motion.div>
            </Stack>

        {/* Progress Bar (FRD REQ-PLAYER-003) */}
        <Box sx={{ width: '100%', maxWidth: 500, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ minWidth: 40 }}>
            {formatTime(isDragging ? dragTime : currentTime)}
          </Typography>
          
          <Slider
            value={isDragging ? dragTime : currentTime}
            max={duration}
            onChange={handleProgressChange}
            onChangeCommitted={handleProgressCommit}
            aria-label="Track progress"
            sx={{
              color: 'primary.main',
              '& .MuiSlider-thumb': {
                width: 12,
                height: 12,
                '&:hover, &.Mui-focusVisible': {
                  boxShadow: '0px 0px 0px 8px rgba(33, 150, 243, 0.16)',
                },
              },
              '& .MuiSlider-track': {
                height: 4,
              },
              '& .MuiSlider-rail': {
                height: 4,
              },
            }}
          />
          
          <Typography variant="caption" color="text.secondary" sx={{ minWidth: 40 }}>
            {formatTime(duration)}
          </Typography>
        </Box>
      </Box>

      {/* Volume and Additional Controls */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: isMobile ? 0 : 1, justifyContent: 'flex-end' }}>
        {!isMobile && (
          <>
            {/* Playback Speed Control (FRD REQ-PLAYER-004) */}
            <Tooltip title="Playback speed">
              <IconButton
                onClick={handleSpeedMenuOpen}
                aria-label="Playback speed"
                size="small"
              >
                <SpeedIcon />
              </IconButton>
            </Tooltip>

            <Menu
              anchorEl={speedMenuAnchor}
              open={Boolean(speedMenuAnchor)}
              onClose={handleSpeedMenuClose}
            >
              {speedOptions.map(speed => (
                <MenuItem
                  key={speed}
                  onClick={() => handleSpeedSelect(speed)}
                  selected={speed === playbackSpeed}
                >
                  <ListItemText>{speed}x</ListItemText>
                </MenuItem>
              ))}
            </Menu>

            {/* Volume Control (FRD REQ-PLAYER-002) */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 120 }}>
              <Tooltip title={isMuted ? 'Unmute' : 'Mute'}>
                <IconButton
                  onClick={onMute}
                  size="small"
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted ? <MuteIcon /> : <VolumeIcon />}
                </IconButton>
              </Tooltip>
              
              <Slider
                value={isMuted ? 0 : volume * 100}
                onChange={handleVolumeChange}
                aria-label="Volume"
                sx={{ width: 80 }}
                disabled={isMuted}
              />
            </Box>
          </>
        )}

        {/* Queue Toggle */}
        <Tooltip title="Show queue">
          <IconButton
            onClick={onQueueToggle}
            aria-label="Show queue"
            size="small"
          >
            <QueueIcon />
          </IconButton>
        </Tooltip>

        {/* Fullscreen Toggle (FRD REQ-NOW-001) */}
        <Tooltip title="Now playing view">
          <IconButton
            onClick={onFullscreenToggle}
            aria-label="Open now playing view"
            size="small"
          >
            <FullscreenIcon />
          </IconButton>
        </Tooltip>
      </Box>
      </Box>
      </motion.div>
    </>
  );
};