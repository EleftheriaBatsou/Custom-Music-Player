import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
  IconButton,
  Card,
  CardContent,
  Chip,
  Divider,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Favorite as LikeIcon,
  FavoriteBorder as UnlikeIcon,
  Schedule as TimeIcon,
  MusicNote as TrackIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

interface RecentTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  artwork: string;
  playedAt: string;
  loved: boolean;
}

interface RecentlyPlayedPanelProps {
  onPlayTrack?: (track: any) => void;
  onToggleLike?: (trackId: string) => void;
}

export const RecentlyPlayedPanel: React.FC<RecentlyPlayedPanelProps> = ({
  onPlayTrack,
  onToggleLike,
}) => {
  const [recentTracks, setRecentTracks] = useState<RecentTrack[]>([]);

  // Load recently played from localStorage
  useEffect(() => {
    const loadRecentTracks = () => {
      const stored = localStorage.getItem('recentlyPlayed');
      if (stored) {
        setRecentTracks(JSON.parse(stored));
      }
    };

    loadRecentTracks();
    
    // Listen for storage changes
    window.addEventListener('storage', loadRecentTracks);
    
    // Poll for updates every second
    const interval = setInterval(loadRecentTracks, 1000);
    
    return () => {
      window.removeEventListener('storage', loadRecentTracks);
      clearInterval(interval);
    };
  }, []);

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const played = new Date(timestamp);
    const diffMs = now.getTime() - played.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return `${Math.floor(diffMinutes / 1440)}d ago`;
  };

  if (recentTracks.length === 0) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            <TimeIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Recently Played
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Start playing music to see your recent tracks here!
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <TimeIcon sx={{ mr: 1, color: 'primary.main' }} />
          <Typography variant="h6">
            Recently Played
          </Typography>
          <Chip 
            label={recentTracks.length} 
            size="small" 
            sx={{ ml: 'auto' }}
          />
        </Box>
        
        <List sx={{ maxHeight: 400, overflow: 'auto' }}>
          {recentTracks.map((track, index) => (
            <motion.div
              key={`${track.id}-${track.playedAt}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <ListItem
                sx={{
                  borderRadius: 2,
                  mb: 1,
                  '&:hover': {
                    bgcolor: 'action.hover',
                  },
                }}
              >
                <ListItemAvatar>
                  <Avatar 
                    variant="rounded" 
                    src={track.artwork}
                    sx={{ width: 48, height: 48 }}
                  >
                    <TrackIcon />
                  </Avatar>
                </ListItemAvatar>
                
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="subtitle2">
                        {track.title}
                      </Typography>
                      {track.loved && (
                        <LikeIcon 
                          sx={{ ml: 1, fontSize: 16, color: 'error.main' }} 
                        />
                      )}
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        {track.artist} • {track.album}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatTimeAgo(track.playedAt)}
                      </Typography>
                    </Box>
                  }
                />
                
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <IconButton
                    size="small"
                    onClick={() => onPlayTrack?.(track)}
                    sx={{ mr: 1 }}
                  >
                    <PlayIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => onToggleLike?.(track.id)}
                    color={track.loved ? 'error' : 'default'}
                  >
                    {track.loved ? <LikeIcon /> : <UnlikeIcon />}
                  </IconButton>
                </Box>
              </ListItem>
              
              {index < recentTracks.length - 1 && <Divider />}
            </motion.div>
          ))}
        </List>
        
        {recentTracks.length > 0 && (
          <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
            <Typography variant="caption" color="text.secondary">
              💡 All tracks are automatically scrobbled to Last.fm after 30 seconds of playback
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentlyPlayedPanel;