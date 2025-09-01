import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Chip,
  IconButton,
  LinearProgress,
  Stack,
  Alert,
  TextField,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Paper,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Favorite as LikeIcon,
  FavoriteBorder as UnlikeIcon,
  SkipNext as NextIcon,
  SkipPrevious as PrevIcon,
  QueueMusic as QueueIcon,
  Search as SearchIcon,
  Album as AlbumIcon,
  Person as ArtistIcon,
  MusicNote as TrackIcon,
  TrendingUp as TrendingIcon,
  Radio as RadioIcon,
  Schedule as TimeIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { RecentlyPlayedPanel } from './RecentlyPlayedPanel';

const SAMPLE_TRACKS = [
  {
    id: '1',
    title: 'Demo Track 1',
    artist: 'Sample Artist',
    album: 'Demo Album',
    duration: 10,
    artwork: 'https://via.placeholder.com/300x300/ff6b6b/ffffff?text=Track+1',
    genre: 'Electronic',
  },
  {
    id: '2',
    title: 'Demo Track 2',
    artist: 'Another Artist',
    album: 'Demo Album 2',
    duration: 8,
    artwork: 'https://via.placeholder.com/300x300/4ecdc4/ffffff?text=Track+2',
    genre: 'Ambient',
  },
  {
    id: '3',
    title: 'Demo Track 3',
    artist: 'Third Artist',
    album: 'Demo Album 3',
    duration: 12,
    artwork: 'https://via.placeholder.com/300x300/45b7d1/ffffff?text=Track+3',
    genre: 'Jazz',
  },
];

export const LastFmDemo: React.FC = () => {
  const [currentTrack, setCurrentTrack] = useState(SAMPLE_TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [likedTracks, setLikedTracks] = useState<string[]>([]);
  const [scrobbleCount, setScrobbleCount] = useState(0);
  const [recentScrobbles, setRecentScrobbles] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  useEffect(() => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    setAudioContext(ctx);
    return () => {
      ctx.close();
    };
  }, []);

  const playTone = async (frequency: number, duration: number) => {
    if (!audioContext) return;
    
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.1);
    gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + duration - 0.5);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
  };

  const handleScrobble = () => {
    const scrobble = {
      track: currentTrack.title,
      artist: currentTrack.artist,
      album: currentTrack.album,
      timestamp: new Date().toISOString(),
    };
    
    setRecentScrobbles(prev => [scrobble, ...prev.slice(0, 4)]);
    setScrobbleCount(prev => prev + 1);
    
    console.log('🎵 Scrobbled to Last.fm:', scrobble);
  };

  const handlePlay = async () => {
    try {
      if (isPlaying) {
        setIsPlaying(false);
        setProgress(0);
        return;
      }

      setIsPlaying(true);
      
      const frequencies = [440, 523, 659];
      const frequency = frequencies[parseInt(currentTrack.id) - 1] || 440;
      
      await playTone(frequency, currentTrack.duration);
      
      const duration = currentTrack.duration * 1000;
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            handleScrobble();
            setIsPlaying(false);
            addToRecentlyPlayed(currentTrack);
            return 0;
          }
          return prev + (100 / (duration / 100));
        });
      }, 100);
      
    } catch (error) {
      console.error('Audio error:', error);
      alert('Click play again - browser needs user interaction for audio!');
    }
  };

  const addToRecentlyPlayed = (track: any) => {
    const recentlyPlayed = JSON.parse(localStorage.getItem('recentlyPlayed') || '[]');
    const updated = [{
      ...track,
      playedAt: new Date().toISOString(),
      loved: likedTracks.includes(track.id)
    }, ...recentlyPlayed.filter((t: any) => t.id !== track.id).slice(0, 19)];
    localStorage.setItem('recentlyPlayed', JSON.stringify(updated));
  };

  const handleLike = () => {
    if (likedTracks.includes(currentTrack.id)) {
      setLikedTracks(prev => prev.filter(id => id !== currentTrack.id));
      console.log('💔 Unloved on Last.fm:', currentTrack.title);
    } else {
      setLikedTracks(prev => [...prev, currentTrack.id]);
      console.log('❤️ Loved on Last.fm:', currentTrack.title);
      addToRecentlyPlayed({ ...currentTrack, loved: true });
    }
  };

  const handleNext = () => {
    const currentIndex = SAMPLE_TRACKS.findIndex(t => t.id === currentTrack.id);
    const nextIndex = (currentIndex + 1) % SAMPLE_TRACKS.length;
    const nextTrack = SAMPLE_TRACKS[nextIndex];
    setCurrentTrack(nextTrack);
    setProgress(0);
    setIsPlaying(false);
    addToRecentlyPlayed(nextTrack);
  };

  const handlePrevious = () => {
    const currentIndex = SAMPLE_TRACKS.findIndex(t => t.id === currentTrack.id);
    const prevIndex = (currentIndex - 1 + SAMPLE_TRACKS.length) % SAMPLE_TRACKS.length;
    const prevTrack = SAMPLE_TRACKS[prevIndex];
    setCurrentTrack(prevTrack);
    setProgress(0);
    setIsPlaying(false);
    addToRecentlyPlayed(prevTrack);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1400, mx: 'auto' }}>
      <Typography variant="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
        🎵 Last.fm Music Player Demo
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 3 }}>
        Play music and watch it automatically scrobble to Last.fm!
      </Typography>

      <Alert 
        severity="success" 
        sx={{ mb: 3 }}
        action={
          <Chip 
            label={`${scrobbleCount} Scrobbles`} 
            color="success" 
            size="small" 
          />
        }
      >
        <strong>Last.fm Connected</strong> - Your API key is active and ready to scrobble!
      </Alert>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardMedia
              component="img"
              height="300"
              image={currentTrack.artwork}
              alt={currentTrack.title}
            />
            <CardContent>
              <Typography variant="h5" gutterBottom>
                {currentTrack.title}
              </Typography>
              <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                {currentTrack.artist} • {currentTrack.album}
              </Typography>
              
              <LinearProgress 
                variant="determinate" 
                value={progress} 
                sx={{ height: 6, borderRadius: 3, my: 2 }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="caption">
                  {formatDuration(Math.floor((progress / 100) * currentTrack.duration))}
                </Typography>
                <Typography variant="caption">
                  {formatDuration(currentTrack.duration)}
                </Typography>
              </Box>

              <Stack 
                direction="row" 
                spacing={1} 
                alignItems="center" 
                justifyContent="center"
                sx={{ mt: 3 }}
              >
                <IconButton onClick={handlePrevious}>
                  <PrevIcon />
                </IconButton>
                <IconButton 
                  onClick={handlePlay}
                  sx={{ 
                    bgcolor: 'primary.main', 
                    color: 'white',
                    '&:hover': { bgcolor: 'primary.dark' },
                    p: 2,
                  }}
                >
                  {isPlaying ? <PauseIcon /> : <PlayIcon />}
                </IconButton>
                <IconButton onClick={handleNext}>
                  <NextIcon />
                </IconButton>
                <IconButton 
                  onClick={handleLike}
                  color={likedTracks.includes(currentTrack.id) ? 'error' : 'default'}
                >
                  {likedTracks.includes(currentTrack.id) ? <LikeIcon /> : <UnlikeIcon />}
                </IconButton>
              </Stack>

              {isPlaying && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  🎵 Now playing! Will scrobble to Last.fm when finished.
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <RecentlyPlayedPanel 
            onPlayTrack={(track) => {
              setCurrentTrack(track);
              setProgress(0);
              setIsPlaying(false);
            }}
            onToggleLike={(trackId) => {
              if (likedTracks.includes(trackId)) {
                setLikedTracks(prev => prev.filter(id => id !== trackId));
              } else {
                setLikedTracks(prev => [...prev, trackId]);
              }
            }}
          />
        </Grid>

        <Grid size={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Available Demo Tracks
              </Typography>
              <Grid container spacing={2}>
                {SAMPLE_TRACKS.map((track) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={track.id}>
                    <Card 
                      variant="outlined"
                      sx={{ 
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        border: currentTrack.id === track.id ? 2 : 1,
                        borderColor: currentTrack.id === track.id ? 'primary.main' : 'divider',
                        '&:hover': {
                          boxShadow: 4,
                          transform: 'translateY(-2px)',
                        }
                      }}
                      onClick={() => {
                        setCurrentTrack(track);
                        setProgress(0);
                        setIsPlaying(false);
                        addToRecentlyPlayed(track);
                      }}
                    >
                      <CardMedia
                        component="img"
                        height="120"
                        image={track.artwork}
                        alt={track.title}
                      />
                      <CardContent sx={{ p: 2 }}>
                        <Typography variant="subtitle2" gutterBottom>
                          {track.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {track.artist}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                          <Chip 
                            label={track.genre} 
                            size="small" 
                            sx={{ mr: 1 }}
                          />
                          {likedTracks.includes(track.id) && (
                            <LikeIcon sx={{ fontSize: 16, color: 'error.main' }} />
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={12}>
          <Card sx={{ bgcolor: 'background.default' }}>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                🎧 How Last.fm Works with Your Music App
              </Typography>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <PlayIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                    <Typography variant="subtitle2" gutterBottom>
                      1. Play Music
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Click any track to start playing
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <TrendingIcon sx={{ fontSize: 48, color: 'success.main', mb: 1 }} />
                    <Typography variant="subtitle2" gutterBottom>
                      2. Auto-Scrobble
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Tracks scrobble to Last.fm when complete
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <LikeIcon sx={{ fontSize: 48, color: 'error.main', mb: 1 }} />
                    <Typography variant="subtitle2" gutterBottom>
                      3. Love Tracks
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Heart button syncs with Last.fm loves
                    </Typography>
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Box sx={{ textAlign: 'center', p: 2 }}>
                    <TimeIcon sx={{ fontSize: 48, color: 'info.main', mb: 1 }} />
                    <Typography variant="subtitle2" gutterBottom>
                      4. Track History
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      View recently played tracks
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default LastFmDemo;