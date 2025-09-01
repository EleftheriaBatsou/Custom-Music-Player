// Lyrics Display Component - FRD Section 2.6.1
import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  TextField,
  IconButton,
  Tooltip,
  Paper,
  Fade,
  InputAdornment,
  Stack,
  Chip,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Search as SearchIcon,
  Clear as ClearIcon,
  Fullscreen as FullscreenIcon,
  TextFields as FontSizeIcon,
  Sync as SyncIcon,
  SyncDisabled as SyncDisabledIcon,
} from '@mui/icons-material';
import { AnimatedBox, fadeVariants } from '../animations';
import { motion, AnimatePresence } from 'framer-motion';
import type { Track, LyricLine } from '../../types';

interface LyricsDisplayProps {
  lyrics?: LyricLine[];
  currentTime?: number;
  isPlaying?: boolean;
  onSeek?: (time: number) => void;
  onFullscreenToggle?: () => void;
  className?: string;
  isFullscreen?: boolean;
}

export const LyricsDisplay: React.FC<LyricsDisplayProps> = ({
  lyrics = [],
  currentTime = 0,
  isPlaying = false,
  onSeek = () => {},
  onFullscreenToggle = () => {},
  className,
  isFullscreen = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [autoScroll, setAutoScroll] = useState(true);
  const [highlightedLines, setHighlightedLines] = useState<Set<string>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);
  const activeLineRef = useRef<HTMLDivElement>(null);

  // Find current active line based on time (REQ-LYRICS-001)
  const getCurrentLineIndex = (): number => {
    if (lyrics.length === 0) return -1;
    
    for (let i = lyrics.length - 1; i >= 0; i--) {
      if (currentTime >= lyrics[i].time) {
        return i;
      }
    }
    return -1;
  };

  const currentLineIndex = getCurrentLineIndex();

  // Auto-scroll to current line (REQ-LYRICS-001)
  useEffect(() => {
    if (autoScroll && activeLineRef.current && containerRef.current) {
      const container = containerRef.current;
      const activeLine = activeLineRef.current;
      
      const containerRect = container.getBoundingClientRect();
      const lineRect = activeLine.getBoundingClientRect();
      
      const targetScrollTop = activeLine.offsetTop - container.offsetTop - (containerRect.height / 2) + (lineRect.height / 2);
      
      container.scrollTo({
        top: targetScrollTop,
        behavior: 'smooth',
      });
    }
  }, [currentLineIndex, autoScroll]);

  // Search functionality (REQ-LYRICS-002)
  useEffect(() => {
    if (searchQuery) {
      const matches = new Set<string>();
      lyrics.forEach((line: LyricLine) => {
        if (line.text.toLowerCase().includes(searchQuery.toLowerCase())) {
          matches.add(line.id);
        }
      });
      setHighlightedLines(matches);
    } else {
      setHighlightedLines(new Set());
    }
  }, [searchQuery, lyrics]);

  const handleLineClick = (line: LyricLine) => {
    onSeek(line.time);
  };

  const handleSearchClear = () => {
    setSearchQuery('');
  };

  const cycleFontSize = () => {
    const sizes: Array<'small' | 'medium' | 'large'> = ['small', 'medium', 'large'];
    const currentIndex = sizes.indexOf(fontSize);
    const nextIndex = (currentIndex + 1) % sizes.length;
    setFontSize(sizes[nextIndex]);
  };

  const getFontSizeVariant = () => {
    switch (fontSize) {
      case 'small': return 'body2';
      case 'large': return 'h6';
      default: return 'body1';
    }
  };

  const highlightText = (text: string, query: string): React.ReactNode => {
    if (!query) return text;
    
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, index) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <Box
          key={index}
          component="span"
          sx={{
            backgroundColor: 'warning.light',
            color: 'warning.contrastText',
            padding: '0 2px',
            borderRadius: 0.5,
          }}
        >
          {part}
        </Box>
      ) : (
        part
      )
    );
  };

  if (lyrics.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          p: 3,
          textAlign: 'center',
        }}
        className={className}
      >
        <motion.div
          variants={fadeVariants}
          initial="hidden"
          animate="visible"
        >
          <SearchIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No lyrics available
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Lyrics will appear here when available
          </Typography>
        </motion.div>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: isFullscreen ? 'background.default' : 'transparent',
      }}
      className={className}
    >
      {/* Controls Header */}
      <Paper
        sx={{
          p: 2,
          borderRadius: isFullscreen ? 0 : 1,
          borderBottom: 1,
          borderColor: 'divider',
        }}
        elevation={isFullscreen ? 0 : 1}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          {/* Search */}
          <TextField
            placeholder="Search lyrics..."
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
              endAdornment: searchQuery && (
                <InputAdornment position="end">
                  <IconButton onClick={handleSearchClear} size="small" aria-label="Clear search">
                    <ClearIcon />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          {/* Auto-scroll toggle */}
          <FormControlLabel
            control={
              <Switch
                checked={autoScroll}
                onChange={(e) => setAutoScroll(e.target.checked)}
                size="small"
              />
            }
            label={
              <Tooltip title="Auto-scroll to current line">
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {autoScroll ? <SyncIcon /> : <SyncDisabledIcon />}
                </Box>
              </Tooltip>
            }
          />

          {/* Font size toggle */}
          <Tooltip title="Change font size">
            <IconButton onClick={cycleFontSize} size="small" aria-label="Change font size">
              <FontSizeIcon />
            </IconButton>
          </Tooltip>

          {/* Fullscreen toggle */}
          <Tooltip title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}>
            <IconButton
              onClick={onFullscreenToggle}
              size="small"
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
              <FullscreenIcon />
            </IconButton>
          </Tooltip>
        </Stack>

        {/* Search Results Info */}
        {searchQuery && (
          <Fade in={Boolean(searchQuery)}>
            <Box sx={{ mt: 1 }}>
              <Chip
                label={`${highlightedLines.size} matches`}
                size="small"
                color="primary"
                variant="outlined"
              />
            </Box>
          </Fade>
        )}
      </Paper>

      {/* Lyrics Content (REQ-LYRICS-001: Synchronized display) */}
      <Box
        ref={containerRef}
        sx={{
          flex: 1,
          overflow: 'auto',
          p: isFullscreen ? 4 : 2,
          scrollBehavior: 'smooth',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`lyrics-${lyrics.length}`}
            variants={fadeVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {lyrics.map((line, index) => {
              const isActive = index === currentLineIndex;
              const isHighlighted = highlightedLines.has(line.id);
              const isPast = index < currentLineIndex;
              const isFuture = index > currentLineIndex;

              return (
                <motion.div
                  key={line.id}
                  ref={isActive ? activeLineRef : undefined}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <Typography
                    variant={getFontSizeVariant()}
                    onClick={() => handleLineClick(line)}
                    sx={{
                      py: isFullscreen ? 1.5 : 1,
                      px: 1,
                      cursor: 'pointer',
                      borderRadius: 1,
                      transition: 'all 0.3s ease',
                      lineHeight: isFullscreen ? 2 : 1.8,
                      textAlign: isFullscreen ? 'center' : 'left',
                      fontWeight: isActive ? 600 : 400,
                      fontSize: isFullscreen ? {
                        small: '1.25rem',
                        medium: '1.5rem',
                        large: '2rem',
                      }[fontSize] : undefined,
                      color: isActive 
                        ? 'primary.main' 
                        : isPast 
                        ? 'text.secondary' 
                        : 'text.primary',
                      backgroundColor: isActive 
                        ? 'action.selected' 
                        : isHighlighted 
                        ? 'warning.light' 
                        : 'transparent',
                      transform: isActive ? 'scale(1.05)' : 'scale(1)',
                      '&:hover': {
                        backgroundColor: isActive ? 'action.selected' : 'action.hover',
                        transform: 'scale(1.02)',
                      },
                    }}
                  >
                    {highlightText(line.text, searchQuery)}
                  </Typography>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Padding for Better Scrolling */}
        <Box sx={{ height: isFullscreen ? 200 : 100 }} />
      </Box>
    </Box>
  );
};