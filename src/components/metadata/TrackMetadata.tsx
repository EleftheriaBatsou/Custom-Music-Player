// Track Metadata Display Component - FRD Section 2.6.2
import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Avatar,
  Chip,
  Stack,
  Divider,
  IconButton,
  Tooltip,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Tabs,
  Tab,
  Grid,
  Card,
  CardContent,
  Link,
} from '@mui/material';
import {
  Album as AlbumIcon,
  Person as ArtistIcon,
  CalendarToday as YearIcon,
  MusicNote as GenreIcon,
  Schedule as DurationIcon,
  Star as RatingIcon,
  Language as LanguageIcon,
  Copyright as CopyrightIcon,
  Info as InfoIcon,
  Launch as ExternalLinkIcon,
  Share as ShareIcon,
} from '@mui/icons-material';
import type { Track, Artist, Album } from '../../types';
import { AnimatedBox, HoverLift } from '../animations';
import { formatDuration } from '../../utils/formatDuration';
import { formatBitrate } from '../../utils/formatBitrate';
import { formatFileSize } from '../../utils/formatFileSize';

interface TrackMetadataProps {
  track?: Track | null;
  artist?: Artist;
  album?: Album;
  credits?: {
    producers?: string[];
    writers?: string[];
    composers?: string[];
    engineers?: string[];
  };
  onArtistClick?: (artistId: string) => void;
  onAlbumClick?: (albumId: string) => void;
  onGenreClick?: (genre: string) => void;
  onShare?: () => void;
}

export const TrackMetadata: React.FC<TrackMetadataProps> = ({
  track,
  artist,
  album,
  credits,
  onArtistClick = () => {},
  onAlbumClick = () => {},
  onGenreClick = () => {},
  onShare = () => {},
}) => {
  const [activeTab, setActiveTab] = useState(0);

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes: number): string => {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const formatBitrate = (bitrate: number): string => {
    return `${bitrate} kbps`;
  };

  if (!track) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <InfoIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          No track selected
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Select a track to view its metadata
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header with basic track info */}
      <Paper sx={{ p: 3, borderRadius: 0, borderBottom: 1, borderColor: 'divider' }}>
        <AnimatedBox variant="slide" direction="up">
          <Stack direction="row" spacing={3}>
            {/* Album Art */}
            <HoverLift>
              <Avatar
                src={track.artwork}
                alt={`${track.title} artwork`}
                variant="rounded"
                sx={{ width: 120, height: 120, cursor: 'pointer' }}
                onClick={() => track.albumId && onAlbumClick(track.albumId)}
              />
            </HoverLift>

            {/* Basic Info */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="h4" gutterBottom noWrap>
                {track.title}
              </Typography>
              
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mb: 2 }}>
                <Chip
                  icon={<ArtistIcon />}
                  label={track.artist}
                  clickable
                  onClick={() => track.artistId && onArtistClick(track.artistId)}
                  variant="outlined"
                />
                
                {track.album && (
                  <Chip
                    icon={<AlbumIcon />}
                    label={track.album}
                    clickable
                    onClick={() => track.albumId && onAlbumClick(track.albumId)}
                    variant="outlined"
                  />
                )}

                {track.year && (
                  <Chip
                    icon={<YearIcon />}
                    label={track.year.toString()}
                    variant="outlined"
                    size="small"
                  />
                )}

                {track.genre && (
                  <Chip
                    icon={<GenreIcon />}
                    label={track.genre}
                    clickable
                    onClick={() => onGenreClick(track.genre!)}
                    variant="outlined"
                    size="small"
                  />
                )}
              </Stack>

              {/* Technical Info */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'repeat(2, 1fr)',
                    sm: 'repeat(3, 1fr)',
                  },
                  gap: 1,
                }}
              >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <DurationIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                    <Typography variant="caption" color="text.secondary">
                      {track.duration ? formatDuration(track.duration) : 'Unknown'}
                    </Typography>
                  </Stack>

                {track.bitrate && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <InfoIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {formatBitrate(track.bitrate)}
                      </Typography>
                    </Stack>
                  )}

                {track.fileSize && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <InfoIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {formatFileSize(track.fileSize)}
                      </Typography>
                    </Stack>
                  )}

                {track.language && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <LanguageIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {track.language}
                      </Typography>
                    </Stack>
                  )}

                {track.isExplicit && (
                    <Chip label="Explicit" size="small" color="warning" />
                  )}
              </Box>
            </Box>

            {/* Actions */}
            <Stack direction="column" spacing={1}>
              <Tooltip title="Share track">
                <IconButton onClick={onShare} aria-label="Share track">
                  <ShareIcon />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>
        </AnimatedBox>
      </Paper>

      {/* Detailed Information Tabs */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => setActiveTab(newValue)}
          variant="fullWidth"
        >
          <Tab label="Album Info" />
          <Tab label="Artist Info" />
          <Tab label="Credits" />
        </Tabs>

        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {/* Album Info Tab */}
          {activeTab === 0 && album && (
            <AnimatedBox variant="fade">
              <Card>
                <CardContent>
                  <Stack direction="row" spacing={2}>
                    <Avatar
                      src={album.artwork}
                      alt={`${album.title} artwork`}
                      variant="rounded"
                      sx={{ width: 80, height: 80 }}
                    />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" gutterBottom>
                        {album.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {album.artist} • {album.year}
                      </Typography>
                      <Typography variant="body2" gutterBottom>
                        {album.trackCount} tracks • {formatDuration(album.duration)}
                      </Typography>
                      {album.description && (
                        <Typography variant="body2" color="text.secondary">
                          {album.description}
                        </Typography>
                      )}
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </AnimatedBox>
          )}

          {/* Artist Info Tab */}
          {activeTab === 1 && artist && (
            <AnimatedBox variant="fade">
              <Card>
                <CardContent>
                  <Stack direction="row" spacing={2}>
                    <Avatar
                      src={artist.image}
                      alt={`${artist.name} photo`}
                      sx={{ width: 80, height: 80 }}
                    />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" gutterBottom>
                        {artist.name}
                      </Typography>
                      {artist.genres && (
                        <Stack direction="row" spacing={0.5} sx={{ mb: 1 }}>
                          {artist.genres.slice(0, 3).map(genre => (
                            <Chip
                              key={genre}
                              label={genre}
                              size="small"
                              variant="outlined"
                              clickable
                              onClick={() => onGenreClick(genre)}
                            />
                          ))}
                        </Stack>
                      )}
                      {artist.bio && (
                        <Typography variant="body2" color="text.secondary">
                          {artist.bio.length > 200 
                            ? `${artist.bio.substring(0, 200)}...` 
                            : artist.bio
                          }
                        </Typography>
                      )}
                      {artist.externalUrls && (
                        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                          {Object.entries(artist.externalUrls).map(([platform, url]) => (
                            <Link
                              key={platform}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                            >
                              <Typography variant="caption" sx={{ textTransform: 'capitalize' }}>
                                {platform}
                              </Typography>
                              <ExternalLinkIcon sx={{ fontSize: 12 }} />
                            </Link>
                          ))}
                        </Stack>
                      )}
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </AnimatedBox>
          )}

          {/* Credits Tab (REQ-META-003) */}
          {activeTab === 2 && (
            <AnimatedBox variant="fade">
              {credits ? (
                <Stack spacing={2}>
                  {credits.producers && credits.producers.length > 0 && (
                    <Card>
                      <CardContent>
                        <Typography variant="subtitle1" gutterBottom>
                          Producers
                        </Typography>
                        <Stack direction="row" spacing={0.5} flexWrap="wrap">
                          {credits.producers.map(producer => (
                            <Chip key={producer} label={producer} size="small" />
                          ))}
                        </Stack>
                      </CardContent>
                    </Card>
                  )}

                  {credits.writers && credits.writers.length > 0 && (
                    <Card>
                      <CardContent>
                        <Typography variant="subtitle1" gutterBottom>
                          Writers
                        </Typography>
                        <Stack direction="row" spacing={0.5} flexWrap="wrap">
                          {credits.writers.map(writer => (
                            <Chip key={writer} label={writer} size="small" />
                          ))}
                        </Stack>
                      </CardContent>
                    </Card>
                  )}

                  {credits.composers && credits.composers.length > 0 && (
                    <Card>
                      <CardContent>
                        <Typography variant="subtitle1" gutterBottom>
                          Composers
                        </Typography>
                        <Stack direction="row" spacing={0.5} flexWrap="wrap">
                          {credits.composers.map(composer => (
                            <Chip key={composer} label={composer} size="small" />
                          ))}
                        </Stack>
                      </CardContent>
                    </Card>
                  )}

                  {credits.engineers && credits.engineers.length > 0 && (
                    <Card>
                      <CardContent>
                        <Typography variant="subtitle1" gutterBottom>
                          Engineers
                        </Typography>
                        <Stack direction="row" spacing={0.5} flexWrap="wrap">
                          {credits.engineers.map(engineer => (
                            <Chip key={engineer} label={engineer} size="small" />
                          ))}
                        </Stack>
                      </CardContent>
                    </Card>
                  )}

                  {/* Copyright Info */}
                  {(track.copyright || track.publishedYear) && (
                    <Card>
                      <CardContent>
                        <Typography variant="subtitle1" gutterBottom>
                          Copyright Information
                        </Typography>
                        <Stack spacing={1}>
                          {track.copyright && (
                            <Stack direction="row" spacing={1} alignItems="center">
                              <CopyrightIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                              <Typography variant="body2" color="text.secondary">
                                {track.copyright}
                              </Typography>
                            </Stack>
                          )}
                          {track.publishedYear && (
                            <Stack direction="row" spacing={1} alignItems="center">
                              <YearIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                              <Typography variant="body2" color="text.secondary">
                                Published {track.publishedYear}
                              </Typography>
                            </Stack>
                          )}
                        </Stack>
                      </CardContent>
                    </Card>
                  )}
                </Stack>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <CopyrightIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body2" color="text.secondary">
                    No credits information available
                  </Typography>
                </Box>
              )}
            </AnimatedBox>
          )}
        </Box>
      </Box>
    </Box>
  );
};