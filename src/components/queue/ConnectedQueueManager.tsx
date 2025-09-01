// Connected Queue Manager with Redux Integration - FRD Section 2.3.2
import React from 'react';
import { QueueManager } from './QueueManager';
import { useAppSelector, useAppDispatch } from '../../store';
import {
  setQueueIndex,
} from '../../store/slices/playerSlice';
import {
  reorderQueue,
  removeFromQueue,
  clearQueue,
  addToQueue,
} from '../../store/slices/queueSlice';
import {
  addPlaylist,
} from '../../store/slices/librarySlice';
import { Track, Playlist } from '../../types';

interface ConnectedQueueManagerProps {
  onClose?: () => void;
}

export const ConnectedQueueManager: React.FC<ConnectedQueueManagerProps> = ({
  onClose,
}) => {
  const dispatch = useAppDispatch();
  
  const { queue, queueIndex } = useAppSelector((state) => state.player);
  const { history } = useAppSelector((state) => state.queue);

  // Mock suggestions - in a real app, this would come from the recommendation service
  const suggestions: Track[] = [
    // These would be populated by the recommendation engine
  ];

  const handleReorder = (fromIndex: number, toIndex: number) => {
    dispatch(reorderQueue({ fromIndex, toIndex }));
  };

  const handleRemoveFromQueue = (itemId: string) => {
    dispatch(removeFromQueue(itemId));
  };

  const handlePlayFromQueue = (index: number) => {
    dispatch(setQueueIndex(index));
  };

  const handleClearQueue = () => {
    dispatch(clearQueue());
  };

  const handleSaveAsPlaylist = (name: string) => {
    if (queue.length === 0) return;

    const newPlaylist: Playlist = {
      id: `playlist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      description: `Queue saved on ${new Date().toLocaleDateString()}`,
      tracks: queue.map(item => item.track),
      createdAt: new Date(),
      updatedAt: new Date(),
      isPublic: false,
      duration: queue.reduce((total, item) => total + (item.track.duration || 0), 0),
      trackCount: queue.length,
    };

    dispatch(addPlaylist(newPlaylist));
  };

  const handleAddSuggestion = (track: Track) => {
    dispatch(addToQueue({
      track,
      source: 'suggestion',
    }));
  };

  const handleShuffleQueue = () => {
    // Create shuffled indices for reordering
    const indices = queue.map((_, index) => index);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    
    // Apply shuffled order
    indices.forEach((originalIndex, newIndex) => {
      if (originalIndex !== newIndex) {
        dispatch(reorderQueue({ fromIndex: originalIndex, toIndex: newIndex }));
      }
    });
  };

  return (
    <QueueManager
      queue={queue}
      history={history}
      currentIndex={queueIndex}
      suggestions={suggestions}
      onReorder={handleReorder}
      onRemoveFromQueue={handleRemoveFromQueue}
      onPlayFromQueue={handlePlayFromQueue}
      onClearQueue={handleClearQueue}
      onSaveAsPlaylist={handleSaveAsPlaylist}
      onAddSuggestion={handleAddSuggestion}
      onShuffleQueue={handleShuffleQueue}
      onClose={onClose}
    />
  );
};