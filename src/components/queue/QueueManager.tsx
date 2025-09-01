// Queue Management Interface - FRD Section 2.3.2
import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Avatar,
  Divider,
  Tabs,
  Tab,
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  Tooltip,
  Chip,
  Stack,
} from '@mui/material';
import {
  DragIndicator as DragIcon,
  PlayArrow as PlayIcon,
  Clear as RemoveIcon,
  MoreVert as MoreIcon,
  Save as SaveIcon,
  History as HistoryIcon,
  QueueMusic as QueueIcon,
  AutoAwesome as SuggestIcon,
  Shuffle as ShuffleIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Track, QueueItem, Playlist } from '../../types';

interface QueueManagerProps {
  queue?: QueueItem[];
  history?: QueueItem[];
  currentIndex?: number;
  suggestions?: Track[];
  onReorder?: (fromIndex: number, toIndex: number) => void;
  onRemoveFromQueue?: (itemId: string) => void;
  onPlayFromQueue?: (index: number) => void;
  onClearQueue?: () => void;
  onSaveAsPlaylist?: (name: string) => void;
  onAddSuggestion?: (track: Track) => void;
  onShuffleQueue?: () => void;
  onClose?: () => void;
}

interface SortableQueueItemProps {
  item: QueueItem;
  index: number;
  isCurrentTrack: boolean;
  onPlay: () => void;
  onRemove: () => void;
}

const SortableQueueItem: React.FC<SortableQueueItemProps> = ({
  item,
  index,
  isCurrentTrack,
  onPlay,
  onRemove,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <ListItem
      ref={setNodeRef}
      style={style}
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
        <IconButton
          {...attributes}
          {...listeners}
          size="small"
          sx={{ cursor: 'grab', '&:active': { cursor: 'grabbing' } }}
          aria-label="Drag to reorder"
        >
          <DragIcon />
        </IconButton>
      </ListItemAvatar>

      <ListItemAvatar>
        <Avatar
          src={item.track.artwork}
          alt={`${item.track.title} artwork`}
          variant="rounded"
          sx={{ width: 48, height: 48 }}
        />
      </ListItemAvatar>

      <ListItemText
        primary={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" noWrap sx={{ flex: 1 }}>
              {item.track.title}
            </Typography>
            {isCurrentTrack && (
              <Chip label="Now Playing" size="small" color="primary" />
            )}
          </Box>
        }
        secondary={
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="caption" color="text.secondary" noWrap>
              {item.track.artist}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              •
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {item.track.duration ? formatTime(item.track.duration) : '--:--'}
            </Typography>
          </Stack>
        }
        primaryTypographyProps={{ noWrap: true }}
      />

      <ListItemSecondaryAction>
        <Stack direction="row" spacing={1}>
          <Tooltip title="Play now">
            <IconButton onClick={onPlay} size="small" aria-label="Play this track">
              <PlayIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Remove from queue">
            <IconButton onClick={onRemove} size="small" aria-label="Remove from queue">
              <RemoveIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </ListItemSecondaryAction>
    </ListItem>
  );
};

// Helper function for time formatting
const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const QueueManager: React.FC<QueueManagerProps> = ({
  queue = [],
  history = [],
  currentIndex = -1,
  suggestions = [],
  onReorder = () => {},
  onRemoveFromQueue = () => {},
  onPlayFromQueue = () => {},
  onClearQueue = () => {},
  onSaveAsPlaylist = () => {},
  onAddSuggestion = () => {},
  onShuffleQueue = () => {},
  onClose = () => {},
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [playlistName, setPlaylistName] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = queue.findIndex(item => item.id === active.id);
      const newIndex = queue.findIndex(item => item.id === over.id);
      
      if (oldIndex !== -1 && newIndex !== -1) {
        onReorder(oldIndex, newIndex);
      }
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
  };

  const handleSaveAsPlaylist = () => {
    const name = playlistName || `Queue ${new Date().toLocaleDateString()}`;
    onSaveAsPlaylist(name);
    setPlaylistName('');
    handleMenuClose();
  };

  const queueDuration = queue.reduce((total, item) => total + (item.track.duration || 0), 0);

  return (
    <Paper
      sx={{
        width: { xs: '100%', sm: 400 },
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h6">Queue</Typography>
          <IconButton onClick={handleMenuOpen} aria-label="Queue options">
            <MoreIcon />
          </IconButton>
        </Box>
        
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="caption" color="text.secondary">
            {queue.length} tracks • {formatTime(queueDuration)}
          </Typography>
          <Divider orientation="vertical" flexItem />
          <Chip 
            label={`#${currentIndex + 1}`} 
            size="small" 
            color="primary" 
            variant="outlined"
          />
        </Stack>

        {/* Queue Actions Menu */}
        <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={handleMenuClose}>
          <MenuItem onClick={onShuffleQueue}>
            <ListItemIcon>
              <ShuffleIcon />
            </ListItemIcon>
            <ListItemText>Shuffle Queue</ListItemText>
          </MenuItem>
          <MenuItem onClick={handleSaveAsPlaylist}>
            <ListItemIcon>
              <SaveIcon />
            </ListItemIcon>
            <ListItemText>Save as Playlist</ListItemText>
          </MenuItem>
          <MenuItem onClick={onClearQueue}>
            <ListItemIcon>
              <ClearIcon />
            </ListItemIcon>
            <ListItemText>Clear Queue</ListItemText>
          </MenuItem>
        </Menu>
      </Box>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onChange={(_, newValue) => setActiveTab(newValue)}
        variant="fullWidth"
      >
        <Tab icon={<QueueIcon />} label="Up Next" />
        <Tab icon={<HistoryIcon />} label="History" />
        <Tab icon={<SuggestIcon />} label="Suggested" />
      </Tabs>

      {/* Tab Content */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        {/* Up Next Tab - REQ-QUEUE-001, REQ-QUEUE-002 */}
        {activeTab === 0 && (
          <Box sx={{ height: '100%', overflow: 'auto' }}>
            {queue.length === 0 ? (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <QueueIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  No tracks in queue
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Add songs to see them here
                </Typography>
              </Box>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext items={queue.map(item => item.id)} strategy={verticalListSortingStrategy}>
                  <List dense>
                    {queue.map((item, index) => (
                      <SortableQueueItem
                        key={item.id}
                        item={item}
                        index={index}
                        isCurrentTrack={index === currentIndex}
                        onPlay={() => onPlayFromQueue(index)}
                        onRemove={() => onRemoveFromQueue(item.id)}
                      />
                    ))}
                  </List>
                </SortableContext>
              </DndContext>
            )}
          </Box>
        )}

        {/* History Tab - REQ-QUEUE-003 */}
        {activeTab === 1 && (
          <Box sx={{ height: '100%', overflow: 'auto' }}>
            {history.length === 0 ? (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <HistoryIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  No listening history
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Played tracks will appear here
                </Typography>
              </Box>
            ) : (
              <List dense>
                {history.map((item, index) => (
                  <ListItem key={`${item.id}-${index}`}>
                    <ListItemAvatar>
                      <Avatar
                        src={item.track.artwork}
                        alt={`${item.track.title} artwork`}
                        variant="rounded"
                        sx={{ width: 40, height: 40 }}
                      />
                    </ListItemAvatar>
                    <ListItemText
                      primary={item.track.title}
                      secondary={item.track.artist}
                      primaryTypographyProps={{ noWrap: true }}
                      secondaryTypographyProps={{ noWrap: true }}
                    />
                    <ListItemSecondaryAction>
                      <Tooltip title="Add to queue">
                        <IconButton
                          onClick={() => onAddSuggestion(item.track)}
                          size="small"
                          aria-label="Add to queue"
                        >
                          <QueueIcon />
                        </IconButton>
                      </Tooltip>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            )}
          </Box>
        )}

        {/* Suggestions Tab - REQ-QUEUE-005 */}
        {activeTab === 2 && (
          <Box sx={{ height: '100%', overflow: 'auto' }}>
            {suggestions.length === 0 ? (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <SuggestIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  No suggestions available
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Play some music to get suggestions
                </Typography>
              </Box>
            ) : (
              <List dense>
                {suggestions.map((track, index) => (
                  <ListItem key={`suggestion-${track.id}-${index}`}>
                    <ListItemAvatar>
                      <Avatar
                        src={track.artwork}
                        alt={`${track.title} artwork`}
                        variant="rounded"
                        sx={{ width: 40, height: 40 }}
                      />
                    </ListItemAvatar>
                    <ListItemText
                      primary={track.title}
                      secondary={track.artist}
                      primaryTypographyProps={{ noWrap: true }}
                      secondaryTypographyProps={{ noWrap: true }}
                    />
                    <ListItemSecondaryAction>
                      <Tooltip title="Add to queue">
                        <IconButton
                          onClick={() => onAddSuggestion(track)}
                          size="small"
                          aria-label="Add to queue"
                        >
                          <QueueIcon />
                        </IconButton>
                      </Tooltip>
                    </ListItemSecondaryAction>
                  </ListItem>
                ))}
              </List>
            )}
          </Box>
        )}
      </Box>

      {/* Footer Actions */}
      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <Stack direction="row" spacing={1} justifyContent="space-between">
          <Button
            startIcon={<ShuffleIcon />}
            onClick={onShuffleQueue}
            size="small"
            disabled={queue.length === 0}
          >
            Shuffle
          </Button>
          <Button
            startIcon={<SaveIcon />}
            onClick={handleSaveAsPlaylist}
            size="small"
            disabled={queue.length === 0}
          >
            Save
          </Button>
          <Button
            startIcon={<ClearIcon />}
            onClick={onClearQueue}
            size="small"
            color="error"
            disabled={queue.length === 0}
          >
            Clear
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
};