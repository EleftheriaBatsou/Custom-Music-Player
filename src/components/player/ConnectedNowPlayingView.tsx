// Connected Now Playing View with Redux Integration - FRD REQ-NOW-001
import React from 'react';
import { NowPlayingView } from './NowPlayingView';
import { useAppSelector, useAppDispatch } from '../../store';
import type { RootState } from '../../store';
import {
  play,
  pause,
  nextTrack,
  previousTrack,
  seek,
  setVolume,
  toggleMute,
  toggleShuffle,
  cycleRepeat,
  setPlaybackSpeed,
  setQueueIndex,
} from '../../store/slices/playerSlice';
import {
  addToHistory,
} from '../../store/slices/queueSlice';
import {
  toggleLikeTrack,
} from '../../store/slices/librarySlice';

interface ConnectedNowPlayingViewProps {
  onClose?: () => void;
}

export const ConnectedNowPlayingView: React.FC<ConnectedNowPlayingViewProps> = ({
  onClose,
}) => {
  const dispatch = useAppDispatch();
  
  const {
    currentTrack,
    isPlaying,
    volume,
    isMuted,
    currentTime,
    duration,
    shuffle,
    repeat,
    playbackSpeed,
    queue,
    queueIndex,
  } = useAppSelector((state: RootState) => state.player);

  const { likedTracks } = useAppSelector((state: RootState) => state.library);

  // Check if current track is liked
  const isLiked = currentTrack ? likedTracks.some(track => track.id === currentTrack.id) : false;

  // Mock lyrics - in a real app, this would come from the lyrics service
  const lyrics = currentTrack ? [
    "Loading lyrics...",
    "",
    "Lyrics will be displayed here",
    "when available from the service",
  ] : [];

  const handlePlay = () => {
    dispatch(play());
  };

  const handlePause = () => {
    dispatch(pause());
  };

  const handlePrevious = () => {
    dispatch(previousTrack());
  };

  const handleNext = () => {
    if (currentTrack) {
      const queueItem = {
        track: currentTrack,
        id: `history_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        addedAt: new Date(),
        source: 'player' as const,
      };
      dispatch(addToHistory(queueItem));
    }
    dispatch(nextTrack());
  };

  const handleSeek = (time: number) => {
    dispatch(seek(time));
  };

  const handleVolumeChange = (newVolume: number) => {
    dispatch(setVolume(newVolume));
  };

  const handleMute = () => {
    dispatch(toggleMute());
  };

  const handleShuffleToggle = () => {
    dispatch(toggleShuffle());
  };

  const handleRepeatToggle = () => {
    dispatch(cycleRepeat());
  };

  const handleSpeedChange = (speed: number) => {
    dispatch(setPlaybackSpeed(speed));
  };

  const handleLikeToggle = () => {
    if (currentTrack) {
      dispatch(toggleLikeTrack(currentTrack));
    }
  };

  const handleQueueItemSelect = (index: number) => {
    dispatch(setQueueIndex(index));
  };

  return (
    <NowPlayingView
      currentTrack={currentTrack}
      isPlaying={isPlaying}
      volume={volume}
      isMuted={isMuted}
      currentTime={currentTime}
      duration={duration}
      shuffle={shuffle}
      repeat={repeat}
      playbackSpeed={playbackSpeed}
      queue={queue}
      queueIndex={queueIndex}
      lyrics={lyrics}
      isLiked={isLiked}
      onPlay={handlePlay}
      onPause={handlePause}
      onPrevious={handlePrevious}
      onNext={handleNext}
      onSeek={handleSeek}
      onVolumeChange={handleVolumeChange}
      onMute={handleMute}
      onShuffleToggle={handleShuffleToggle}
      onRepeatToggle={handleRepeatToggle}
      onSpeedChange={handleSpeedChange}
      onLikeToggle={handleLikeToggle}
      onClose={onClose}
      onQueueItemSelect={handleQueueItemSelect}
    />
  );
};