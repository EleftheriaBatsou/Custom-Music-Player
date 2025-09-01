// Now Playing Fullscreen View - FRD REQ-NOW-001
import React, { useState } from 'react';
import {
  Box,
  Paper,
  IconButton,
  Typography,
  Slider,
  Avatar,
  Stack,
  Tooltip,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Fab,
  Collapse,
  useTheme,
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
} from '@mui/icons-material';
import type { Track, QueueItem } from '../../types';
import { AudioVisualizer } from './AudioVisualizer';

interface NowPlayingViewProps {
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
  onLikeToggle?: () => void;
  onClose?: () => void;
  onQueueItemSelect?: (index: number) => void;
}

export const NowPlayingView: React.FC<NowPlayingViewProps> = ({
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
  onLikeToggle = () => {},
  onClose = () => {},
  onQueueItemSelect = () => {},
}) => {
  const theme = useTheme();
  const [isDragging, setIsDragging] = useState(false);
  const [dragTime, setDragTime] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [showVisualizer, setShowVisualizer] = useState(true);

  // Format time for display
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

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

  const handlePlay = () => onPlay?.();
  const handlePause = () => onPause?.();
  const handlePrevious = () => onPrevious?.();
  const handleNext = () => onNext?.();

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

  if (!currentTrack) {
    return (
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'background.default',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1400,
        }}
      >
        <Stack spacing={2} alignItems="center">
          <EqualizerIcon sx={{ fontSize: 80, color: 'text.secondary' }} />
          <Typography variant="h5" color="text.secondary">
            No track playing
          </Typography>
          <Fab onClick={onClose} aria-label="Close now playing view">
            <CloseIcon />
          </Fab>
        </Stack>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'background.default',
        backgroundImage: currentTrack.artwork ? 
          `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url(${currentTrack.artwork})` : 
          'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1400,
        overflow: 'hidden',
      }}
    >
      {/* Header with close button */}
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" color="white">
          Now Playing
        </Typography>
        <IconButton onClick={onClose} sx={{ color: 'white' }} aria-label="Close now playing view">
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Main Content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', px: 3, pb: 3 }}>
        {/* Album Artwork */}
        <Box sx={{ position: 'relative', mb: 4 }}>
          <Avatar
            src={currentTrack.artwork}
            alt={`${currentTrack.title} artwork`}
            sx={{ 
              width: { xs: 280, sm: 320, md: 400 }, 
              height: { xs: 280, sm: 320, md: 400 },
              borderRadius: 2,
              boxShadow: 3,
            }}
            variant="rounded"
          />
          
          {/* Like Button Overlay */}
          <Fab
            onClick={onLikeToggle}
            size="small"
            sx={{
              position: 'absolute',
              top: 16,
              right: 16,
              backgroundColor: isLiked ? 'error.main' : 'rgba(255,255,255,0.2)',
              color: isLiked ? 'white' : 'white',
              '&:hover': {
                backgroundColor: isLiked ? 'error.dark' : 'rgba(255,255,255,0.3)',
              },
            }}
            aria-label={isLiked ? 'Unlike track' : 'Like track'}
          >
            {isLiked ? <LikeIcon /> : <UnlikeIcon />}
          </Fab>

          {/* Audio Visualizer Overlay */}
          <Collapse in={showVisualizer && isPlaying}>
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: 60,
                borderRadius: '0 0 8px 8px',
                overflow: 'hidden',
              }}
            >
              <AudioVisualizer isPlaying={isPlaying} />
            </Box>
          </Collapse>
        </Box>

        {/* Track Information */}
        <Box sx={{ textAlign: 'center', mb: 3, maxWidth: '100%' }}>
          <Typography
            variant="h4"
            color="white"
            gutterBottom
            noWrap
            sx={{ 
              fontWeight: 600,
              fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' },
              textShadow: '0 2px 4px rgba(0,0,0,0.5)',
            }}
          >
            {currentTrack.title}
          </Typography>
          <Typography
            variant="h6"
            color="rgba(255,255,255,0.8)"
            noWrap
            sx={{ 
              fontSize: { xs: '1rem', sm: '1.25rem' },
              textShadow: '0 1px 2px rgba(0,0,0,0.5)',
            }}
          >
            {currentTrack.artist}
          </Typography>
          {currentTrack.album && (
            <Typography
              variant="body1"
              color="rgba(255,255,255,0.6)"
              noWrap
              sx={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}
            >
              {currentTrack.album}
            </Typography>
          )}
        </Box>

        {/* Progress Bar */}
        <Box sx={{ width: '100%', maxWidth: 600, mb: 3 }}>
          <Slider
            value={isDragging ? dragTime : currentTime}
            max={duration}
            onChange={handleProgressChange}
            onChangeCommitted={handleProgressCommit}
            aria-label="Track progress"
            sx={{
              color: 'white',
              '& .MuiSlider-thumb': {
                width: 16,
                height: 16,
                backgroundColor: 'white',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                '&:hover, &.Mui-focusVisible': {
                  boxShadow: '0px 0px 0px 12px rgba(255, 255, 255, 0.16)',
                },
              },
              '& .MuiSlider-track': {
                height: 6,
                backgroundColor: 'white',
              },
              '& .MuiSlider-rail': {
                height: 6,
                backgroundColor: 'rgba(255,255,255,0.3)',
              },
            }}
          />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
            <Typography variant="caption" color="rgba(255,255,255,0.8)">
              {formatTime(isDragging ? dragTime : currentTime)}
            </Typography>
            <Typography variant="caption" color="rgba(255,255,255,0.8)">
              {formatTime(duration)}
            </Typography>
          </Box>
        </Box>

        {/* Main Controls */}
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 4 }}>
          <Tooltip title={`Shuffle ${shuffle ? 'on' : 'off'}`}>
            <IconButton
              onClick={onShuffleToggle}
              sx={{ 
                color: shuffle ? theme.palette.primary.main : 'rgba(255,255,255,0.8)',
                fontSize: '1.5rem',
              }}
              aria-label={`Turn shuffle ${shuffle ? 'off' : 'on'}`}
            >
              <ShuffleIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Previous track">
            <IconButton
              onClick={handlePrevious}
              sx={{ color: 'white', fontSize: '2rem' }}
              aria-label="Previous track"
            >
              <PreviousIcon fontSize="large" />
            </IconButton>
          </Tooltip>

          <Tooltip title={isPlaying ? 'Pause' : 'Play'}>
            <Fab
              onClick={isPlaying ? handlePause : handlePlay}
              color="primary"
              size="large"
              aria-label={isPlaying ? 'Pause' : 'Play'}
              sx={{
                width: 80,
                height: 80,
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
              }}
            >
              {isPlaying ? <PauseIcon sx={{ fontSize: '2.5rem' }} /> : <PlayIcon sx={{ fontSize: '2.5rem' }} />}
            </Fab>
          </Tooltip>

          <Tooltip title="Next track">
            <IconButton
              onClick={handleNext}
              sx={{ color: 'white', fontSize: '2rem' }}
              aria-label="Next track"
            >
              <NextIcon fontSize="large" />
            </IconButton>
          </Tooltip>

          <Tooltip title={`Repeat ${repeat}`}>
            <IconButton
              onClick={handleRepeatClick}
              sx={{ 
                color: repeat !== 'none' ? theme.palette.primary.main : 'rgba(255,255,255,0.8)',
                fontSize: '1.5rem',
              }}
              aria-label={`Repeat mode: ${repeat}`}
            >
              {getRepeatIcon()}
            </IconButton>
          </Tooltip>
        </Stack>

        {/* Volume Control */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%', maxWidth: 400, mb: 3 }}>
          <Tooltip title={isMuted ? 'Unmute' : 'Mute'}>
            <IconButton
              onClick={onMute}
              sx={{ color: 'white' }}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <MuteIcon /> : <VolumeIcon />}
            </IconButton>
          </Tooltip>
          
          <Slider
            value={isMuted ? 0 : volume * 100}
            onChange={handleVolumeChange}
            aria-label="Volume"
            disabled={isMuted}
            sx={{
              color: 'white',
              '& .MuiSlider-thumb': {
                backgroundColor: 'white',
                '&:hover, &.Mui-focusVisible': {
                  boxShadow: '0px 0px 0px 8px rgba(255, 255, 255, 0.16)',
                },
              },
              '& .MuiSlider-track': {
                backgroundColor: 'white',
              },
              '& .MuiSlider-rail': {
                backgroundColor: 'rgba(255,255,255,0.3)',
              },
            }}
          />
        </Box>

        {/* Tabs for Lyrics/Queue/Visualizer */}
        <Paper sx={{ width: '100%', maxWidth: 600, maxHeight: 300, overflow: 'hidden' }}>
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => setActiveTab(newValue)}
            variant="fullWidth"
          >
            <Tab icon={<LyricsIcon />} label="Lyrics" />
            <Tab icon={<QueueIcon />} label="Queue" />
            <Tab icon={<EqualizerIcon />} label="Visualizer" />
          </Tabs>

          {/* Lyrics Tab */}
          {activeTab === 0 && (
            <Box sx={{ p: 2, height: 240, overflow: 'auto' }}>
              {lyrics.length > 0 ? (
                <Stack spacing={1}>
                  {lyrics.map((line, index) => (
                    <Typography
                      key={index}
                      variant="body2"
                      color="text.secondary"
                      sx={{ 
                        textAlign: 'center',
                        lineHeight: 1.6,
                        fontSize: '1rem',
                      }}
                    >
                      {line}
                    </Typography>
                  ))}
                </Stack>
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <Typography variant="body2" color="text.secondary">
                    No lyrics available
                  </Typography>
                </Box>
              )}
            </Box>
          )}

          {/* Queue Tab */}
          {activeTab === 1 && (
            <Box sx={{ height: 240, overflow: 'auto' }}>
              <List dense>
                {queue.map((item, index) => (
                  <ListItem
                    key={item.id}
                    component="button"
                    onClick={() => onQueueItemSelect?.(index)}
                    sx={{
                      borderLeft: index === queueIndex ? 3 : 0,
                      borderColor: 'primary.main',
                      backgroundColor: index === queueIndex ? 'action.selected' : 'transparent',
                    }}
                  >
                    <ListItemAvatar>
                      <Avatar
                        src={item.track.artwork}
                        alt={`${item.track.title} artwork`}
                        variant="rounded"
                        sx={{ width: 40, height: 40 }}
                      />
                    </ListItemAvatar>
                    <ListItemText
                      primary={item.track.title}
                      secondary={item.track.artist}
                      primaryTypographyProps={{ noWrap: true }}
                      secondaryTypographyProps={{ noWrap: true }}
                    />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          {/* Visualizer Tab */}
          {activeTab === 2 && (
            <Box sx={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AudioVisualizer isPlaying={isPlaying} height={200} />
            </Box>
          )}
        </Paper>
      </Box>
    </Box>
  );
};