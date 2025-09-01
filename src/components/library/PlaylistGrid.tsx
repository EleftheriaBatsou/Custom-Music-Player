// Playlist Grid Component - FRD Section 2.4.2
import React, { useState } from 'react';
import {
  Box,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Skeleton,
  Chip,
  Stack,
  Tooltip,
  Avatar,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Share as ShareIcon,
  MoreVert as MoreIcon,
  Public as PublicIcon,
  Lock as PrivateIcon,
  SmartToy as SmartIcon,
  LibraryMusic as PlaylistIcon,
} from '@mui/icons-material';
import type { Playlist } from '../../types';

interface PlaylistGridProps {
  playlists: Playlist[];
  isLoading?: boolean;
  onPlayPlaylist?: (playlist: Playlist) => void;
  onEditPlaylist?: (playlist: Playlist) => void;
  onDeletePlaylist?: (playlistId: string) => void;
  onSharePlaylist?: (playlist: Playlist) => void;
  emptyStateTitle?: string;
  emptyStateDescription?: string;
  showSuggestedBadge?: boolean;
}

export const PlaylistGrid: React.FC<PlaylistGridProps> = ({
  playlists,
  isLoading = false,
  onPlayPlaylist = () => {},
  onEditPlaylist = () => {},
  onDeletePlaylist = () => {},
  onSharePlaylist = () => {},
  emptyStateTitle = "No playlists",
  emptyStateDescription = "Create your first playlist to get started",
  showSuggestedBadge = false,
}) => {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, playlist: Playlist) => {
    event.stopPropagation();
    setSelectedPlaylist(playlist);
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedPlaylist(null);
  };

  const handleMenuAction = (action: () => void) => {
    action();
    handleMenuClose();
  };

  const getPlaylistArtwork = (playlist: Playlist): string => {
    if (playlist.artwork) return playlist.artwork;
    
    // Generate artwork from first 4 tracks
    if (playlist.tracks && playlist.tracks.length > 0) {
      return playlist.tracks[0].artwork || '/placeholder-album.png';
    }
    
    return '/placeholder-playlist.png';
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 2 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
              lg: 'repeat(4, 1fr)',
            },
            gap: 2,
          }}
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <Card key={index}>
              <Skeleton variant="rectangular" height={200} />
              <CardContent>
                <Skeleton variant="text" width="80%" />
                <Skeleton variant="text" width="60%" />
              </CardContent>
            </Card>
          ))}
        </Box>
      </Box>
    );
  }

  if (playlists.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <PlaylistIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" color="text.secondary" gutterBottom>
          {emptyStateTitle}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {emptyStateDescription}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 2, height: '100%', overflow: 'auto' }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
            lg: 'repeat(4, 1fr)',
          },
          gap: 2,
        }}
      >
        {playlists.map((playlist) => (
            <Card
              sx={{
                position: 'relative',
                cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4,
                  '& .play-overlay': {
                    opacity: 1,
                  },
                },
              }}
              onClick={() => onPlayPlaylist(playlist)}
            >
              {/* Playlist Artwork */}
              <Box sx={{ position: 'relative' }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={getPlaylistArtwork(playlist)}
                  alt={`${playlist.name} artwork`}
                  sx={{ objectFit: 'cover' }}
                />
                
                {/* Play Overlay */}
                <Box
                  className="play-overlay"
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 0,
                    transition: 'opacity 0.2s',
                  }}
                >
                  <IconButton
                    sx={{
                      backgroundColor: 'primary.main',
                      color: 'primary.contrastText',
                      width: 56,
                      height: 56,
                      '&:hover': {
                        backgroundColor: 'primary.dark',
                        transform: 'scale(1.1)',
                      },
                    }}
                    aria-label="Play playlist"
                  >
                    <PlayIcon sx={{ fontSize: 32 }} />
                  </IconButton>
                </Box>

                {/* Badges */}
                <Box sx={{ position: 'absolute', top: 8, left: 8 }}>
                  <Stack direction="row" spacing={0.5}>
                    {showSuggestedBadge && (
                      <Chip
                        icon={<SmartIcon />}
                        label="Suggested"
                        size="small"
                        color="primary"
                        variant="filled"
                      />
                    )}
                    <Chip
                      icon={playlist.isPublic ? <PublicIcon /> : <PrivateIcon />}
                      label={playlist.isPublic ? 'Public' : 'Private'}
                      size="small"
                      color={playlist.isPublic ? 'success' : 'default'}
                      variant="filled"
                    />
                  </Stack>
                </Box>

                {/* Menu Button */}
                <IconButton
                  onClick={(e) => handleMenuOpen(e, playlist)}
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    color: 'white',
                    '&:hover': {
                      backgroundColor: 'rgba(0,0,0,0.8)',
                    },
                  }}
                  aria-label="Playlist options"
                >
                  <MoreIcon />
                </IconButton>
              </Box>

              {/* Playlist Info */}
              <CardContent sx={{ pb: 1 }}>
                <Typography variant="subtitle1" noWrap gutterBottom>
                  {playlist.name}
                </Typography>
                
                {playlist.description && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      mb: 1,
                    }}
                  >
                    {playlist.description}
                  </Typography>
                )}

                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="caption" color="text.secondary">
                    {playlist.trackCount} tracks
                  </Typography>
                  <Typography variant="caption" color="text.secondary">•</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatDuration(playlist.duration || 0)}
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
        ))}
      </Box>

      {/* Playlist Options Menu */}
      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={handleMenuClose}>
        <MenuItem onClick={() => handleMenuAction(() => onPlayPlaylist(selectedPlaylist!))}>
          <ListItemIcon>
            <PlayIcon />
          </ListItemIcon>
          <ListItemText>Play</ListItemText>
        </MenuItem>
        
        <MenuItem onClick={() => handleMenuAction(() => onEditPlaylist(selectedPlaylist!))}>
          <ListItemIcon>
            <EditIcon />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>
        
        <MenuItem onClick={() => handleMenuAction(() => onSharePlaylist(selectedPlaylist!))}>
          <ListItemIcon>
            <ShareIcon />
          </ListItemIcon>
          <ListItemText>Share</ListItemText>
        </MenuItem>
        
        <MenuItem 
          onClick={() => handleMenuAction(() => onDeletePlaylist(selectedPlaylist!.id))}
          sx={{ color: 'error.main' }}
        >
          <ListItemIcon>
            <DeleteIcon sx={{ color: 'error.main' }} />
          </ListItemIcon>
          <ListItemText>Delete</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
};