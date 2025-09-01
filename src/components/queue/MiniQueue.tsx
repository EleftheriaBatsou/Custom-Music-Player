// Mini Queue Component for embedding - FRD Section 2.3.2
import React from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Typography,
  IconButton,
  Tooltip,
  Chip,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Clear as RemoveIcon,
} from '@mui/icons-material';
import { QueueItem } from '../../types';

interface MiniQueueProps {
  queue?: QueueItem[];
  currentIndex?: number;
  maxItems?: number;
  onPlayFromQueue?: (index: number) => void;
  onRemoveFromQueue?: (itemId: string) => void;
  onShowFullQueue?: () => void;
}

export const MiniQueue: React.FC<MiniQueueProps> = ({
  queue = [],
  currentIndex = -1,
  maxItems = 5,
  onPlayFromQueue = () => {},
  onRemoveFromQueue = () => {},
  onShowFullQueue = () => {},
}) => {
  const visibleQueue = queue.slice(0, maxItems);
  const hasMoreItems = queue.length > maxItems;

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (queue.length === 0) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          No tracks in queue
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <List dense>
        {visibleQueue.map((item, index) => {
          const isCurrentTrack = index === currentIndex;
          
          return (
            <ListItem
              key={item.id}
              sx={{
                backgroundColor: isCurrentTrack ? 'action.selected' : 'transparent',
                borderLeft: isCurrentTrack ? 3 : 0,
                borderColor: 'primary.main',
                '&:hover': {
                  backgroundColor: 'action.hover',
                },
              }}
            >
              <ListItemAvatar>
                <Avatar
                  src={item.track.artwork}
                  alt={`${item.track.title} artwork`}
                  variant="rounded"
                  sx={{ width: 32, height: 32 }}
                />
              </ListItemAvatar>

              <ListItemText
                primary={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="caption" noWrap sx={{ flex: 1 }}>
                      {item.track.title}
                    </Typography>
                    {isCurrentTrack && (
                      <Chip label="Now" size="small" color="primary" />
                    )}
                  </Box>
                }
                secondary={
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="caption" color="text.secondary" noWrap sx={{ flex: 1 }}>
                      {item.track.artist}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.track.duration ? formatTime(item.track.duration) : '--:--'}
                    </Typography>
                  </Box>
                }
              />

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Tooltip title="Play now">
                  <IconButton 
                    onClick={() => onPlayFromQueue(index)} 
                    size="small"
                    aria-label="Play this track"
                  >
                    <PlayIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Remove">
                  <IconButton 
                    onClick={() => onRemoveFromQueue(item.id)} 
                    size="small"
                    aria-label="Remove from queue"
                  >
                    <RemoveIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            </ListItem>
          );
        })}
      </List>

      {hasMoreItems && (
        <Box sx={{ p: 1, textAlign: 'center', borderTop: 1, borderColor: 'divider' }}>
          <Typography
            variant="caption"
            color="primary"
            sx={{ cursor: 'pointer', textDecoration: 'underline' }}
            onClick={onShowFullQueue}
          >
            +{queue.length - maxItems} more tracks
          </Typography>
        </Box>
      )}
    </Box>
  );
};