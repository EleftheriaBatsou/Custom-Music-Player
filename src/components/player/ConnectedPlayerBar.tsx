// Connected Player Bar with Redux Integration - FRD Section 2.3
import React from 'react';
import { PlayerBar } from './PlayerBar';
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
} from '../../store/slices/playerSlice';
import { addToHistory } from '../../store/slices/queueSlice';

interface ConnectedPlayerBarProps {
  onQueueToggle?: () => void;
  onFullscreenToggle?: () => void;
}

export const ConnectedPlayerBar: React.FC<ConnectedPlayerBarProps> = ({
  onQueueToggle,
  onFullscreenToggle,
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
  } = useAppSelector((state: RootState) => state.player);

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

  return (
    <PlayerBar
      currentTrack={currentTrack}
      isPlaying={isPlaying}
      volume={volume}
      isMuted={isMuted}
      currentTime={currentTime}
      duration={duration}
      shuffle={shuffle}
      repeat={repeat}
      playbackSpeed={playbackSpeed}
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
      onQueueToggle={onQueueToggle}
      onFullscreenToggle={onFullscreenToggle}
    />
  );
};