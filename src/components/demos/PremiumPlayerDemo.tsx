// Premium Player Demo Component
import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Stack, Chip, Paper } from '@mui/material';
import { motion } from 'framer-motion';
import { PremiumPlayerBar, PremiumNowPlayingView } from '../player';
import { premiumSpringConfig } from '../animations';
import type { Track, QueueItem } from '../../types';

// Mock data for demonstration
const mockTrack: Track = {
  id: 'demo-track-1',
  title: 'Midnight Dreams',
  artist: 'Luna Soundscape',
  album: 'Ethereal Nights',
  duration: 234,
  artwork: 'https://picsum.photos/400/400?random=1',
  source: 'demo',
  metadata: {
    bitrate: '320kbps',
    sampleRate: '44.1kHz',
    format: 'MP3'
  }
};

const mockQueue: QueueItem[] = [
  {
    id: 'queue-1',
    track: mockTrack,
    addedAt: new Date(),
    addedBy: 'user'
  },
  {
    id: 'queue-2',
    track: {
      ...mockTrack,
      id: 'demo-track-2',
      title: 'Cosmic Voyage',
      artist: 'Stellar Waves',
      artwork: 'https://picsum.photos/400/400?random=2'
    },
    addedAt: new Date(),
    addedBy: 'user'
  },
  {
    id: 'queue-3',
    track: {
      ...mockTrack,
      id: 'demo-track-3',
      title: 'Digital Aurora',
      artist: 'Neon Genesis',
      artwork: 'https://picsum.photos/400/400?random=3'
    },
    addedAt: new Date(),
    addedBy: 'user'
  }
];

const mockLyrics = [
  'In the silence of the night',
  'Dreams take flight on silver wings',
  'Through the cosmos we transcend',
  'Where the melody never ends',
  'Stars align in perfect harmony',
  'Echoing through eternity',
  'Every note a story told',
  'In the language of the soul'
];

export const PremiumPlayerDemo: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<'none' | 'one' | 'all'>('none');
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isLiked, setIsLiked] = useState(false);
  const [showNowPlaying, setShowNowPlaying] = useState(false);
  const [currentLyricIndex, setCurrentLyricIndex] = useState(-1);
  const [audioData, setAudioData] = useState<Uint8Array>();

  // Simulate audio data for waveform visualization
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        const data = new Uint8Array(128);
        for (let i = 0; i < data.length; i++) {
          data[i] = Math.random() * 128 + (Math.sin(Date.now() * 0.001 + i * 0.1) * 64 + 64);
        }
        setAudioData(data);
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isPlaying]);

  // Simulate current time progression
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = prev + 1;
          // Update lyric index based on time
          const lyricIndex = Math.floor((newTime / mockTrack.duration) * mockLyrics.length);
          setCurrentLyricIndex(Math.min(lyricIndex, mockLyrics.length - 1));
          
          if (newTime >= mockTrack.duration) {
            setIsPlaying(false);
            return 0;
          }
          return newTime;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isPlaying]);

  const features = [
    'Dynamic color extraction from album art',
    'Glassmorphism UI with backdrop blur',
    'Magnetic hover effects and haptic feedback',
    'Waveform visualization behind progress bar',
    'Floating lyrics preview on hover',
    'Premium tooltips with delayed animations',
    'Vinyl record spinning animation',
    '3D album art perspective transforms',
    'Particle effects synchronized with music',
    'Ambient lighting effects',
    'Swipe gestures for track control',
    'Social sharing animations with confetti',
    'Real-time audio spectrum analyzer',
    'Liquid morphing transitions',
    'Spring physics for all interactions',
    'Premium equalizer with frequency response',
    'Immersive fullscreen mode'
  ];

  return (
    <Box sx={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
      {/* Demo Header */}
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={premiumSpringConfig.gentle}
      >
        <Paper
          sx={{
            p: 3,
            m: 2,
            background: 'linear-gradient(135deg, rgba(33,150,243,0.1), rgba(156,39,176,0.1))',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.1)'
          }}
        >
          <Typography variant="h4" gutterBottom sx={{ 
            background: 'linear-gradient(45deg, #2196f3, #9c27b0)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 700
          }}>
            Premium Music Player Experience
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Experience the future of music players with advanced animations, 3D effects, and premium interactions.
          </Typography>
          
          <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="contained"
                onClick={() => setShowNowPlaying(true)}
                sx={{
                  background: 'linear-gradient(45deg, #2196f3, #21cbf3)',
                  boxShadow: '0 8px 32px rgba(33,150,243,0.3)'
                }}
              >
                Open Now Playing
              </Button>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="outlined"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? 'Pause' : 'Play'} Demo
              </Button>
            </motion.div>
          </Stack>

          {/* Feature Chips */}
          <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
            Premium Features:
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {features.map((feature, index) => (
              <motion.div
                key={feature}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05, ...premiumSpringConfig.gentle }}
              >
                <Chip
                  label={feature}
                  variant="outlined"
                  size="small"
                  sx={{
                    borderColor: 'primary.main',
                    color: 'primary.main',
                    '&:hover': {
                      backgroundColor: 'primary.main',
                      color: 'primary.contrastText'
                    }
                  }}
                />
              </motion.div>
            ))}
          </Box>
        </Paper>
      </motion.div>

      {/* Premium Player Bar */}
      <PremiumPlayerBar
        currentTrack={mockTrack}
        isPlaying={isPlaying}
        volume={volume}
        isMuted={isMuted}
        currentTime={currentTime}
        duration={mockTrack.duration}
        shuffle={shuffle}
        repeat={repeat}
        playbackSpeed={playbackSpeed}
        audioData={audioData}
        lyrics={mockLyrics}
        currentLyricIndex={currentLyricIndex}
        isLiked={isLiked}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onPrevious={() => {
          setCurrentTime(0);
          setCurrentLyricIndex(0);
        }}
        onNext={() => {
          setCurrentTime(0);
          setCurrentLyricIndex(0);
        }}
        onSeek={setCurrentTime}
        onVolumeChange={setVolume}
        onMute={() => setIsMuted(!isMuted)}
        onShuffleToggle={() => setShuffle(!shuffle)}
        onRepeatToggle={() => {
          const modes: Array<'none' | 'one' | 'all'> = ['none', 'all', 'one'];
          const currentIndex = modes.indexOf(repeat);
          const nextIndex = (currentIndex + 1) % modes.length;
          setRepeat(modes[nextIndex]);
        }}
        onSpeedChange={setPlaybackSpeed}
        onQueueToggle={() => console.log('Queue toggled')}
        onFullscreenToggle={() => setShowNowPlaying(true)}
        onLikeToggle={() => setIsLiked(!isLiked)}
        onEqChange={(bands) => console.log('EQ changed:', bands)}
      />

      {/* Premium Now Playing View */}
      {showNowPlaying && (
        <PremiumNowPlayingView
          currentTrack={mockTrack}
          isPlaying={isPlaying}
          volume={volume}
          isMuted={isMuted}
          currentTime={currentTime}
          duration={mockTrack.duration}
          shuffle={shuffle}
          repeat={repeat}
          playbackSpeed={playbackSpeed}
          queue={mockQueue}
          queueIndex={0}
          lyrics={mockLyrics}
          currentLyricIndex={currentLyricIndex}
          isLiked={isLiked}
          audioData={audioData}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onPrevious={() => {
            setCurrentTime(0);
            setCurrentLyricIndex(0);
          }}
          onNext={() => {
            setCurrentTime(0);
            setCurrentLyricIndex(0);
          }}
          onSeek={setCurrentTime}
          onVolumeChange={setVolume}
          onMute={() => setIsMuted(!isMuted)}
          onShuffleToggle={() => setShuffle(!shuffle)}
          onRepeatToggle={() => {
            const modes: Array<'none' | 'one' | 'all'> = ['none', 'all', 'one'];
            const currentIndex = modes.indexOf(repeat);
            const nextIndex = (currentIndex + 1) % modes.length;
            setRepeat(modes[nextIndex]);
          }}
          onSpeedChange={setPlaybackSpeed}
          onLikeToggle={() => setIsLiked(!isLiked)}
          onClose={() => setShowNowPlaying(false)}
          onQueueItemSelect={(index) => {
            console.log('Queue item selected:', index);
            setCurrentTime(0);
            setCurrentLyricIndex(0);
          }}
          onShare={() => console.log('Share track')}
          onDownload={() => console.log('Download track')}
        />
      )}
    </Box>
  );
};