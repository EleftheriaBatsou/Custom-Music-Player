// Context Menu for Quick Actions - FRD REQ-NAV-005
import React, { useState, useRef } from 'react';
import {
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  MenuList,
  Paper,
  Popper,
  ClickAwayListener,
  Typography,
  Box,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  QueueMusic as AddToQueueIcon,
  Favorite as LikeIcon,
  FavoriteBorder as UnlikeIcon,
  PlaylistAdd as AddToPlaylistIcon,
  Share as ShareIcon,
  Download as DownloadIcon,
  Info as InfoIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import type { Track, Playlist, Album, Artist } from '../../types';

interface ContextMenuAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  destructive?: boolean;
  shortcut?: string;
}

interface ContextMenuProps {
  open: boolean;
  anchorEl: Element | null;
  onClose: () => void;
  actions: ContextMenuAction[];
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  open,
  anchorEl,
  onClose,
  actions,
}) => {
  return (
    <Menu
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      PaperProps={{
        elevation: 8,
        sx: {
          overflow: 'visible',
          filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
          mt: 1.5,
          minWidth: 200,
          '&:before': {
            content: '""',
            display: 'block',
            position: 'absolute',
            top: 0,
            right: 14,
            width: 10,
            height: 10,
            bgcolor: 'background.paper',
            transform: 'translateY(-50%) rotate(45deg)',
            zIndex: 0,
          },
        },
      }}
      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
    >
      {actions.map((action, index) => {
        if (action.id === 'divider') {
          return <Divider key={index} />;
        }

        return (
          <MenuItem
            key={action.id}
            onClick={() => {
              action.onClick();
              onClose();
            }}
            disabled={action.disabled}
            sx={{
              ...(action.destructive && {
                color: 'error.main',
                '&:hover': {
                  backgroundColor: 'error.light',
                  color: 'error.contrastText',
                },
              }),
            }}
          >
            <ListItemIcon
              sx={{
                color: action.destructive ? 'error.main' : 'inherit',
              }}
            >
              {action.icon}
            </ListItemIcon>
            <ListItemText>{action.label}</ListItemText>
            {action.shortcut && (
              <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                {action.shortcut}
              </Typography>
            )}
          </MenuItem>
        );
      })}
    </Menu>
  );
};

// Context menu hook for different content types
export const useContextMenu = () => {
  const [anchorEl, setAnchorEl] = useState<Element | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const openMenu = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setIsOpen(true);
  };

  const closeMenu = () => {
    setAnchorEl(null);
    setIsOpen(false);
  };

  // Generate context menu actions for tracks
  const getTrackActions = (
    track: Track,
    callbacks: {
      onPlay?: () => void;
      onPause?: () => void;
      onAddToQueue?: () => void;
      onToggleLike?: () => void;
      onAddToPlaylist?: () => void;
      onShare?: () => void;
      onDownload?: () => void;
      onShowInfo?: () => void;
    }
  ): ContextMenuAction[] => [
    {
      id: 'play',
      label: 'Play',
      icon: <PlayIcon />,
      onClick: callbacks.onPlay || (() => {}),
      shortcut: 'Space',
    },
    {
      id: 'add-to-queue',
      label: 'Add to Queue',
      icon: <AddToQueueIcon />,
      onClick: callbacks.onAddToQueue || (() => {}),
    },
    { id: 'divider', label: '', icon: null, onClick: () => {} },
    {
      id: 'like',
      label: track.isLiked ? 'Unlike' : 'Like',
      icon: track.isLiked ? <UnlikeIcon /> : <LikeIcon />,
      onClick: callbacks.onToggleLike || (() => {}),
    },
    {
      id: 'add-to-playlist',
      label: 'Add to Playlist',
      icon: <AddToPlaylistIcon />,
      onClick: callbacks.onAddToPlaylist || (() => {}),
    },
    { id: 'divider', label: '', icon: null, onClick: () => {} },
    {
      id: 'share',
      label: 'Share',
      icon: <ShareIcon />,
      onClick: callbacks.onShare || (() => {}),
    },
    {
      id: 'download',
      label: 'Download',
      icon: <DownloadIcon />,
      onClick: callbacks.onDownload || (() => {}),
      disabled: true, // Disabled per FRD constraints
    },
    {
      id: 'info',
      label: 'Song Info',
      icon: <InfoIcon />,
      onClick: callbacks.onShowInfo || (() => {}),
    },
  ];

  // Generate context menu actions for playlists
  const getPlaylistActions = (
    playlist: Playlist,
    callbacks: {
      onPlay?: () => void;
      onEdit?: () => void;
      onDelete?: () => void;
      onShare?: () => void;
      onDownload?: () => void;
      onShowInfo?: () => void;
    }
  ): ContextMenuAction[] => [
    {
      id: 'play',
      label: 'Play Playlist',
      icon: <PlayIcon />,
      onClick: callbacks.onPlay || (() => {}),
    },
    { id: 'divider', label: '', icon: null, onClick: () => {} },
    {
      id: 'edit',
      label: 'Edit Playlist',
      icon: <EditIcon />,
      onClick: callbacks.onEdit || (() => {}),
    },
    {
      id: 'share',
      label: 'Share Playlist',
      icon: <ShareIcon />,
      onClick: callbacks.onShare || (() => {}),
    },
    {
      id: 'info',
      label: 'Playlist Info',
      icon: <InfoIcon />,
      onClick: callbacks.onShowInfo || (() => {}),
    },
    { id: 'divider', label: '', icon: null, onClick: () => {} },
    {
      id: 'delete',
      label: 'Delete Playlist',
      icon: <DeleteIcon />,
      onClick: callbacks.onDelete || (() => {}),
      destructive: true,
    },
  ];

  // Generate context menu actions for albums
  const getAlbumActions = (
    album: Album,
    callbacks: {
      onPlay?: () => void;
      onAddToQueue?: () => void;
      onShare?: () => void;
      onShowInfo?: () => void;
    }
  ): ContextMenuAction[] => [
    {
      id: 'play',
      label: 'Play Album',
      icon: <PlayIcon />,
      onClick: callbacks.onPlay || (() => {}),
    },
    {
      id: 'add-to-queue',
      label: 'Add to Queue',
      icon: <AddToQueueIcon />,
      onClick: callbacks.onAddToQueue || (() => {}),
    },
    { id: 'divider', label: '', icon: null, onClick: () => {} },
    {
      id: 'share',
      label: 'Share Album',
      icon: <ShareIcon />,
      onClick: callbacks.onShare || (() => {}),
    },
    {
      id: 'info',
      label: 'Album Info',
      icon: <InfoIcon />,
      onClick: callbacks.onShowInfo || (() => {}),
    },
  ];

  // Generate context menu actions for artists
  const getArtistActions = (
    artist: Artist,
    callbacks: {
      onPlayTopSongs?: () => void;
      onFollow?: () => void;
      onShare?: () => void;
      onShowInfo?: () => void;
    }
  ): ContextMenuAction[] => [
    {
      id: 'play-top',
      label: 'Play Top Songs',
      icon: <PlayIcon />,
      onClick: callbacks.onPlayTopSongs || (() => {}),
    },
    { id: 'divider', label: '', icon: null, onClick: () => {} },
    {
      id: 'follow',
      label: 'Follow Artist',
      icon: <LikeIcon />,
      onClick: callbacks.onFollow || (() => {}),
    },
    {
      id: 'share',
      label: 'Share Artist',
      icon: <ShareIcon />,
      onClick: callbacks.onShare || (() => {}),
    },
    {
      id: 'info',
      label: 'Artist Info',
      icon: <InfoIcon />,
      onClick: callbacks.onShowInfo || (() => {}),
    },
  ];

  return {
    anchorEl,
    isOpen,
    openMenu,
    closeMenu,
    getTrackActions,
    getPlaylistActions,
    getAlbumActions,
    getArtistActions,
  };
};

// Custom context menu component for advanced use cases
interface CustomContextMenuProps {
  children: React.ReactNode;
  actions: ContextMenuAction[];
  disabled?: boolean;
}

export const CustomContextMenu: React.FC<CustomContextMenuProps> = ({
  children,
  actions,
  disabled = false,
}) => {
  const [anchorEl, setAnchorEl] = useState<Element | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const handleContextMenu = (event: React.MouseEvent) => {
    if (disabled) return;
    
    event.preventDefault();
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
    setIsOpen(true);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setIsOpen(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    // Open context menu with keyboard (accessibility)
    if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
      event.preventDefault();
      setAnchorEl(event.currentTarget as Element);
      setIsOpen(true);
    }
  };

  return (
    <>
      <Box
        onContextMenu={handleContextMenu}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        sx={{
          cursor: disabled ? 'default' : 'context-menu',
          outline: 'none',
          '&:focus-visible': {
            outline: '2px solid',
            outlineColor: 'primary.main',
            outlineOffset: '2px',
          },
        }}
        role="button"
        aria-label="Right-click or press menu key for options"
      >
        {children}
      </Box>

      <ContextMenu
        open={isOpen}
        anchorEl={anchorEl}
        onClose={handleClose}
        actions={actions}
      />
    </>
  );
};