// Track List Component - FRD Section 2.4.1
import React, { useState } from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Avatar,
  IconButton,
  Typography,
  Menu,
  MenuItem,
  ListItemIcon,
  Tooltip,
  Skeleton,
  Stack,
  Chip,
} from '@mui/material';
import { AnimatedList, AnimatedListItem, Pressable, HoverLift } from '../animations';
import {
  PlayArrow as PlayIcon,
  Favorite as LikedIcon,
  FavoriteBorder as UnlikedIcon,
  QueueMusic as QueueIcon,
  MoreVert as MoreIcon,
  Album as AlbumIcon,
  Person as ArtistIcon,
  Share as ShareIcon,
} from '@mui/icons-material';
import type { Track } from '../../types';

interface TrackListProps {
  tracks: Track[];
  isLoading?: boolean;
  onPlayTrack?: (track: Track) => void;
  onToggleLike?: (track: Track) => void;
  onAddToQueue?: (track: Track) => void;
  onViewAlbum?: (albumId: string) => void;
  onViewArtist?: (artistId: string) => void;
  onShareTrack?: (track: Track) => void;
  showLikeButton?: boolean;
  emptyStateTitle?: string;
  emptyStateDescription?: string;
  likedTrackIds?: Set<string>;
}

export const TrackList: React.FC<TrackListProps> = ({
  tracks,
  isLoading = false,
  onPlayTrack = () => {},
  onToggleLike = () => {},
  onAddToQueue = () => {},
  onViewAlbum = () => {},
  onViewArtist = () => {},
  onShareTrack = () => {},
  showLikeButton = true,
  emptyStateTitle = "No tracks",
  emptyStateDescription = "No tracks to display",
  likedTrackIds = new Set(),
}) => {
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (date: Date | string): string => {
    const d = new Date(date);
    return d.toLocaleDateString();
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, track: Track) => {
    event.stopPropagation();
    setSelectedTrack(track);
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedTrack(null);
  };

  const handleMenuAction = (action: () => void) => {
    action();
    handleMenuClose();
  };

  if (isLoading) {
    return (
      <List>
        {Array.from({ length: 8 }).map((_, index) => (
          <ListItem key={index}>
            <ListItemAvatar>
              <Skeleton variant="rectangular" width={48} height={48} />
            </ListItemAvatar>
            <ListItemText
              primary={<Skeleton variant="text" width="60%" />}
              secondary={<Skeleton variant="text" width="40%" />}
            />
            <ListItemSecondaryAction>
              <Skeleton variant="circular" width={24} height={24} />
            </ListItemSecondaryAction>
          </ListItem>
        ))}
      </List>
    );
  }

  if (tracks.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <LikedIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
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
    <Box sx={{ height: '100%', overflow: 'auto' }}>
      <AnimatedList>
        <List>
          {tracks.map((track, index) => {
            const isLiked = likedTrackIds.has(track.id);
            
            return (
              <AnimatedListItem key={track.id} index={index}>
                <HoverLift>
                  <ListItem
                    component="button"
                    onClick={() => onPlayTrack(track)}
                    sx={{
                      '&:hover': {
                        backgroundColor: 'action.hover',
                      },
                    }}
                  >
              <ListItemAvatar>
                <Box sx={{ position: 'relative' }}>
                  <Avatar
                    src={track.artwork}
                    alt={`${track.title} artwork`}
                    variant="rounded"
                    sx={{ width: 48, height: 48 }}
                  />
                  <Box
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
                      borderRadius: 1,
                      '&:hover': {
                        opacity: 1,
                      },
                    }}
                  >
                    <PlayIcon sx={{ color: 'white', fontSize: 24 }} />
                  </Box>
                </Box>
              </ListItemAvatar>

              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" noWrap sx={{ flex: 1 }}>
                      {track.title}
                    </Typography>
                    {track.isExplicit && (
                      <Chip label="E" size="small" variant="outlined" />
                    )}
                  </Box>
                }
                secondary={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {track.artist}
                    </Typography>
                    {track.album && (
                      <>
                        <Typography variant="caption" color="text.secondary">•</Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                          {track.album}
                        </Typography>
                      </>
                    )}
                    <Typography variant="caption" color="text.secondary">•</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {track.duration ? formatTime(track.duration) : '--:--'}
                    </Typography>
                    {track.dateAdded && (
                      <>
                        <Typography variant="caption" color="text.secondary">•</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatDate(track.dateAdded)}
                        </Typography>
                      </>
                    )}
                  </Stack>
                }
              />

              <ListItemSecondaryAction>
                <Stack direction="row" spacing={0.5}>
                  {showLikeButton && (
                    <Tooltip title={isLiked ? 'Unlike' : 'Like'}>
                      <IconButton
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLike(track);
                        }}
                        size="small"
                        aria-label={isLiked ? 'Unlike track' : 'Like track'}
                      >
                        {isLiked ? (
                          <LikedIcon sx={{ color: 'error.main' }} />
                        ) : (
                          <UnlikedIcon />
                        )}
                      </IconButton>
                    </Tooltip>
                  )}

                  <Tooltip title="Add to queue">
                    <IconButton
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToQueue(track);
                      }}
                      size="small"
                      aria-label="Add to queue"
                    >
                      <QueueIcon />
                    </IconButton>
                  </Tooltip>

                  <IconButton
                    onClick={(e) => handleMenuOpen(e, track)}
                    size="small"
                    aria-label="More options"
                  >
                    <MoreIcon />
                  </IconButton>
                </Stack>
              </ListItemSecondaryAction>
                  </ListItem>
                </HoverLift>
              </AnimatedListItem>
            );
          })}
        </List>
      </AnimatedList>

      {/* Track Options Menu */}
      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={handleMenuClose}>
        {selectedTrack?.albumId && (
          <MenuItem onClick={() => handleMenuAction(() => onViewAlbum(selectedTrack!.albumId!))}>
            <ListItemIcon>
              <AlbumIcon />
            </ListItemIcon>
            <ListItemText>Go to Album</ListItemText>
          </MenuItem>
        )}
        {selectedTrack?.artistId && (
          <MenuItem onClick={() => handleMenuAction(() => onViewArtist(selectedTrack!.artistId!))}>
            <ListItemIcon>
              <ArtistIcon />
            </ListItemIcon>
            <ListItemText>Go to Artist</ListItemText>
          </MenuItem>
        )}
        <MenuItem onClick={() => handleMenuAction(() => onShareTrack(selectedTrack!))}>
          <ListItemIcon>
            <ShareIcon />
          </ListItemIcon>
          <ListItemText>Share Track</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
};