// Connected Library View with Redux Integration - FRD Section 2.4
import React from 'react';
import { LibraryView } from './LibraryView';
import { useAppSelector, useAppDispatch } from '../../store';
import {
  setCurrentTrack,
  play,
  setQueue,
} from '../../store/slices/playerSlice';
import {
  addToQueue,
} from '../../store/slices/queueSlice';
import {
  toggleLikeTrack,
  addPlaylist,
  updatePlaylist,
  removePlaylist,
} from '../../store/slices/librarySlice';
import type { Track, Playlist } from '../../types';

export const ConnectedLibraryView: React.FC = () => {
  const dispatch = useAppDispatch();
  
  const { likedTracks, playlists, recentlyPlayed, isLoading } = useAppSelector((state) => state.library);

  // Mock suggested playlists - in a real app, this would come from recommendation service
  const suggestedPlaylists: Playlist[] = [
    // These would be populated by the recommendation engine
  ];

  const handlePlayTrack = (track: Track) => {
    dispatch(setCurrentTrack(track));
    dispatch(play());
  };

  const handleToggleLike = (track: Track) => {
    dispatch(toggleLikeTrack(track));
  };

  const handleCreatePlaylist = (playlistData: Omit<Playlist, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newPlaylist: Playlist = {
      ...playlistData,
      id: `playlist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    dispatch(addPlaylist(newPlaylist));
  };

  const handleUpdatePlaylist = (playlist: Playlist) => {
    const updatedPlaylist = {
      ...playlist,
      updatedAt: new Date(),
    };
    
    dispatch(updatePlaylist(updatedPlaylist));
  };

  const handleDeletePlaylist = (playlistId: string) => {
    dispatch(removePlaylist(playlistId));
  };

  const handlePlayPlaylist = (playlist: Playlist) => {
    if (playlist.tracks && playlist.tracks.length > 0) {
      // Create queue items from playlist tracks
      const queueItems = playlist.tracks.map((track, index) => ({
        track,
        id: `playlist_${playlist.id}_${index}_${Date.now()}`,
        addedAt: new Date(),
        source: 'playlist' as const,
      }));

      // Set the queue and start playing the first track
      dispatch(setQueue({ queue: queueItems, index: 0 }));
      dispatch(play());
    }
  };

  const handleAddToQueue = (track: Track) => {
    dispatch(addToQueue({
      track,
      source: 'playlist',
    }));
  };

  const handleSharePlaylist = (playlist: Playlist) => {
    // In a real app, this would open a share dialog or copy share URL
    if (navigator.share && playlist.isPublic) {
      navigator.share({
        title: playlist.name,
        text: `Check out this playlist: ${playlist.name}`,
        url: `${window.location.origin}/playlist/${playlist.id}`,
      }).catch(console.error);
    } else {
      // Fallback: copy to clipboard
      const shareUrl = `${window.location.origin}/playlist/${playlist.id}`;
      navigator.clipboard.writeText(shareUrl).catch(console.error);
    }
  };

  return (
    <LibraryView
      likedTracks={likedTracks}
      playlists={playlists}
      recentlyPlayed={recentlyPlayed}
      suggestedPlaylists={suggestedPlaylists}
      isLoading={isLoading}
      onPlayTrack={handlePlayTrack}
      onToggleLike={handleToggleLike}
      onCreatePlaylist={handleCreatePlaylist}
      onUpdatePlaylist={handleUpdatePlaylist}
      onDeletePlaylist={handleDeletePlaylist}
      onPlayPlaylist={handlePlayPlaylist}
      onAddToQueue={handleAddToQueue}
      onSharePlaylist={handleSharePlaylist}
    />
  );
};