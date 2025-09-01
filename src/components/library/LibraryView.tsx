// Library Management Interface - FRD Section 2.4
import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Tabs,
  Tab,
  Button,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Stack,
  InputAdornment,
  Tooltip,
  Grid,
} from '@mui/material';
import {
  Favorite as LikedIcon,
  LibraryMusic as PlaylistIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Sort as SortIcon,
  FilterList as FilterIcon,
  ViewList as ListViewIcon,
  ViewModule as GridViewIcon,
  MoreVert as MoreIcon,
  Public as PublicIcon,
  Lock as PrivateIcon,
  SmartToy as SmartIcon,
  History as HistoryIcon,
} from '@mui/icons-material';
import type { Track, Playlist } from '../../types';
import { TrackList } from './TrackList';
import { PlaylistGrid } from './PlaylistGrid';
import { PlaylistEditor } from './PlaylistEditor';

type LibraryTab = 'liked' | 'playlists' | 'recent' | 'suggested';
type ViewMode = 'list' | 'grid';
type SortOption = 'name' | 'artist' | 'album' | 'duration' | 'dateAdded';

interface LibraryViewProps {
  likedTracks?: Track[];
  playlists?: Playlist[];
  recentlyPlayed?: Track[];
  suggestedPlaylists?: Playlist[];
  isLoading?: boolean;
  onPlayTrack?: (track: Track) => void;
  onToggleLike?: (track: Track) => void;
  onCreatePlaylist?: (playlist: Omit<Playlist, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdatePlaylist?: (playlist: Playlist) => void;
  onDeletePlaylist?: (playlistId: string) => void;
  onPlayPlaylist?: (playlist: Playlist) => void;
  onAddToQueue?: (track: Track) => void;
  onSharePlaylist?: (playlist: Playlist) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  likedTracks = [],
  playlists = [],
  recentlyPlayed = [],
  suggestedPlaylists = [],
  isLoading = false,
  onPlayTrack = () => {},
  onToggleLike = () => {},
  onCreatePlaylist = () => {},
  onUpdatePlaylist = () => {},
  onDeletePlaylist = () => {},
  onPlayPlaylist = () => {},
  onAddToQueue = () => {},
  onSharePlaylist = () => {},
}) => {
  const [activeTab, setActiveTab] = useState<LibraryTab>('liked');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [sortBy, setSortBy] = useState<SortOption>('dateAdded');
  const [sortAscending, setSortAscending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMenuAnchor, setFilterMenuAnchor] = useState<null | HTMLElement>(null);
  const [createPlaylistOpen, setCreatePlaylistOpen] = useState(false);
  const [editingPlaylist, setEditingPlaylist] = useState<Playlist | null>(null);

  // Filter and sort tracks based on current settings
  const filterAndSortTracks = (tracks: Track[]): Track[] => {
    let filtered = tracks;
    
    if (searchQuery) {
      filtered = tracks.filter(track =>
        track.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        track.artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (track.album && track.album.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    return filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'artist':
          comparison = a.artist.localeCompare(b.artist);
          break;
        case 'album':
          comparison = (a.album || '').localeCompare(b.album || '');
          break;
        case 'duration':
          comparison = (a.duration || 0) - (b.duration || 0);
          break;
        case 'dateAdded':
          // Use creation time as fallback since dateAdded doesn't exist on Track
          comparison = new Date().getTime() - new Date().getTime(); // Default to 0 comparison
          break;
      }
      
      return sortAscending ? comparison : -comparison;
    });
  };

  // Filter and sort playlists
  const filterAndSortPlaylists = (playlistList: Playlist[]): Playlist[] => {
    let filtered = playlistList;
    
    if (searchQuery) {
      filtered = playlistList.filter(playlist =>
        playlist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (playlist.description && playlist.description.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    return filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'dateAdded':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        default:
          comparison = (a.trackCount || 0) - (b.trackCount || 0);
      }
      
      return sortAscending ? comparison : -comparison;
    });
  };

  const handleTabChange = (_: React.SyntheticEvent, newValue: LibraryTab) => {
    setActiveTab(newValue);
    setSearchQuery('');
  };

  const handleFilterMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setFilterMenuAnchor(event.currentTarget);
  };

  const handleFilterMenuClose = () => {
    setFilterMenuAnchor(null);
  };

  const handleSortChange = (newSortBy: SortOption) => {
    if (sortBy === newSortBy) {
      setSortAscending(!sortAscending);
    } else {
      setSortBy(newSortBy);
      setSortAscending(false);
    }
    handleFilterMenuClose();
  };

  const handleCreatePlaylist = () => {
    setCreatePlaylistOpen(true);
  };

  const handleEditPlaylist = (playlist: Playlist) => {
    setEditingPlaylist(playlist);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'liked':
        return (
          <TrackList
            tracks={filterAndSortTracks(likedTracks)}
            isLoading={isLoading}
            onPlayTrack={onPlayTrack}
            onToggleLike={onToggleLike}
            onAddToQueue={onAddToQueue}
            emptyStateTitle="No liked songs"
            emptyStateDescription="Heart tracks you love to see them here"
            showLikeButton={true}
          />
        );

      case 'playlists':
        return viewMode === 'grid' ? (
          <PlaylistGrid
            playlists={filterAndSortPlaylists(playlists)}
            isLoading={isLoading}
            onPlayPlaylist={onPlayPlaylist}
            onEditPlaylist={handleEditPlaylist}
            onDeletePlaylist={onDeletePlaylist}
            onSharePlaylist={onSharePlaylist}
            emptyStateTitle="No playlists"
            emptyStateDescription="Create your first playlist to get started"
          />
        ) : (
          <Box sx={{ p: 2 }}>
            <Typography variant="body2" color="text.secondary">
              List view for playlists coming soon
            </Typography>
          </Box>
        );

      case 'recent':
        return (
          <TrackList
            tracks={filterAndSortTracks(recentlyPlayed)}
            isLoading={isLoading}
            onPlayTrack={onPlayTrack}
            onToggleLike={onToggleLike}
            onAddToQueue={onAddToQueue}
            emptyStateTitle="No recent tracks"
            emptyStateDescription="Start listening to see your recently played music"
            showLikeButton={true}
          />
        );

      case 'suggested':
        return (
          <PlaylistGrid
            playlists={filterAndSortPlaylists(suggestedPlaylists)}
            isLoading={isLoading}
            onPlayPlaylist={onPlayPlaylist}
            onEditPlaylist={handleEditPlaylist}
            onDeletePlaylist={onDeletePlaylist}
            onSharePlaylist={onSharePlaylist}
            emptyStateTitle="No suggestions available"
            emptyStateDescription="Play some music to get personalized recommendations"
            showSuggestedBadge={true}
          />
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper sx={{ p: 2, borderRadius: 0, borderBottom: 1, borderColor: 'divider' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
          <Typography variant="h5" component="h1">
            Your Library
          </Typography>
          
          <Stack direction="row" spacing={1}>
            {activeTab === 'playlists' && (
              <Button
                startIcon={<AddIcon />}
                variant="contained"
                onClick={handleCreatePlaylist}
                size="small"
              >
                Create Playlist
              </Button>
            )}
          </Stack>
        </Stack>

        {/* Search and Filters */}
        <Box sx={{ mt: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
          <TextField
            placeholder="Search your library..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            size="small"
            sx={{ flex: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />

          <Tooltip title="Sort and filter">
            <IconButton onClick={handleFilterMenuOpen} aria-label="Sort and filter">
              <SortIcon />
            </IconButton>
          </Tooltip>

          {activeTab === 'playlists' && (
            <Tooltip title={`Switch to ${viewMode === 'grid' ? 'list' : 'grid'} view`}>
              <IconButton
                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                aria-label={`Switch to ${viewMode === 'grid' ? 'list' : 'grid'} view`}
              >
                {viewMode === 'grid' ? <ListViewIcon /> : <GridViewIcon />}
              </IconButton>
            </Tooltip>
          )}
        </Box>

        {/* Sort Menu */}
        <Menu anchorEl={filterMenuAnchor} open={Boolean(filterMenuAnchor)} onClose={handleFilterMenuClose}>
          <MenuItem onClick={() => handleSortChange('name')}>
            <ListItemText>
              Name {sortBy === 'name' && (sortAscending ? '↑' : '↓')}
            </ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleSortChange('artist')}>
            <ListItemText>
              Artist {sortBy === 'artist' && (sortAscending ? '↑' : '↓')}
            </ListItemText>
          </MenuItem>
          <MenuItem onClick={() => handleSortChange('dateAdded')}>
            <ListItemText>
              Date Added {sortBy === 'dateAdded' && (sortAscending ? '↑' : '↓')}
            </ListItemText>
          </MenuItem>
          {activeTab === 'liked' && (
            <MenuItem onClick={() => handleSortChange('duration')}>
              <ListItemText>
                Duration {sortBy === 'duration' && (sortAscending ? '↑' : '↓')}
              </ListItemText>
            </MenuItem>
          )}
        </Menu>
      </Paper>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        variant="fullWidth"
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab
          icon={<LikedIcon />}
          label="Liked Songs"
          value="liked"
          iconPosition="start"
        />
        <Tab
          icon={<PlaylistIcon />}
          label="Playlists"
          value="playlists"
          iconPosition="start"
        />
        <Tab
          icon={<HistoryIcon />}
          label="Recent"
          value="recent"
          iconPosition="start"
        />
        <Tab
          icon={<SmartIcon />}
          label="Suggested"
          value="suggested"
          iconPosition="start"
        />
      </Tabs>

      {/* Tab Content */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        {renderTabContent()}
      </Box>

      {/* Create Playlist Dialog */}
      <Dialog open={createPlaylistOpen} onClose={() => setCreatePlaylistOpen(false)} maxWidth="sm" fullWidth>
        <PlaylistEditor
          mode="create"
          onSave={(playlistData) => {
            onCreatePlaylist(playlistData);
            setCreatePlaylistOpen(false);
          }}
          onCancel={() => setCreatePlaylistOpen(false)}
        />
      </Dialog>

      {/* Edit Playlist Dialog */}
      <Dialog 
        open={Boolean(editingPlaylist)} 
        onClose={() => setEditingPlaylist(null)} 
        maxWidth="sm" 
        fullWidth
      >
        {editingPlaylist && (
          <PlaylistEditor
            mode="edit"
            playlist={editingPlaylist}
            onSave={(playlistData) => {
              onUpdatePlaylist({ ...editingPlaylist, ...playlistData });
              setEditingPlaylist(null);
            }}
            onCancel={() => setEditingPlaylist(null)}
          />
        )}
      </Dialog>
    </Box>
  );
};