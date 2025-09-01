// Search Bar with Real-time Suggestions - FRD REQ-NAV-003
import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  TextField,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  InputAdornment,
  Popper,
  ClickAwayListener,
  Typography,
} from '@mui/material';
import {
  Search as SearchIcon,
  Close as CloseIcon,
  History as HistoryIcon,
  TrendingUp as TrendingIcon,
  MusicNote as TrackIcon,
  Person as ArtistIcon,
  Album as AlbumIcon,
  PlaylistPlay as PlaylistIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from 'react-use';
import { searchEngine } from '../../services/search';
import { useKeyboardNavigation, useFocusManagement } from '../ui';

interface SearchBarProps {
  autoFocus?: boolean;
  onClose?: () => void;
  fullWidth?: boolean;
}

interface SearchSuggestion {
  text: string;
  type: 'query' | 'track' | 'artist' | 'album' | 'playlist' | 'history';
  icon: React.ReactNode;
  data?: any;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  autoFocus = false,
  onClose,
  fullWidth = false,
}) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const { announceToScreenReader } = useFocusManagement();
  const { handleListNavigation } = useKeyboardNavigation();

  // Debounce search query (FRD REQ-NAV-003: Real-time suggestions)
  useDebounce(
    () => {
      if (query.length >= 2) {
        fetchSuggestions(query);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    },
    300,
    [query]
  );

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const fetchSuggestions = async (searchQuery: string) => {
    setIsLoading(true);
    try {
      const results = await searchEngine.getSuggestions(searchQuery);
      
      const formattedSuggestions: SearchSuggestion[] = results.map(suggestion => ({
        text: suggestion.text,
        type: suggestion.type as any,
        icon: getIconForType(suggestion.type),
        data: suggestion,
      }));

      // Add search history suggestions
      const history = await searchEngine.getSearchHistory(5);
      const historySuggestions: SearchSuggestion[] = history
        .filter(entry => entry.query.toLowerCase().includes(searchQuery.toLowerCase()))
        .map(entry => ({
          text: entry.query,
          type: 'history' as const,
          icon: <HistoryIcon />,
          data: entry,
        }));

      const allSuggestions = [...historySuggestions, ...formattedSuggestions];
      setSuggestions(allSuggestions.slice(0, 8)); // Limit to 8 suggestions
      setShowSuggestions(allSuggestions.length > 0);
      setSelectedIndex(-1);

      // Announce to screen readers
      if (allSuggestions.length > 0) {
        announceToScreenReader(
          `${allSuggestions.length} search suggestions available`,
          'polite'
        );
      }
    } catch (error) {
      console.error('Failed to fetch suggestions:', error);
      setSuggestions([]);
      setShowSuggestions(false);
    } finally {
      setIsLoading(false);
    }
  };

  const getIconForType = (type: string): React.ReactNode => {
    switch (type) {
      case 'track':
        return <TrackIcon />;
      case 'artist':
        return <ArtistIcon />;
      case 'album':
        return <AlbumIcon />;
      case 'playlist':
        return <PlaylistIcon />;
      case 'history':
        return <HistoryIcon />;
      default:
        return <TrendingIcon />;
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setQuery(value);
    
    if (value.length === 0) {
      setShowSuggestions(false);
      setSuggestions([]);
    }
  };

  const handleInputFocus = () => {
    if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const handleSubmit = (searchQuery?: string) => {
    const finalQuery = searchQuery || query;
    if (finalQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(finalQuery.trim())}`);
      setShowSuggestions(false);
      setQuery('');
      onClose?.();
      
      // Record search
      searchEngine.search(finalQuery.trim()).catch(console.error);
    }
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    if (suggestion.type === 'history' || suggestion.type === 'query') {
      handleSubmit(suggestion.text);
    } else {
      // Navigate to specific content type
      const basePath = `/search?q=${encodeURIComponent(suggestion.text)}`;
      navigate(`${basePath}&type=${suggestion.type}`);
      setShowSuggestions(false);
      setQuery('');
      onClose?.();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!showSuggestions) {
      if (event.key === 'Enter') {
        handleSubmit();
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        handleListNavigation(
          event,
          suggestions.length,
          selectedIndex,
          setSelectedIndex
        );
        break;
      case 'Enter':
        event.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSuggestionClick(suggestions[selectedIndex]);
        } else {
          handleSubmit();
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        onClose?.();
        break;
    }
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  const handleClickAway = () => {
    setShowSuggestions(false);
    setSelectedIndex(-1);
  };

  return (
    <ClickAwayListener onClickAway={handleClickAway}>
      <Box sx={{ position: 'relative', width: fullWidth ? '100%' : 400 }}>
        <TextField
          ref={inputRef}
          value={query}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onKeyDown={handleKeyDown}
          placeholder="Search songs, artists, albums..."
          fullWidth
          variant="outlined"
          size="small"
          role="searchbox"
          aria-label="Search music"
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
          aria-controls={showSuggestions ? 'search-suggestions' : undefined}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: query && (
              <InputAdornment position="end">
                <IconButton
                  aria-label="clear search"
                  onClick={handleClear}
                  edge="end"
                  size="small"
                >
                  <CloseIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '24px',
              backgroundColor: 'background.paper',
              '&:hover': {
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'primary.main',
                },
              },
              '&.Mui-focused': {
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'primary.main',
                  borderWidth: '2px',
                },
              },
            },
          }}
        />

        {/* Search Suggestions Dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <Paper
            id="search-suggestions"
            role="listbox"
            aria-label="Search suggestions"
            sx={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              zIndex: 1300,
              mt: 1,
              maxHeight: 400,
              overflow: 'auto',
            }}
          >
            <List>
              {suggestions.map((suggestion, index) => (
                <ListItem key={`${suggestion.type}-${suggestion.text}-${index}`} disablePadding>
                  <ListItemButton
                    selected={selectedIndex === index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    role="option"
                    aria-selected={selectedIndex === index}
                    sx={{
                      '&.Mui-selected': {
                        backgroundColor: 'primary.main',
                        color: 'primary.contrastText',
                        '& .MuiListItemIcon-root': {
                          color: 'inherit',
                        },
                      },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 40 }}>
                      {suggestion.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={suggestion.text}
                      secondary={
                        suggestion.type === 'history' 
                          ? 'From search history'
                          : `Search ${suggestion.type}s`
                      }
                    />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>

            {/* Search suggestions footer */}
            <Box sx={{ p: 1, borderTop: 1, borderColor: 'divider' }}>
              <Typography variant="caption" color="text.secondary">
                Press Enter to search • Use ↑↓ to navigate • Esc to close
              </Typography>
            </Box>
          </Paper>
        )}

        {/* Loading state */}
        {isLoading && (
          <Paper
            sx={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              zIndex: 1300,
              mt: 1,
              p: 2,
              textAlign: 'center',
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Loading suggestions...
            </Typography>
          </Paper>
        )}
      </Box>
    </ClickAwayListener>
  );
};