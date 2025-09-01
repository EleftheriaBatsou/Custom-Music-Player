// Premium Music Player Interface with Advanced Animations
import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Box,
  IconButton,
  Typography,
  Slider,
  Avatar,
  Stack,
  Menu,
  MenuItem,
  ListItemText,
  Fab,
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

interface PremiumPlayerBarProps {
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

export const PremiumPlayerBar: React.FC<PremiumPlayerBarProps> = ({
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
  const [extractedColors, setExtractedColors] = useState({ 
    dominant: '#2196f3', 
    gradient: 'linear-gradient(135deg, #2196f3, #1976d2)', 
    isDark: true 
  });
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

  // Progress bar handlers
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

  // Volume control handlers
  const handleVolumeChange = (_: Event, value: number | number[]) => {
    const vol = Array.isArray(value) ? value[0] : value;
    onVolumeChange(vol / 100);
  };

  // Playback speed control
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

            {/* Premium Progress Bar with Waveform */}
            <Box 
              ref={progressBarRef}
              sx={{ 
                width: '100%', 
                maxWidth: 500, 
                display: 'flex', 
                alignItems: 'center', 
                gap: 1,
                position: 'relative'
              }}
            >
              <Typography 
                variant="caption" 
                sx={{ 
                  minWidth: 40,
                  color: 'rgba(255,255,255,0.9)',
                  fontWeight: 600,
                  textShadow: '0 1px 4px rgba(0,0,0,0.3)'
                }}
              >
                {formatTime(isDragging ? dragTime : currentTime)}
              </Typography>
              
              <Box sx={{ position: 'relative', flex: 1 }}>
                {/* Background waveform visualization */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: 0,
                    right: 0,
                    height: 20,
                    transform: 'translateY(-50%)',
                    opacity: 0.3,
                    borderRadius: 2,
                    overflow: 'hidden'
                  }}
                >
                  <WaveformVisualizer
                    audioData={audioData}
                    color="rgba(255,255,255,0.4)"
                    height={20}
                    isPlaying={isPlaying}
                  />
                </Box>
                
                {/* Premium Slider */}
                <Slider
                  value={isDragging ? dragTime : currentTime}
                  max={duration}
                  onChange={handleProgressChange}
                  onChangeCommitted={handleProgressCommit}
                  aria-label="Track progress"
                  sx={{
                    color: 'white',
                    zIndex: 2,
                    '& .MuiSlider-thumb': {
                      width: 16,
                      height: 16,
                      backgroundColor: 'white',
                      border: `3px solid ${extractedColors.dominant}`,
                      boxShadow: `0 0 20px ${extractedColors.dominant}60`,
                      '&:hover, &.Mui-focusVisible': {
                        boxShadow: `0 0 25px ${extractedColors.dominant}80`,
                        transform: 'scale(1.2)'
                      },
                      '&::before': {
                        boxShadow: 'none'
                      }
                    },
                    '& .MuiSlider-track': {
                      height: 6,
                      backgroundColor: 'white',
                      border: 'none',
                      borderRadius: 3
                    },
                    '& .MuiSlider-rail': {
                      height: 6,
                      backgroundColor: 'rgba(255,255,255,0.3)',
                      borderRadius: 3
                    },
                  }}
                />
              </Box>
              
              <Typography 
                variant="caption" 
                sx={{ 
                  minWidth: 40,
                  color: 'rgba(255,255,255,0.9)',
                  fontWeight: 600,
                  textShadow: '0 1px 4px rgba(0,0,0,0.3)'
                }}
              >
                {formatTime(duration)}
              </Typography>
            </Box>
          </Box>

          {/* Premium Volume and Additional Controls */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: isMobile ? 0 : 1, justifyContent: 'flex-end' }}>
            {!isMobile && (
              <>
                {/* Lyrics Toggle */}
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <PremiumTooltip content="Show Lyrics">
                    <RippleEffect>
                      <IconButton
                        onClick={() => setShowLyrics(!showLyrics)}
                        aria-label="Toggle lyrics"
                        size="small"
                        sx={{ 
                          color: showLyrics ? '#e91e63' : 'rgba(255,255,255,0.7)',
                          transition: 'all 0.3s ease'
                        }}
                      >
                        <LyricsIcon />
                      </IconButton>
                    </RippleEffect>
                  </PremiumTooltip>
                </motion.div>

                {/* Equalizer Toggle */}
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <PremiumTooltip content="Equalizer">
                    <RippleEffect>
                      <IconButton
                        onClick={() => setShowEqualizer(true)}
                        aria-label="Open equalizer"
                        size="small"
                        sx={{ 
                          color: 'rgba(255,255,255,0.7)',
                          transition: 'all 0.3s ease'
                        }}
                      >
                        <EqualizerIcon />
                      </IconButton>
                    </RippleEffect>
                  </PremiumTooltip>
                </motion.div>

                {/* Premium Playback Speed Control */}
                <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                  <PremiumTooltip content="Playback Speed">
                    <RippleEffect>
                      <IconButton
                        onClick={handleSpeedMenuOpen}
                        aria-label="Playback speed"
                        size="small"
                        sx={{ color: 'rgba(255,255,255,0.7)' }}
                      >
                        <SpeedIcon />
                      </IconButton>
                    </RippleEffect>
                  </PremiumTooltip>
                </motion.div>

                <Menu
                  anchorEl={speedMenuAnchor}
                  open={Boolean(speedMenuAnchor)}
                  onClose={handleSpeedMenuClose}
                  PaperProps={{
                    sx: {
                      background: 'rgba(0,0,0,0.8)',
                      backdropFilter: 'blur(20px)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: 2
                    }
                  }}
                >
                  {speedOptions.map(speed => (
                    <MenuItem
                      key={speed}
                      onClick={() => handleSpeedSelect(speed)}
                      selected={speed === playbackSpeed}
                      sx={{
                        color: 'white',
                        '&.Mui-selected': {
                          backgroundColor: `${extractedColors.dominant}30`
                        }
                      }}
                    >
                      <ListItemText>{speed}x</ListItemText>
                    </MenuItem>
                  ))}
                </Menu>

                {/* Premium Volume Control */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 120 }}>
                  <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                    <PremiumTooltip content={isMuted ? 'Unmute' : 'Mute'}>
                      <RippleEffect>
                        <IconButton
                          onClick={() => { onMute(); triggerHaptic(); }}
                          size="small"
                          aria-label={isMuted ? 'Unmute' : 'Mute'}
                          sx={{ color: 'white' }}
                        >
                          {isMuted ? <MuteIcon /> : <VolumeIcon />}
                        </IconButton>
                      </RippleEffect>
                    </PremiumTooltip>
                  </motion.div>
                  
                  <Slider
                    value={isMuted ? 0 : volume * 100}
                    onChange={handleVolumeChange}
                    aria-label="Volume"
                    sx={{ 
                      width: 80,
                      color: 'white',
                      '& .MuiSlider-thumb': {
                        backgroundColor: 'white',
                        border: `2px solid ${extractedColors.dominant}`,
                        '&:hover': {
                          boxShadow: `0 0 15px ${extractedColors.dominant}60`,
                        }
                      },
                      '& .MuiSlider-track': {
                        backgroundColor: 'white'
                      },
                      '& .MuiSlider-rail': {
                        backgroundColor: 'rgba(255,255,255,0.3)'
                      }
                    }}
                    disabled={isMuted}
                  />
                </Box>
              </>
            )}

            {/* Queue Toggle */}
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <PremiumTooltip content="Show Queue">
                <RippleEffect>
                  <IconButton
                    onClick={() => { onQueueToggle(); triggerHaptic(); }}
                    aria-label="Show queue"
                    size="small"
                    sx={{ color: 'rgba(255,255,255,0.7)' }}
                  >
                    <QueueIcon />
                  </IconButton>
                </RippleEffect>
              </PremiumTooltip>
            </motion.div>

            {/* Fullscreen Toggle */}
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <PremiumTooltip content="Now Playing View">
                <RippleEffect>
                  <IconButton
                    onClick={() => { onFullscreenToggle(); triggerHaptic(); }}
                    aria-label="Open now playing view"
                    size="small"
                    sx={{ color: 'rgba(255,255,255,0.7)' }}
                  >
                    <FullscreenIcon />
                  </IconButton>
                </RippleEffect>
              </PremiumTooltip>
            </motion.div>
          </Box>
        </Box>
      </motion.div>

      {/* Premium Equalizer Modal */}
      <PremiumEqualizer
        isOpen={showEqualizer}
        onClose={() => setShowEqualizer(false)}
        onEqChange={onEqChange}
        color={extractedColors.dominant}
      />
    </>
  );
};

export default PremiumPlayerBar;