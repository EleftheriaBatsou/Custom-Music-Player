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
  Tabs,
  Tab,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  CircularProgress,
  Badge,
  Divider,
  TextField,
  InputAdornment,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Favorite as LikeIcon,
  FavoriteBorder as UnlikeIcon,
  SkipNext as NextIcon,
  SkipPrevious as PrevIcon,
  Search as SearchIcon,
  TrendingUp as TrendingIcon,
  Person as PersonIcon,
  MusicNote as MusicIcon,
  Album as AlbumIcon,
  Radio as RadioIcon,
  Timeline as TimelineIcon,
  Star as StarIcon,
  Public as PublicIcon,
  Login as LoginIcon,
  Logout as LogoutIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import lastfmService, { LastFmTrack, LastFmUser, LastFmArtist } from '../../services/lastfm';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel({ children, value, index, ...other }: TabPanelProps) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`lastfm-tabpanel-${index}`}
      aria-labelledby={`lastfm-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

export const LastFmDashboard: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTab, setCurrentTab] = useState(0);
  const [user, setUser] = useState<LastFmUser | null>(null);
  const [recentTracks, setRecentTracks] = useState<LastFmTrack[]>([]);
  const [lovedTracks, setLovedTracks] = useState<LastFmTrack[]>([]);
  const [topTracks, setTopTracks] = useState<LastFmTrack[]>([]);
  const [topArtists, setTopArtists] = useState<LastFmArtist[]>([]);
  const [globalCharts, setGlobalCharts] = useState<LastFmTrack[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LastFmTrack[]>([]);
  const [currentTrack, setCurrentTrack] = useState<LastFmTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [autoScrobble, setAutoScrobble] = useState(true);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  useEffect(() => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    setAudioContext(ctx);
    
    setIsAuthenticated(lastfmService.isAuthenticated());
    
    if (lastfmService.isAuthenticated()) {
      loadInitialData();
    }

    return () => {
      ctx.close();
    };
  }, []);

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const [userInfo, recent, loved, top, artists, charts] = await Promise.allSettled([
        lastfmService.getUserInfo(),
        lastfmService.getRecentTracks(),
        lastfmService.getLovedTracks(),
        lastfmService.getTopTracks(),
        lastfmService.getTopArtists(),
        lastfmService.getTopChartTracks(30),
      ]);

      if (userInfo.status === 'fulfilled') setUser(userInfo.value);
      if (recent.status === 'fulfilled') setRecentTracks(recent.value);
      if (loved.status === 'fulfilled') setLovedTracks(loved.value);
      if (top.status === 'fulfilled') setTopTracks(top.value);
      if (artists.status === 'fulfilled') setTopArtists(artists.value);
      if (charts.status === 'fulfilled') setGlobalCharts(charts.value);
    } catch (error) {
      console.error('Failed to load Last.fm data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = () => {
    const authUrl = lastfmService.getAuthUrl();
    window.open(authUrl, 'lastfm-auth', 'width=600,height=600');
    
    // Listen for auth completion
    const handleMessage = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data.type === 'LASTFM_AUTH_SUCCESS') {
        setIsAuthenticated(true);
        loadInitialData();
        window.removeEventListener('message', handleMessage);
      }
    };
    window.addEventListener('message', handleMessage);
  };

  const handleLogout = () => {
    lastfmService.clearSession();
    setIsAuthenticated(false);
    setUser(null);
    setRecentTracks([]);
    setLovedTracks([]);
    setTopTracks([]);
    setTopArtists([]);
  };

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
    gainNode.gain.linearRampToValueAtTime(0.05, audioContext.currentTime + 0.1);
    gainNode.gain.linearRampToValueAtTime(0.05, audioContext.currentTime + duration - 0.5);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
  };

  const handlePlay = async (track: LastFmTrack) => {
    if (isPlaying && currentTrack === track) {
      setIsPlaying(false);
      setProgress(0);
      return;
    }

    setCurrentTrack(track);
    setIsPlaying(true);
    setProgress(0);
    
    // Update now playing on Last.fm
    if (isAuthenticated) {
      await lastfmService.updateNowPlaying(track.name, track.artist['#text'], track.album?.['#text']);
    }

    // Play tone (frequency based on track name hash)
    const hash = track.name.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    const frequency = 220 + Math.abs(hash % 440); // Between 220Hz and 660Hz
    
    await playTone(frequency, 5);

    // Simulate progress
    const duration = 5000; // 5 seconds
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsPlaying(false);
          handleScrobble(track);
          return 0;
        }
        return prev + (100 / (duration / 100));
      });
    }, 100);
  };

  const handleScrobble = async (track: LastFmTrack) => {
    if (isAuthenticated && autoScrobble) {
      try {
        await lastfmService.scrobble(track.name, track.artist['#text'], undefined, track.album?.['#text']);
        console.log('🎵 Scrobbled to Last.fm:', track.name, 'by', track.artist['#text']);
        // Refresh recent tracks
        const updated = await lastfmService.getRecentTracks();
        setRecentTracks(updated);
      } catch (error) {
        console.error('Scrobble failed:', error);
      }
    }
  };

  const handleLove = async (track: LastFmTrack) => {
    if (!isAuthenticated) return;
    
    try {
      await lastfmService.loveTrack(track.name, track.artist['#text']);
      console.log('❤️ Loved track:', track.name);
      
      // Refresh loved tracks
      const updated = await lastfmService.getLovedTracks();
      setLovedTracks(updated);
    } catch (error) {
      console.error('Love failed:', error);
    }
  };

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const results = await lastfmService.searchTracks(query);
      setSearchResults(results);
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  const formatPlaycount = (count: string) => {
    const num = parseInt(count);
    if (num > 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num > 1000) return `${(num / 1000).toFixed(1)}K`;
    return count;
  };

  const TrackCard: React.FC<{ track: LastFmTrack; showLove?: boolean }> = ({ track, showLove = true }) => (
    <Card variant="outlined" sx={{ mb: 1 }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar
            src={lastfmService.getImageUrl(track.image || [])}
            sx={{ width: 48, height: 48, mr: 2 }}
          >
            <MusicIcon />
          </Avatar>
          
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography variant="subtitle2" noWrap>
              {track.name}
            </Typography>
            <Typography variant="body2" color="text.secondary" noWrap>
              {track.artist['#text']} {track.album?.['#text'] && `• ${track.album['#text']}`}
            </Typography>
            {track.date && (
              <Typography variant="caption" color="text.secondary">
                {new Date(parseInt(track.date.uts) * 1000).toLocaleDateString()}
              </Typography>
            )}
          </Box>

          <Stack direction="row" spacing={1}>
            <IconButton onClick={() => handlePlay(track)} size="small">
              {isPlaying && currentTrack === track ? <PauseIcon /> : <PlayIcon />}
            </IconButton>
            {showLove && isAuthenticated && (
              <IconButton onClick={() => handleLove(track)} size="small" color="error">
                <UnlikeIcon />
              </IconButton>
            )}
          </Stack>
        </Box>
        
        {isPlaying && currentTrack === track && (
          <LinearProgress 
            variant="determinate" 
            value={progress} 
            sx={{ mt: 1, height: 2, borderRadius: 1 }}
          />
        )}
      </CardContent>
    </Card>
  );

  if (!isAuthenticated) {
    return (
      <Box sx={{ p: 3, maxWidth: 800, mx: 'auto', textAlign: 'center' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card sx={{ p: 4 }}>
            <CardContent>
              <Avatar sx={{ width: 80, height: 80, mx: 'auto', mb: 2, bgcolor: 'primary.main' }}>
                <RadioIcon sx={{ fontSize: 40 }} />
              </Avatar>
              
              <Typography variant="h4" gutterBottom>
                Connect to Last.fm
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                Unlock your complete music listening history, discover new tracks, and scrobble your plays automatically.
              </Typography>
              
              <Stack spacing={2} alignItems="center">
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<LoginIcon />}
                  onClick={handleLogin}
                  sx={{ minWidth: 200 }}
                >
                  Connect Last.fm Account
                </Button>
                
                <Typography variant="caption" color="text.secondary">
                  Safe & secure authentication via Last.fm
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </motion.div>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, maxWidth: 1400, mx: 'auto' }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1 }}>
            🎵 Last.fm Dashboard
          </Typography>
          {user && (
            <Typography variant="subtitle1" color="text.secondary">
              Welcome back, {user.realname || user.name}!
            </Typography>
          )}
        </Box>
        
        <Stack direction="row" spacing={2} alignItems="center">
          <FormControlLabel
            control={<Switch checked={autoScrobble} onChange={(e) => setAutoScrobble(e.target.checked)} />}
            label="Auto-scrobble"
          />
          <IconButton onClick={loadInitialData} disabled={isLoading}>
            <RefreshIcon />
          </IconButton>
          <Button startIcon={<LogoutIcon />} onClick={handleLogout}>
            Logout
          </Button>
        </Stack>
      </Box>

      {/* User Stats */}
      {user && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={3} alignItems="center">
              <Grid size={{ xs: 12, md: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar
                    src={lastfmService.getImageUrl(user.image)}
                    sx={{ width: 80, height: 80, mr: 2 }}
                  >
                    <PersonIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{user.realname || user.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {user.country && `${user.country} • `}Member since {new Date(parseInt(user.registered.unixtime) * 1000).getFullYear()}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, md: 9 }}>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4" color="primary.main">
                        {formatPlaycount(user.playcount)}
                      </Typography>
                      <Typography variant="caption">Total Scrobbles</Typography>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4" color="success.main">
                        {lovedTracks.length}
                      </Typography>
                      <Typography variant="caption">Loved Tracks</Typography>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4" color="info.main">
                        {topArtists.length}
                      </Typography>
                      <Typography variant="caption">Top Artists</Typography>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 6, md: 3 }}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                      <Typography variant="h4" color="warning.main">
                        {recentTracks.length}
                      </Typography>
                      <Typography variant="caption">Recent Tracks</Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Search */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <TextField
            fullWidth
            placeholder="Search Last.fm tracks..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              handleSearch(e.target.value);
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          {searchResults.length > 0 && (
            <Box sx={{ mt: 2, maxHeight: 300, overflow: 'auto' }}>
              {searchResults.slice(0, 5).map((track, index) => (
                <TrackCard key={`search-${index}`} track={track} showLove={false} />
              ))}
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <Paper sx={{ mb: 2 }}>
        <Tabs
          value={currentTab}
          onChange={(_, value) => setCurrentTab(value)}
          variant="fullWidth"
        >
          <Tab label="Recent Tracks" icon={<TimelineIcon />} />
          <Tab label="Loved Tracks" icon={<LikeIcon />} />
          <Tab label="Top Tracks" icon={<StarIcon />} />
          <Tab label="Top Artists" icon={<PersonIcon />} />
          <Tab label="Global Charts" icon={<PublicIcon />} />
        </Tabs>
      </Paper>

      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={currentTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {/* Recent Tracks */}
          <TabPanel value={currentTab} index={0}>
            <Typography variant="h5" sx={{ mb: 2 }}>Recent Tracks</Typography>
            {recentTracks.map((track, index) => (
              <TrackCard key={`recent-${index}`} track={track} />
            ))}
          </TabPanel>

          {/* Loved Tracks */}
          <TabPanel value={currentTab} index={1}>
            <Typography variant="h5" sx={{ mb: 2 }}>Loved Tracks</Typography>
            {lovedTracks.map((track, index) => (
              <TrackCard key={`loved-${index}`} track={track} showLove={false} />
            ))}
          </TabPanel>

          {/* Top Tracks */}
          <TabPanel value={currentTab} index={2}>
            <Typography variant="h5" sx={{ mb: 2 }}>Your Top Tracks</Typography>
            {topTracks.map((track, index) => (
              <TrackCard key={`top-${index}`} track={track} />
            ))}
          </TabPanel>

          {/* Top Artists */}
          <TabPanel value={currentTab} index={3}>
            <Typography variant="h5" sx={{ mb: 2 }}>Your Top Artists</Typography>
            <Grid container spacing={2}>
              {topArtists.map((artist, index) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={`artist-${index}`}>
                  <Card variant="outlined">
                    <CardContent sx={{ p: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar
                          src={lastfmService.getImageUrl(artist.image || [])}
                          sx={{ width: 48, height: 48, mr: 2 }}
                        >
                          <PersonIcon />
                        </Avatar>
                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                          <Typography variant="subtitle2" noWrap>
                            {artist.name}
                          </Typography>
                          {artist.playcount && (
                            <Typography variant="caption" color="text.secondary">
                              {formatPlaycount(artist.playcount)} plays
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </TabPanel>

          {/* Global Charts */}
          <TabPanel value={currentTab} index={4}>
            <Typography variant="h5" sx={{ mb: 2 }}>Global Charts</Typography>
            {globalCharts.map((track, index) => (
              <Card key={`chart-${index}`} variant="outlined" sx={{ mb: 1 }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Chip
                      label={`#${index + 1}`}
                      size="small"
                      color="primary"
                      sx={{ mr: 2 }}
                    />
                    <Avatar
                      src={lastfmService.getImageUrl(track.image || [])}
                      sx={{ width: 48, height: 48, mr: 2 }}
                    >
                      <MusicIcon />
                    </Avatar>
                    
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography variant="subtitle2" noWrap>
                        {track.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {track.artist['#text']}
                      </Typography>
                    </Box>

                    <IconButton onClick={() => handlePlay(track)} size="small">
                      {isPlaying && currentTrack === track ? <PauseIcon /> : <PlayIcon />}
                    </IconButton>
                  </Box>
                  
                  {isPlaying && currentTrack === track && (
                    <LinearProgress 
                      variant="determinate" 
                      value={progress} 
                      sx={{ mt: 1, height: 2, borderRadius: 1 }}
                    />
                  )}
                </CardContent>
              </Card>
            ))}
          </TabPanel>
        </motion.div>
      </AnimatePresence>
    </Box>
  );
};

export default LastFmDashboard;