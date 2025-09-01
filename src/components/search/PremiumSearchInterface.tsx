import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Paper,
  Typography,
  Chip,
  Avatar,
  Card,
  CardContent,
  useTheme,
  alpha,
  Stack,
  Fade,
  Slide,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  Search as SearchIcon,
  Mic as MicIcon,
  Close as CloseIcon,
  History as HistoryIcon,
  TrendingUp as TrendingIcon,
  MusicNote as MusicIcon,
  Person as PersonIcon,
  Album as AlbumIcon,
  QueueMusic as PlaylistIcon,
  Photo as ImageIcon,
  GraphicEq as WaveformIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import type { Track, Artist, Album, Playlist } from '../../types';

interface SearchSuggestion {
  id: string;
  type: 'track' | 'artist' | 'album' | 'playlist' | 'query';
  title: string;
  subtitle?: string;
  image?: string;
  data?: any;
}

interface SearchHistory {
  id: string;
  query: string;
  timestamp: Date;
  resultCount: number;
}

interface VoiceSearchState {
  isListening: boolean;
  isProcessing: boolean;
  transcript: string;
  confidence: number;
}

interface PremiumSearchInterfaceProps {
  onSearch: (query: string, filters?: any) => void;
  onVoiceSearch: (transcript: string) => void;
  onImageSearch: (image: File) => void;
  suggestions?: SearchSuggestion[];
  searchHistory?: SearchHistory[];
  isLoading?: boolean;
  placeholder?: string;
  showVoiceSearch?: boolean;
  showImageSearch?: boolean;
  showSuggestions?: boolean;
  autoFocus?: boolean;
}

const SearchSuggestionItem: React.FC<{
  suggestion: SearchSuggestion;
  onSelect: () => void;
  index: number;
}> = ({ suggestion, onSelect, index }) => {
  const theme = useTheme();
  
  const getIcon = (type: string) => {
    const icons = {
      track: <MusicIcon sx={{ color: theme.palette.primary.main }} />,
      artist: <PersonIcon sx={{ color: theme.palette.secondary.main }} />,
      album: <AlbumIcon sx={{ color: theme.palette.success.main }} />,
      playlist: <PlaylistIcon sx={{ color: theme.palette.warning.main }} />,
      query: <SearchIcon sx={{ color: theme.palette.text.secondary }} />,
    };
    return icons[type as keyof typeof icons] || icons.query;
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Box
        onClick={onSelect}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          p: 2,
          cursor: 'pointer',
          borderRadius: 2,
          transition: 'all 0.2s ease',
          '&:hover': {
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            transform: 'translateX(4px)',
          },
        }}
      >
        {suggestion.image ? (
          <Avatar
            src={suggestion.image}
            sx={{ width: 40, height: 40, borderRadius: 2 }}
          >
            {getIcon(suggestion.type)}
          </Avatar>
        ) : (
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {getIcon(suggestion.type)}
          </Box>
        )}
        
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="body1"
            sx={{
              fontWeight: 'medium',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {suggestion.title}
          </Typography>
          {suggestion.subtitle && (
            <Typography
              variant="body2"
              sx={{
                color: theme.palette.text.secondary,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {suggestion.subtitle}
            </Typography>
          )}
        </Box>
        
        <Chip
          label={suggestion.type}
          size="small"
          sx={{
            textTransform: 'capitalize',
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            fontSize: '0.7rem',
          }}
        />
      </Box>
    </motion.div>
  );
};

const VoiceSearchButton: React.FC<{
  voiceState: VoiceSearchState;
  onToggle: () => void;
}> = ({ voiceState, onToggle }) => {
  const theme = useTheme();

  return (
    <motion.div
      whileTap={{ scale: 0.95 }}
      animate={{
        scale: voiceState.isListening ? [1, 1.1, 1] : 1,
      }}
      transition={{
        repeat: voiceState.isListening ? Infinity : 0,
        duration: 0.5,
      }}
    >
      <IconButton
        onClick={onToggle}
        sx={{
          bgcolor: voiceState.isListening 
            ? alpha(theme.palette.error.main, 0.2) 
            : alpha(theme.palette.primary.main, 0.1),
          color: voiceState.isListening 
            ? theme.palette.error.main 
            : theme.palette.primary.main,
          border: voiceState.isListening 
            ? `2px solid ${theme.palette.error.main}`
            : `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
          '&:hover': {
            bgcolor: voiceState.isListening 
              ? alpha(theme.palette.error.main, 0.3) 
              : alpha(theme.palette.primary.main, 0.2),
          },
          position: 'relative',
        }}
      >
        {voiceState.isProcessing ? (
          <CircularProgress size={20} />
        ) : (
          <MicIcon />
        )}
        
        {voiceState.isListening && (
          <Box
            sx={{
              position: 'absolute',
              top: -2,
              left: -2,
              right: -2,
              bottom: -2,
              borderRadius: '50%',
              border: `2px solid ${theme.palette.error.main}`,
              animation: 'pulse 1.5s infinite',
              '@keyframes pulse': {
                '0%': { transform: 'scale(1)', opacity: 1 },
                '100%': { transform: 'scale(1.4)', opacity: 0 },
              },
            }}
          />
        )}
      </IconButton>
    </motion.div>
  );
};

export const PremiumSearchInterface: React.FC<PremiumSearchInterfaceProps> = ({
  onSearch,
  onVoiceSearch,
  onImageSearch,
  suggestions = [],
  searchHistory = [],
  isLoading = false,
  placeholder = "Search for music, artists, albums...",
  showVoiceSearch = true,
  showImageSearch = true,
  showSuggestions = true,
  autoFocus = true,
}) => {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceSearchState>({
    isListening: false,
    isProcessing: false,
    transcript: '',
    confidence: 0,
  });
  
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognition = useRef<SpeechRecognition | null>(null);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognition.current = new SpeechRecognition();
      recognition.current.continuous = false;
      recognition.current.interimResults = true;
      recognition.current.lang = 'en-US';

      recognition.current.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');

        setVoiceState(prev => ({
          ...prev,
          transcript,
          confidence: event.results[0]?.[0]?.confidence || 0,
        }));

        if (event.results[event.results.length - 1].isFinal) {
          setQuery(transcript);
          onVoiceSearch(transcript);
          setVoiceState(prev => ({ ...prev, isListening: false, isProcessing: false }));
        }
      };

      recognition.current.onerror = () => {
        setVoiceState(prev => ({ ...prev, isListening: false, isProcessing: false }));
      };

      recognition.current.onend = () => {
        setVoiceState(prev => ({ ...prev, isListening: false, isProcessing: false }));
      };
    }
  }, [onVoiceSearch]);

  const handleSearch = useCallback(() => {
    if (query.trim()) {
      onSearch(query.trim());
      setShowDropdown(false);
    }
  }, [query, onSearch]);

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      handleSearch();
    }
  };

  const handleVoiceToggle = () => {
    if (!recognition.current) return;

    if (voiceState.isListening) {
      recognition.current.stop();
      setVoiceState(prev => ({ ...prev, isListening: false }));
    } else {
      setVoiceState(prev => ({ ...prev, isListening: true, isProcessing: false, transcript: '' }));
      recognition.current.start();
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageSearch(file);
    }
  };

  const handleSuggestionSelect = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.title);
    onSearch(suggestion.title);
    setShowDropdown(false);
  };

  const clearQuery = () => {
    setQuery('');
    setShowDropdown(false);
    inputRef.current?.focus();
  };

  const sampleSuggestions: SearchSuggestion[] = [
    { id: '1', type: 'track', title: 'Flowers', subtitle: 'Miley Cyrus', image: '/api/placeholder/100/100' },
    { id: '2', type: 'artist', title: 'Taylor Swift', subtitle: '145M monthly listeners', image: '/api/placeholder/100/100' },
    { id: '3', type: 'album', title: 'Midnights', subtitle: 'Taylor Swift • 2022', image: '/api/placeholder/100/100' },
    { id: '4', type: 'playlist', title: 'Today\'s Top Hits', subtitle: '3.2M likes', image: '/api/placeholder/100/100' },
    { id: '5', type: 'query', title: 'chill indie rock' },
  ];

  const displaySuggestions = suggestions.length > 0 ? suggestions : sampleSuggestions;
  const showResults = showDropdown && (focused || query.length > 0);

  return (
    <Box sx={{ position: 'relative', maxWidth: 800, mx: 'auto' }}>
      {/* Main Search Input */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <TextField
          ref={inputRef}
          fullWidth
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            setFocused(true);
            setShowDropdown(true);
          }}
          onBlur={() => {
            // Delay hiding dropdown to allow for clicks
            setTimeout(() => setFocused(false), 200);
          }}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          autoFocus={autoFocus}
          variant="outlined"
          sx={{
            '& .MuiOutlinedInput-root': {
              height: 56,
              borderRadius: 6,
              bgcolor: alpha(theme.palette.background.paper, 0.9),
              backdropFilter: 'blur(20px)',
              border: `2px solid ${focused ? theme.palette.primary.main : alpha(theme.palette.divider, 0.2)}`,
              boxShadow: focused 
                ? `0 12px 24px ${alpha(theme.palette.primary.main, 0.2)}` 
                : `0 4px 12px ${alpha(theme.palette.common.black, 0.1)}`,
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                border: `2px solid ${alpha(theme.palette.primary.main, 0.5)}`,
                transform: 'translateY(-2px)',
              },
              '& fieldset': {
                border: 'none',
              },
            },
            '& .MuiInputBase-input': {
              fontSize: '1.1rem',
              fontWeight: 'medium',
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <motion.div
                  animate={{
                    rotate: isLoading ? 360 : 0,
                  }}
                  transition={{
                    duration: 1,
                    repeat: isLoading ? Infinity : 0,
                    ease: "linear",
                  }}
                >
                  <SearchIcon sx={{ color: theme.palette.primary.main }} />
                </motion.div>
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <Stack direction="row" spacing={1}>
                  {/* Clear Button */}
                  <AnimatePresence>
                    {query && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                      >
                        <IconButton
                          onClick={clearQuery}
                          size="small"
                          sx={{
                            bgcolor: alpha(theme.palette.text.secondary, 0.1),
                            '&:hover': {
                              bgcolor: alpha(theme.palette.text.secondary, 0.2),
                            },
                          }}
                        >
                          <ClearIcon fontSize="small" />
                        </IconButton>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Image Search */}
                  {showImageSearch && (
                    <IconButton
                      onClick={() => fileInputRef.current?.click()}
                      sx={{
                        bgcolor: alpha(theme.palette.info.main, 0.1),
                        color: theme.palette.info.main,
                        '&:hover': {
                          bgcolor: alpha(theme.palette.info.main, 0.2),
                        },
                      }}
                    >
                      <ImageIcon />
                    </IconButton>
                  )}

                  {/* Voice Search */}
                  {showVoiceSearch && (
                    <VoiceSearchButton
                      voiceState={voiceState}
                      onToggle={handleVoiceToggle}
                    />
                  )}
                </Stack>
              </InputAdornment>
            ),
          }}
        />
      </motion.div>

      {/* Voice Transcript Display */}
      <AnimatePresence>
        {voiceState.isListening && voiceState.transcript && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Paper
              sx={{
                position: 'absolute',
                top: -50,
                left: 0,
                right: 0,
                p: 2,
                bgcolor: alpha(theme.palette.info.main, 0.1),
                border: `1px solid ${theme.palette.info.main}`,
                borderRadius: 2,
                zIndex: 1000,
              }}
            >
              <Typography variant="body2" sx={{ color: theme.palette.info.main }}>
                <WaveformIcon sx={{ mr: 1, fontSize: 16 }} />
                "{voiceState.transcript}"
                {voiceState.confidence > 0 && (
                  <Chip
                    label={`${Math.round(voiceState.confidence * 100)}% confident`}
                    size="small"
                    sx={{ ml: 1 }}
                  />
                )}
              </Typography>
            </Paper>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Results Dropdown */}
      <AnimatePresence>
        {showResults && showSuggestions && (
          <Slide direction="down" in={showResults} mountOnEnter unmountOnExit>
            <Paper
              sx={{
                position: 'absolute',
                top: 64,
                left: 0,
                right: 0,
                maxHeight: 500,
                overflowY: 'auto',
                bgcolor: alpha(theme.palette.background.paper, 0.95),
                backdropFilter: 'blur(20px)',
                border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                borderRadius: 4,
                boxShadow: `0 20px 40px ${alpha(theme.palette.common.black, 0.15)}`,
                zIndex: 1000,
              }}
            >
              {/* Search History */}
              {searchHistory.length > 0 && query.length === 0 && (
                <Box sx={{ p: 2 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      color: theme.palette.text.secondary,
                      mb: 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <HistoryIcon fontSize="small" />
                    Recent Searches
                  </Typography>
                  
                  <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                    {searchHistory.slice(0, 5).map((item) => (
                      <Chip
                        key={item.id}
                        label={item.query}
                        size="small"
                        onClick={() => {
                          setQuery(item.query);
                          onSearch(item.query);
                          setShowDropdown(false);
                        }}
                        sx={{
                          bgcolor: alpha(theme.palette.primary.main, 0.1),
                          '&:hover': {
                            bgcolor: alpha(theme.palette.primary.main, 0.2),
                          },
                        }}
                      />
                    ))}
                  </Stack>
                </Box>
              )}

              {query.length === 0 && searchHistory.length > 0 && <Divider />}

              {/* Suggestions */}
              <Box>
                {query.length > 0 && (
                  <Box sx={{ p: 2, pb: 1 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{
                        color: theme.palette.text.secondary,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                      }}
                    >
                      <TrendingIcon fontSize="small" />
                      Suggestions
                    </Typography>
                  </Box>
                )}

                {displaySuggestions
                  .filter(suggestion => 
                    query.length === 0 || 
                    suggestion.title.toLowerCase().includes(query.toLowerCase())
                  )
                  .slice(0, 8)
                  .map((suggestion, index) => (
                    <SearchSuggestionItem
                      key={suggestion.id}
                      suggestion={suggestion}
                      onSelect={() => handleSuggestionSelect(suggestion)}
                      index={index}
                    />
                  ))}
              </Box>
            </Paper>
          </Slide>
        )}
      </AnimatePresence>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        style={{ display: 'none' }}
      />
    </Box>
  );
};