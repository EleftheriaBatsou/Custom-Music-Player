// Album View Component - FRD Section 2.6.2
import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Button,
  IconButton,
  Stack,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Chip,
  Tooltip,
  Divider,
  Link,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Shuffle as ShuffleIcon,
  Favorite as LikeIcon,
  FavoriteBorder as UnlikeIcon,
  Share as ShareIcon,
  MoreVert as MoreIcon,
  CalendarToday as YearIcon,
  MusicNote as GenreIcon,
  Schedule as DurationIcon,
  Album as AlbumIcon,
  Person as ArtistIcon,
  Launch as ExternalLinkIcon,
  QueueMusic as QueueIcon,
} from '@mui/icons-material';
import type { Album, Track } from '../../types';
import { AnimatedBox, HoverLift, AnimatedList, AnimatedListItem } from '../animations';

interface AlbumViewProps {
  album?: Album | null;
  tracks?: Track[];
  isLiked?: boolean;
  isLoading?: boolean;
  onPlayAlbum?: () => void;
  onShuffleAlbum?: () => void;
  onToggleLikeAlbum?: () => void;
  onPlayTrack?: (track: Track, trackIndex: number) => void;
  onToggleLikeTrack?: (track: Track) => void;
  onAddToQueue?: (track: Track) => void;
  onArtistClick?: (artistId: string) => void;
  onShare?: () => void;
  likedTrackIds?: Set<string>;
}

export const AlbumView: React.FC<AlbumViewProps> = ({
  album,
  tracks = [],
  isLiked = false,
  isLoading = false,
  onPlayAlbum = () => {},
  onShuffleAlbum = () => {},
  onToggleLikeAlbum = () => {},
  onPlayTrack = () => {},
  onToggleLikeTrack = () => {},
  onAddToQueue = () => {},
  onArtistClick = () => {},
  onShare = () => {},
  likedTrackIds = new Set(),
}) => {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  if (!album) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <AlbumIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          Album not found
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', overflow: 'auto' }}>
      {/* Album Header */}
      <Paper sx={{ p: 4, borderRadius: 0, borderBottom: 1, borderColor: 'divider' }}>
        <AnimatedBox variant="slide" direction="up">
          <Box sx={{ display: 'flex', gap: 4, alignItems: 'flex-start', flexDirection: { xs: 'column', sm: 'row' } }}>
            {/* Album Artwork */}
            <Box sx={{ flexShrink: 0, width: { xs: '100%', sm: 'auto' } }}>
              <HoverLift>
                <Avatar
                  src={album.artwork}
                  alt={`${album.title} artwork`}
                  variant="rounded"
                  sx={{ 
                    width: '100%', 
                    height: 'auto',
                    aspectRatio: '1',
                    maxWidth: 300,
                    boxShadow: 3,
                  }}
                />
              </HoverLift>
            </Box>

            {/* Album Info */}
            <Box sx={{ flex: 1 }}>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Album
                  </Typography>
                  <Typography variant="h3" component="h1" gutterBottom>
                    {album.title}
                  </Typography>
                </Box>

                {/* Artist and Basic Info */}
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                  <Chip
                    icon={<ArtistIcon />}
                    label={album.artist}
                    clickable
                    onClick={() => album.artistId && onArtistClick(album.artistId)}
                    variant="filled"
                    color="primary"
                  />
                  
                  <Chip
                    icon={<YearIcon />}
                    label={album.year.toString()}
                    variant="outlined"
                  />

                  <Chip
                    icon={<GenreIcon />}
                    label={`${album.trackCount} tracks`}
                    variant="outlined"
                  />

                  <Chip
                    icon={<DurationIcon />}
                    label={formatDuration(album.duration)}
                    variant="outlined"
                  />

                  {album.genre && (
                    <Chip
                      icon={<GenreIcon />}
                      label={album.genre}
                      variant="outlined"
                    />
                  )}
                </Stack>

                {/* Description */}
                {album.description && (
                  <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600 }}>
                    {album.description}
                  </Typography>
                )}

                {/* Action Buttons */}
                <Stack direction="row" spacing={2} alignItems="center">
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<PlayIcon />}
                    onClick={onPlayAlbum}
                    sx={{ borderRadius: 8 }}
                  >
                    Play
                  </Button>

                  <Button
                    variant="outlined"
                    startIcon={<ShuffleIcon />}
                    onClick={onShuffleAlbum}
                    sx={{ borderRadius: 8 }}
                  >
                    Shuffle
                  </Button>

                  <Tooltip title={isLiked ? 'Remove from library' : 'Add to library'}>
                    <IconButton
                      onClick={onToggleLikeAlbum}
                      size="large"
                      aria-label={isLiked ? 'Remove from library' : 'Add to library'}
                    >
                      {isLiked ? (
                        <LikeIcon sx={{ color: 'error.main', fontSize: 32 }} />
                      ) : (
                        <UnlikeIcon sx={{ fontSize: 32 }} />
                      )}
                    </IconButton>
                  </Tooltip>

                  <Tooltip title="Share album">
                    <IconButton onClick={onShare} size="large" aria-label="Share album">
                      <ShareIcon sx={{ fontSize: 32 }} />
                    </IconButton>
                  </Tooltip>
                </Stack>

                {/* External Links */}
                {album.externalUrls && (
                  <Stack direction="row" spacing={2}>
                    {Object.entries(album.externalUrls).map(([platform, url]) => (
                      <Link
                        key={platform}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                      >
                        <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                          {platform}
                        </Typography>
                        <ExternalLinkIcon sx={{ fontSize: 16 }} />
                      </Link>
                    ))}
                  </Stack>
                )}
              </Stack>
            </Box>
          </Box>
        </AnimatedBox>
      </Paper>

      {/* Track Listing */}
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Tracks
        </Typography>
        
        {tracks.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="body2" color="text.secondary">
              No tracks available
            </Typography>
          </Box>
        ) : (
          <AnimatedList>
            <List>
              {tracks.map((track, index) => {
                const isLikedTrack = likedTrackIds.has(track.id);
                
                return (
                  <AnimatedListItem key={track.id} index={index}>
                    <HoverLift liftAmount={2}>
                      <ListItem
                        component="button"
                        onClick={() => onPlayTrack(track, index)}
                        sx={{
                          borderRadius: 1,
                          mb: 0.5,
                          '&:hover': {
                            backgroundColor: 'action.hover',
                          },
                        }}
                      >
                        <ListItemText
                          primary={
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Typography variant="body2" color="text.secondary" sx={{ minWidth: 24 }}>
                                {track.trackNumber || index + 1}
                              </Typography>
                              <Typography variant="body1" sx={{ flex: 1 }}>
                                {track.title}
                              </Typography>
                              {track.isExplicit && (
                                <Chip label="E" size="small" variant="outlined" />
                              )}
                            </Stack>
                          }
                          secondary={
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                              <Typography variant="body2" color="text.secondary">
                                {track.artist !== album.artist ? track.artist : ''}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {track.duration ? formatTime(track.duration) : '--:--'}
                              </Typography>
                            </Stack>
                          }
                        />

                        <ListItemSecondaryAction>
                          <Stack direction="row" spacing={0.5}>
                            <Tooltip title={isLikedTrack ? 'Unlike' : 'Like'}>
                              <IconButton
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleLikeTrack(track);
                                }}
                                size="small"
                                aria-label={isLikedTrack ? 'Unlike track' : 'Like track'}
                              >
                                {isLikedTrack ? (
                                  <LikeIcon sx={{ color: 'error.main' }} />
                                ) : (
                                  <UnlikeIcon />
                                )}
                              </IconButton>
                            </Tooltip>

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
                          </Stack>
                        </ListItemSecondaryAction>
                      </ListItem>
                    </HoverLift>
                  </AnimatedListItem>
                );
              })}
            </List>
          </AnimatedList>
        )}
      </Box>
    </Box>
  );
};