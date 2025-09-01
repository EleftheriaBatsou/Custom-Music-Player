import React, { useState, useCallback } from 'react';
import {
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography,
  useTheme,
  alpha,
  Fade,
  Backdrop,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  QueueMusic as AddToQueueIcon,
  PlaylistAdd as AddToPlaylistIcon,
  Favorite as LikeIcon,
  FavoriteBorder as UnlikeIcon,
  Share as ShareIcon,
  Info as InfoIcon,
  Download as DownloadIcon,
  Radio as RadioIcon,
  Person as ArtistIcon,
  Album as AlbumIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Public as PublicIcon,
  Lock as PrivateIcon,
  ContentCopy as CopyIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import type { Track, Playlist, Album, Artist } from '../../types';

export interface ContextMenuAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  color?: string;
  disabled?: boolean;
  divider?: boolean;
}

interface GlassmorphismContextMenuProps {
  open: boolean;
  anchorPosition?: { top: number; left: number };
  onClose: () => void;
  item?: Track | Playlist | Album | Artist;
  itemType?: 'track' | 'playlist' | 'album' | 'artist';
  isPlaying?: boolean;
  isLiked?: boolean;
  actions?: ContextMenuAction[];
  onAction?: (actionId: string, item?: any) => void;
}

const getDefaultActions = (
  itemType: string,
  isPlaying: boolean = false,
  isLiked: boolean = false,
  item?: any
): ContextMenuAction[] => {
  const actions: ContextMenuAction[] = [];

  switch (itemType) {
    case 'track':
      actions.push(
        {
          id: isPlaying ? 'pause' : 'play',
          label: isPlaying ? 'Pause' : 'Play',
          icon: isPlaying ? <PauseIcon /> : <PlayIcon />,
          color: '#4CAF50',
        },
        {
          id: 'addToQueue',
          label: 'Add to queue',
          icon: <AddToQueueIcon />,
        },
        {
          id: 'like',
          label: isLiked ? 'Unlike' : 'Like',
          icon: isLiked ? <LikeIcon /> : <UnlikeIcon />,
          color: isLiked ? '#F44336' : '#FF9800',
        },
        {
          id: 'divider1',
          label: '',
          icon: null,
          divider: true,
        },
        {
          id: 'addToPlaylist',
          label: 'Add to playlist',
          icon: <AddToPlaylistIcon />,
        },
        {
          id: 'radio',
          label: 'Start radio',
          icon: <RadioIcon />,
        },
        {
          id: 'goToArtist',
          label: 'Go to artist',
          icon: <ArtistIcon />,
        },
        {
          id: 'goToAlbum',
          label: 'Go to album',
          icon: <AlbumIcon />,
        },
        {
          id: 'divider2',
          label: '',
          icon: null,
          divider: true,
        },
        {
          id: 'share',
          label: 'Share',
          icon: <ShareIcon />,
        },
        {
          id: 'download',
          label: 'Download',
          icon: <DownloadIcon />,
        },
        {
          id: 'info',
          label: 'Track info',
          icon: <InfoIcon />,
        }
      );
      break;

    case 'playlist':
      const playlist = item as Playlist;
      actions.push(
        {
          id: 'play',
          label: 'Play playlist',
          icon: <PlayIcon />,
          color: '#4CAF50',
        },
        {
          id: 'shuffle',
          label: 'Shuffle play',
          icon: <RadioIcon />,
          color: '#9C27B0',
        },
        {
          id: 'divider1',
          label: '',
          icon: null,
          divider: true,
        },
        {
          id: 'edit',
          label: 'Edit playlist',
          icon: <EditIcon />,
        },
        {
          id: 'visibility',
          label: playlist?.isPublic ? 'Make private' : 'Make public',
          icon: playlist?.isPublic ? <PrivateIcon /> : <PublicIcon />,
        },
        {
          id: 'duplicate',
          label: 'Duplicate',
          icon: <CopyIcon />,
        },
        {
          id: 'divider2',
          label: '',
          icon: null,
          divider: true,
        },
        {
          id: 'share',
          label: 'Share',
          icon: <ShareIcon />,
        },
        {
          id: 'download',
          label: 'Download',
          icon: <DownloadIcon />,
        },
        {
          id: 'divider3',
          label: '',
          icon: null,
          divider: true,
        },
        {
          id: 'delete',
          label: 'Delete playlist',
          icon: <DeleteIcon />,
          color: '#F44336',
        }
      );
      break;

    case 'album':
      actions.push(
        {
          id: 'play',
          label: 'Play album',
          icon: <PlayIcon />,
          color: '#4CAF50',
        },
        {
          id: 'shuffle',
          label: 'Shuffle play',
          icon: <RadioIcon />,
          color: '#9C27B0',
        },
        {
          id: 'like',
          label: isLiked ? 'Unlike album' : 'Like album',
          icon: isLiked ? <LikeIcon /> : <UnlikeIcon />,
          color: isLiked ? '#F44336' : '#FF9800',
        },
        {
          id: 'divider1',
          label: '',
          icon: null,
          divider: true,
        },
        {
          id: 'addToQueue',
          label: 'Add to queue',
          icon: <AddToQueueIcon />,
        },
        {
          id: 'addToPlaylist',
          label: 'Add to playlist',
          icon: <AddToPlaylistIcon />,
        },
        {
          id: 'goToArtist',
          label: 'Go to artist',
          icon: <ArtistIcon />,
        },
        {
          id: 'divider2',
          label: '',
          icon: null,
          divider: true,
        },
        {
          id: 'share',
          label: 'Share',
          icon: <ShareIcon />,
        },
        {
          id: 'download',
          label: 'Download',
          icon: <DownloadIcon />,
        },
        {
          id: 'info',
          label: 'Album info',
          icon: <InfoIcon />,
        }
      );
      break;

    case 'artist':
      actions.push(
        {
          id: 'play',
          label: 'Play artist',
          icon: <PlayIcon />,
          color: '#4CAF50',
        },
        {
          id: 'shuffle',
          label: 'Shuffle play',
          icon: <RadioIcon />,
          color: '#9C27B0',
        },
        {
          id: 'like',
          label: isLiked ? 'Unfollow' : 'Follow',
          icon: isLiked ? <LikeIcon /> : <UnlikeIcon />,
          color: isLiked ? '#F44336' : '#FF9800',
        },
        {
          id: 'divider1',
          label: '',
          icon: null,
          divider: true,
        },
        {
          id: 'radio',
          label: 'Start radio',
          icon: <RadioIcon />,
        },
        {
          id: 'addToQueue',
          label: 'Add to queue',
          icon: <AddToQueueIcon />,
        },
        {
          id: 'divider2',
          label: '',
          icon: null,
          divider: true,
        },
        {
          id: 'share',
          label: 'Share',
          icon: <ShareIcon />,
        },
        {
          id: 'info',
          label: 'Artist info',
          icon: <InfoIcon />,
        }
      );
      break;
  }

  return actions;
};

export const GlassmorphismContextMenu: React.FC<GlassmorphismContextMenuProps> = ({
  open,
  anchorPosition,
  onClose,
  item,
  itemType = 'track',
  isPlaying = false,
  isLiked = false,
  actions,
  onAction = () => {},
}) => {
  const theme = useTheme();
  const [hoveredAction, setHoveredAction] = useState<string | null>(null);

  const menuActions = actions || getDefaultActions(itemType, isPlaying, isLiked, item);

  const handleAction = useCallback((actionId: string) => {
    onAction(actionId, item);
    onClose();
  }, [onAction, item, onClose]);

  const getItemName = (item: any, type: string): string => {
    switch (type) {
      case 'track':
        return (item as Track)?.title || 'Track';
      case 'playlist':
        return (item as Playlist)?.name || 'Playlist';
      case 'album':
        return (item as Album)?.title || 'Album';
      case 'artist':
        return (item as Artist)?.name || 'Artist';
      default:
        return 'Item';
    }
  };

  return (
    <>
      {/* Custom Backdrop */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 1299,
              backgroundColor: 'transparent',
            }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <Menu
        open={open}
        onClose={onClose}
        anchorReference="anchorPosition"
        anchorPosition={anchorPosition}
        TransitionComponent={Fade}
        transitionDuration={200}
        PaperProps={{
          sx: {
            background: `linear-gradient(135deg, 
              ${alpha(theme.palette.background.paper, 0.9)}, 
              ${alpha(theme.palette.background.paper, 0.7)}
            )`,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
            borderRadius: 3,
            boxShadow: `
              0 25px 50px ${alpha(theme.palette.common.black, 0.25)},
              0 0 0 1px ${alpha(theme.palette.common.white, 0.05)}
            `,
            minWidth: 220,
            maxWidth: 280,
            overflow: 'visible',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `linear-gradient(135deg, 
                ${alpha(theme.palette.primary.main, 0.05)}, 
                ${alpha(theme.palette.secondary.main, 0.05)}
              )`,
              borderRadius: 'inherit',
              zIndex: -1,
            },
          },
        }}
        MenuListProps={{
          sx: { 
            p: 1,
            '& .MuiMenuItem-root': {
              borderRadius: 2,
              margin: '2px 0',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            },
          },
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        {/* Header with item info */}
        {item && (
          <Box sx={{ px: 2, py: 1.5, mb: 1 }}>
            <Typography
              variant="caption"
              sx={{
                color: theme.palette.text.secondary,
                textTransform: 'uppercase',
                fontWeight: 'bold',
                letterSpacing: 0.5,
              }}
            >
              {itemType}
            </Typography>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 'medium',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                mt: 0.5,
              }}
            >
              {getItemName(item, itemType)}
            </Typography>
          </Box>
        )}

        {menuActions.map((action, index) => {
          if (action.divider) {
            return (
              <Divider
                key={`divider-${index}`}
                sx={{
                  my: 1,
                  mx: 1,
                  borderColor: alpha(theme.palette.divider, 0.1),
                }}
              />
            );
          }

          return (
            <motion.div
              key={action.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05, duration: 0.2 }}
              onHoverStart={() => setHoveredAction(action.id)}
              onHoverEnd={() => setHoveredAction(null)}
            >
              <MenuItem
                onClick={() => handleAction(action.id)}
                disabled={action.disabled}
                sx={{
                  position: 'relative',
                  overflow: 'hidden',
                  '&:hover': {
                    background: `linear-gradient(135deg, 
                      ${alpha(action.color || theme.palette.primary.main, 0.15)}, 
                      ${alpha(action.color || theme.palette.primary.main, 0.1)}
                    )`,
                    transform: 'translateX(4px)',
                    '& .MuiListItemIcon-root': {
                      color: action.color || theme.palette.primary.main,
                      transform: 'scale(1.1)',
                    },
                    '& .MuiListItemText-primary': {
                      color: theme.palette.text.primary,
                      fontWeight: 'medium',
                    },
                  },
                  '&.Mui-disabled': {
                    opacity: 0.5,
                  },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '3px',
                    height: '100%',
                    background: action.color || theme.palette.primary.main,
                    transform: hoveredAction === action.id ? 'scaleY(1)' : 'scaleY(0)',
                    transformOrigin: 'center',
                    transition: 'transform 0.2s ease',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 36,
                    color: theme.palette.text.secondary,
                    transition: 'all 0.2s ease',
                  }}
                >
                  {action.icon}
                </ListItemIcon>
                <ListItemText
                  primary={action.label}
                  primaryTypographyProps={{
                    variant: 'body2',
                    sx: {
                      transition: 'all 0.2s ease',
                    },
                  }}
                />
              </MenuItem>
            </motion.div>
          );
        })}
      </Menu>
    </>
  );
};

// Hook for easy context menu usage
export const useContextMenu = () => {
  const [contextMenu, setContextMenu] = useState<{
    mouseX: number;
    mouseY: number;
    item?: any;
    itemType?: string;
  } | null>(null);

  const handleContextMenu = useCallback((event: React.MouseEvent, item?: any, itemType?: string) => {
    event.preventDefault();
    setContextMenu(
      contextMenu === null
        ? {
            mouseX: event.clientX + 2,
            mouseY: event.clientY - 6,
            item,
            itemType,
          }
        : null
    );
  }, [contextMenu]);

  const handleClose = useCallback(() => {
    setContextMenu(null);
  }, []);

  return {
    contextMenu,
    handleContextMenu,
    handleClose,
  };
};