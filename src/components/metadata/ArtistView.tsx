// Artist View Component - FRD Section 2.6.2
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
  Tabs,
  Tab,
  Chip,
  Tooltip,
  Link,
  Card,
  CardContent,
  CardMedia,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Shuffle as ShuffleIcon,
  Favorite as LikeIcon,
  FavoriteBorder as UnlikeIcon,
  Share as ShareIcon,
  Launch as ExternalLinkIcon,
  Album as AlbumIcon,
  QueueMusic as QueueIcon,
  TrendingUp as PopularIcon,
  Person as ArtistIcon,
} from '@mui/icons-material';
import type { Artist, Album, Track } from '../../types';
import { AnimatedBox, HoverLift, AnimatedList, AnimatedListItem } from '../animations';
import { formatNumber } from '../../utils/formatNumber';

interface ArtistViewProps {
  artist?: Artist | null;
  topTracks?: Track[];
  albums?: Album[];
  relatedArtists?: Artist[];
  isFollowed?: boolean;
  isLoading?: boolean;
  onPlayArtist?: () => void;
  onShuffleArtist?: () => void;
  onToggleFollow?: () => void;
  onPlayTrack?: (track: Track, trackIndex: number) => void;
  onToggleLikeTrack?: (track: Track) => void;
  onAddToQueue?: (track: Track) => void;
  onAlbumClick?: (albumId: string) => void;
  onRelatedArtistClick?: (artistId: string) => void;
  onShare?: () => void;
  likedTrackIds?: Set<string>;
}

export const ArtistView: React.FC<ArtistViewProps> = ({
  artist,
  topTracks = [],
  albums = [],
  relatedArtists = [],
  isFollowed = false,
  isLoading = false,
  onPlayArtist = () => {},
  onShuffleArtist = () => {},
  onToggleFollow = () => {},
  onPlayTrack = () => {},
  onToggleLikeTrack = () => {},
  onAddToQueue = () => {},
  onAlbumClick = () => {},
  onRelatedArtistClick = () => {},
  onShare = () => {},
  likedTrackIds = new Set(),
}) => {
  const [activeTab, setActiveTab] = useState(0);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  if (!artist) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h6" color="text.secondary">
          Artist not found
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', overflow: 'auto' }}>
      {/* Artist Header */}
      <Paper
        sx={{
          position: 'relative',
          borderRadius: 0,
          borderBottom: 1,
          borderColor: 'divider',
          backgroundImage: artist.bannerImage 
            ? `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.7)), url(${artist.bannerImage})`
            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: 'white',
          minHeight: 300,
        }}
      >
        <Box sx={{ p: 4 }}>
          <AnimatedBox variant="slide" direction="up">
            <Box sx={{ display: 'flex', gap: 4, alignItems: 'center', flexDirection: { xs: 'column', sm: 'row' } }}>
              {/* Artist Photo */}
              <Box sx={{ flexShrink: 0 }}>
                <HoverLift>
                  <Avatar
                    src={artist.image}
                    alt={`${artist.name} photo`}
                    sx={{ 
                      width: { xs: 150, sm: 200 }, 
                      height: { xs: 150, sm: 200 },
                      margin: '0 auto',
                      boxShadow: 3,
                    }}
                  />
                </HoverLift>
              </Box>

              {/* Artist Info */}
              <Box sx={{ flex: 1, textAlign: { xs: 'center', sm: 'left' } }}>
                <Stack spacing={2}>
                  <Box>
                    <Typography variant="overline">
                      Artist
                    </Typography>
                    <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
                      {artist.name}
                    </Typography>
                  </Box>

                  {/* Stats */}
                  <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
                    {artist.monthlyListeners && (
                      <Typography variant="body1">
                        {formatNumber(artist.monthlyListeners)} monthly listeners
                      </Typography>
                    )}
                    {artist.followers && (
                      <Typography variant="body1">
                        {formatNumber(artist.followers)} followers
                      </Typography>
                    )}
                  </Stack>

                  {/* Genres */}
                  {artist.genres && (
                    <Stack direction="row" spacing={0.5} flexWrap="wrap">
                      {artist.genres.slice(0, 4).map(genre => (
                        <Chip
                          key={genre}
                          label={genre}
                          size="small"
                          sx={{ 
                            backgroundColor: 'rgba(255,255,255,0.2)',
                            color: 'white',
                          }}
                        />
                      ))}
                    </Stack>
                  )}

                  {/* Action Buttons */}
                  <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 2 }}>
                    <Button
                      variant="contained"
                      size="large"
                      startIcon={<PlayIcon />}
                      onClick={onPlayArtist}
                      sx={{ 
                        borderRadius: 8,
                        backgroundColor: 'primary.main',
                        '&:hover': { backgroundColor: 'primary.dark' },
                      }}
                    >
                      Play
                    </Button>

                    <Button
                      variant="outlined"
                      startIcon={<ShuffleIcon />}
                      onClick={onShuffleArtist}
                      sx={{ 
                        borderRadius: 8,
                        borderColor: 'rgba(255,255,255,0.5)',
                        color: 'white',
                        '&:hover': { 
                          borderColor: 'white',
                          backgroundColor: 'rgba(255,255,255,0.1)',
                        },
                      }}
                    >
                      Shuffle
                    </Button>

                    <Tooltip title={isFollowed ? 'Unfollow' : 'Follow'}>
                      <IconButton
                        onClick={onToggleFollow}
                        size="large"
                        sx={{ color: 'white' }}
                        aria-label={isFollowed ? 'Unfollow artist' : 'Follow artist'}
                      >
                        {isFollowed ? (
                          <LikeIcon sx={{ fontSize: 32 }} />
                        ) : (
                          <UnlikeIcon sx={{ fontSize: 32 }} />
                        )}
                      </IconButton>
                    </Tooltip>

                    <Tooltip title="Share artist">
                      <IconButton
                        onClick={onShare}
                        size="large"
                        sx={{ color: 'white' }}
                        aria-label="Share artist"
                      >
                        <ShareIcon sx={{ fontSize: 32 }} />
                      </IconButton>
                    </Tooltip>
                  </Stack>

                  {/* External Links */}
                  {artist.externalUrls && (
                    <Stack direction="row" spacing={2}>
                      {Object.entries(artist.externalUrls).map(([platform, url]) => (
                        <Link
                          key={platform}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: 0.5,
                            color: 'rgba(255,255,255,0.8)',
                            '&:hover': { color: 'white' },
                          }}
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
        </Box>
      </Paper>

      {/* Content Tabs */}
      <Tabs
        value={activeTab}
        onChange={(_, newValue) => setActiveTab(newValue)}
        variant="fullWidth"
      >
        <Tab icon={<PopularIcon />} label="Popular" />
        <Tab icon={<AlbumIcon />} label="Albums" />
        <Tab icon={<ArtistIcon />} label="Related" />
      </Tabs>

      <Box sx={{ p: 2 }}>
        {/* Popular Tracks Tab */}
        {activeTab === 0 && (
          <AnimatedBox variant="fade">
            <Typography variant="h6" gutterBottom>
              Popular Tracks
            </Typography>
            
            {topTracks.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <PopularIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  No popular tracks available
                </Typography>
              </Box>
            ) : (
              <AnimatedList>
                <List>
                  {topTracks.map((track, index) => {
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
                              '&:hover': { backgroundColor: 'action.hover' },
                            }}
                          >
                            <ListItemAvatar>
                              <Typography variant="h6" color="text.secondary" sx={{ minWidth: 32 }}>
                                {index + 1}
                              </Typography>
                            </ListItemAvatar>

                            <ListItemAvatar>
                              <Avatar
                                src={track.artwork}
                                alt={`${track.title} artwork`}
                                variant="rounded"
                                sx={{ width: 48, height: 48 }}
                              />
                            </ListItemAvatar>

                            <ListItemText
                              primary={track.title}
                              secondary={track.album}
                              primaryTypographyProps={{ noWrap: true }}
                              secondaryTypographyProps={{ noWrap: true }}
                            />

                            <ListItemSecondaryAction>
                              <Stack direction="row" spacing={0.5} alignItems="center">
                                <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
                                  {track.duration ? formatTime(track.duration) : '--:--'}
                                </Typography>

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
          </AnimatedBox>
        )}

        {/* Albums Tab */}
        {activeTab === 1 && (
          <AnimatedBox variant="fade">
            <Typography variant="h6" gutterBottom>
              Albums
            </Typography>
            
            {albums.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <AlbumIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  No albums available
                </Typography>
              </Box>
            ) : (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'repeat(2, 1fr)',
                    sm: 'repeat(3, 1fr)',
                    md: 'repeat(4, 1fr)',
                    lg: 'repeat(6, 1fr)',
                  },
                  gap: 2,
                }}
              >
                {albums.map((album, index) => (
                    <AnimatedBox variant="scale" delay={index * 0.05}>
                      <HoverLift>
                        <Card
                          sx={{
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                          }}
                          onClick={() => onAlbumClick(album.id)}
                        >
                          <CardMedia
                            component="img"
                            height="160"
                            image={album.artwork}
                            alt={`${album.title} artwork`}
                          />
                          <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                            <Typography variant="body2" noWrap gutterBottom>
                              {album.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap>
                              {album.year} • {album.trackCount} tracks
                            </Typography>
                          </CardContent>
                        </Card>
                      </HoverLift>
                    </AnimatedBox>
                ))}
              </Box>
            )}
          </AnimatedBox>
        )}

        {/* Related Artists Tab */}
        {activeTab === 2 && (
          <AnimatedBox variant="fade">
            <Typography variant="h6" gutterBottom>
              Related Artists
            </Typography>
            
            {relatedArtists.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <ArtistIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  No related artists available
                </Typography>
              </Box>
            ) : (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'repeat(2, 1fr)',
                    sm: 'repeat(3, 1fr)',
                    md: 'repeat(4, 1fr)',
                    lg: 'repeat(6, 1fr)',
                  },
                  gap: 2,
                }}
              >
                {relatedArtists.map((relatedArtist, index) => (
                    <AnimatedBox variant="scale" delay={index * 0.05}>
                      <HoverLift>
                        <Card
                          sx={{
                            cursor: 'pointer',
                            textAlign: 'center',
                            transition: 'all 0.2s',
                          }}
                          onClick={() => onRelatedArtistClick(relatedArtist.id)}
                        >
                          <Box sx={{ p: 2 }}>
                            <Avatar
                              src={relatedArtist.image}
                              alt={`${relatedArtist.name} photo`}
                              sx={{ width: 100, height: 100, margin: '0 auto', mb: 1 }}
                            />
                            <Typography variant="body2" noWrap gutterBottom>
                              {relatedArtist.name}
                            </Typography>
                            {relatedArtist.genres && relatedArtist.genres.length > 0 && (
                              <Typography variant="caption" color="text.secondary" noWrap>
                                {relatedArtist.genres[0]}
                              </Typography>
                            )}
                            {relatedArtist.monthlyListeners && (
                              <Typography variant="caption" color="text.secondary" display="block">
                                {formatNumber(relatedArtist.monthlyListeners)} listeners
                              </Typography>
                            )}
                          </Box>
                        </Card>
                      </HoverLift>
                    </AnimatedBox>
                ))}
              </Box>
            )}
          </AnimatedBox>
        )}
      </Box>
    </Box>
  );
};