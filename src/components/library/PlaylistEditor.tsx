// Playlist Editor Component - FRD Section 2.4.2
import React, { useState, useEffect } from 'react';
import {
  Box,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Typography,
  Avatar,
  IconButton,
  Stack,
  Alert,
  InputAdornment,
  Tooltip,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
  Public as PublicIcon,
  Lock as PrivateIcon,
  PlaylistPlay as PlaylistPlayIcon,
} from '@mui/icons-material';
import type { Playlist } from '../../types';
import { formatDuration } from '../../utils/formatDuration';

interface PlaylistEditorProps {
  mode: 'create' | 'edit';
  playlist?: Playlist;
  onSave: (playlistData: Omit<Playlist, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

export const PlaylistEditor: React.FC<PlaylistEditorProps> = ({
  mode,
  playlist,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState(playlist?.name || '');
  const [description, setDescription] = useState(playlist?.description || '');
  const [isPublic, setIsPublic] = useState(playlist?.isPublic || false);
  const [artwork, setArtwork] = useState(playlist?.artwork || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (playlist) {
      setName(playlist.name);
      setDescription(playlist.description || '');
      setIsPublic(playlist.isPublic);
      setArtwork(playlist.artwork || '');
    }
  }, [playlist]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Playlist name is required';
    } else if (name.length > 100) {
      newErrors.name = 'Playlist name must be less than 100 characters';
    }

    if (description.length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const playlistData = {
      name: name.trim(),
      description: description.trim() || '',
      isPublic,
      artwork: artwork || undefined,
      tracks: playlist?.tracks || [],
      duration: playlist?.duration || 0,
      trackCount: playlist?.trackCount || 0,
    };

    onSave(playlistData);
  };

  const handleArtworkUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // In a real app, this would upload to a service and return a URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setArtwork(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveArtwork = () => {
    setArtwork('');
  };

  return (
    <>
      <DialogTitle>
        {mode === 'create' ? 'Create New Playlist' : 'Edit Playlist'}
      </DialogTitle>
      
      <DialogContent dividers>
        <Stack spacing={3}>
          {/* Artwork Section */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar
              src={artwork}
              alt="Playlist artwork"
              variant="rounded"
              sx={{ width: 80, height: 80 }}
            >
              <PlaylistPlayIcon sx={{ fontSize: 40 }} />
            </Avatar>
            
            <Stack spacing={1}>
              <Button
                component="label"
                variant="outlined"
                startIcon={<UploadIcon />}
                size="small"
              >
                Upload Artwork
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleArtworkUpload}
                />
              </Button>
              
              {artwork && (
                <Button
                  onClick={handleRemoveArtwork}
                  variant="text"
                  color="error"
                  size="small"
                  startIcon={<DeleteIcon />}
                >
                  Remove
                </Button>
              )}
            </Stack>
          </Box>

          {/* Basic Info */}
          <TextField
            label="Playlist Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={Boolean(errors.name)}
            helperText={errors.name}
            fullWidth
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Typography variant="caption" color="text.secondary">
                    {name.length}/100
                  </Typography>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={Boolean(errors.description)}
            helperText={errors.description || 'Optional description for your playlist'}
            fullWidth
            multiline
            rows={3}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Typography variant="caption" color="text.secondary">
                    {description.length}/500
                  </Typography>
                </InputAdornment>
              ),
            }}
          />

          {/* Privacy Settings */}
          <Box>
            <FormControlLabel
              control={
                <Switch
                  checked={isPublic}
                  onChange={(e) => setIsPublic(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {isPublic ? <PublicIcon /> : <PrivateIcon />}
                  <Typography>
                    {isPublic ? 'Public playlist' : 'Private playlist'}
                  </Typography>
                </Box>
              }
            />
            <Typography variant="body2" color="text.secondary" sx={{ ml: 4, mt: 0.5 }}>
              {isPublic 
                ? 'Anyone can find and listen to this playlist'
                : 'Only you can see and play this playlist'
              }
            </Typography>
          </Box>

          {/* Playlist Stats (for edit mode) */}
          {mode === 'edit' && playlist && (
            <Alert severity="info">
              <Stack direction="row" spacing={2} alignItems="center">
                <Typography variant="body2">
                  {playlist.trackCount} tracks
                </Typography>
                <Typography variant="body2">•</Typography>
                <Typography variant="body2">
                  {formatDuration(playlist.duration || 0)}
                </Typography>
                <Typography variant="body2">•</Typography>
                <Typography variant="body2">
                  Created {new Date(playlist.createdAt).toLocaleDateString()}
                </Typography>
              </Stack>
            </Alert>
          )}

          {/* Collaboration Settings (REQ-LIBRARY-003) */}
          {isPublic && (
            <Box>
              <Typography variant="subtitle2" gutterBottom>
                Collaboration Settings
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Collaboration features will be available in a future update
              </Typography>
            </Box>
          )}
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onCancel}>
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={!name.trim()}
        >
          {mode === 'create' ? 'Create' : 'Save Changes'}
        </Button>
      </DialogActions>
    </>
  );
};