import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  TextField,
  Chip,
  IconButton,
  Popover,
  Paper,
  Typography,
  Slider,
  FormControlLabel,
  Checkbox,
  Button,
  Stack,
  Autocomplete,
  useTheme,
  alpha,
  Divider,
  Collapse,
  Fade,
} from '@mui/material';
import {
  FilterList as FilterIcon,
  Close as CloseIcon,
  Search as SearchIcon,
  Tune as TuneIcon,
  Clear as ClearIcon,
  KeyboardArrowDown as ArrowDownIcon,
  KeyboardArrowUp as ArrowUpIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

export interface FilterConfig {
  search: string;
  genres: string[];
  years: [number, number];
  duration: [number, number];
  quality: string[];
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  showLikedOnly: boolean;
  showExplicitOnly: boolean;
}

interface AnimatedFiltersProps {
  filters: FilterConfig;
  onFiltersChange: (filters: FilterConfig) => void;
  availableGenres?: string[];
  availableYears?: number[];
  availableQualities?: string[];
  isLoading?: boolean;
}

const defaultFilters: FilterConfig = {
  search: '',
  genres: [],
  years: [1960, new Date().getFullYear()],
  duration: [0, 600],
  quality: [],
  sortBy: 'dateAdded',
  sortOrder: 'desc',
  showLikedOnly: false,
  showExplicitOnly: false,
};

export const AnimatedFilters: React.FC<AnimatedFiltersProps> = ({
  filters,
  onFiltersChange,
  availableGenres = ['Pop', 'Rock', 'Hip Hop', 'Electronic', 'Jazz', 'Classical', 'R&B', 'Country', 'Indie', 'Alternative'],
  availableYears = Array.from({ length: new Date().getFullYear() - 1960 + 1 }, (_, i) => 1960 + i),
  availableQualities = ['standard', 'high', 'lossless'],
  isLoading = false,
}) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['basic']));
  const searchRef = useRef<HTMLInputElement>(null);

  const isFilterActive = (filters: FilterConfig): boolean => {
    return (
      filters.search !== '' ||
      filters.genres.length > 0 ||
      filters.years[0] !== defaultFilters.years[0] ||
      filters.years[1] !== defaultFilters.years[1] ||
      filters.duration[0] !== defaultFilters.duration[0] ||
      filters.duration[1] !== defaultFilters.duration[1] ||
      filters.quality.length > 0 ||
      filters.showLikedOnly ||
      filters.showExplicitOnly
    );
  };

  const handleFilterOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleFilterClose = () => {
    setAnchorEl(null);
  };

  const updateFilters = (updates: Partial<FilterConfig>) => {
    onFiltersChange({ ...filters, ...updates });
  };

  const clearFilters = () => {
    onFiltersChange(defaultFilters);
    if (searchRef.current) {
      searchRef.current.value = '';
    }
  };

  const removeFilter = (type: string, value?: any) => {
    switch (type) {
      case 'search':
        updateFilters({ search: '' });
        if (searchRef.current) {
          searchRef.current.value = '';
        }
        break;
      case 'genre':
        updateFilters({ genres: filters.genres.filter(g => g !== value) });
        break;
      case 'quality':
        updateFilters({ quality: filters.quality.filter(q => q !== value) });
        break;
      case 'liked':
        updateFilters({ showLikedOnly: false });
        break;
      case 'explicit':
        updateFilters({ showExplicitOnly: false });
        break;
      case 'years':
        updateFilters({ years: defaultFilters.years });
        break;
      case 'duration':
        updateFilters({ duration: defaultFilters.duration });
        break;
    }
  };

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const formatDuration = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  const getActiveFiltersCount = (): number => {
    let count = 0;
    if (filters.search) count++;
    if (filters.genres.length > 0) count += filters.genres.length;
    if (filters.quality.length > 0) count += filters.quality.length;
    if (filters.showLikedOnly) count++;
    if (filters.showExplicitOnly) count++;
    if (filters.years[0] !== defaultFilters.years[0] || filters.years[1] !== defaultFilters.years[1]) count++;
    if (filters.duration[0] !== defaultFilters.duration[0] || filters.duration[1] !== defaultFilters.duration[1]) count++;
    return count;
  };

  return (
    <Box>
      {/* Search Bar */}
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <TextField
          ref={searchRef}
          placeholder="Search your music..."
          defaultValue={filters.search}
          onChange={(e) => updateFilters({ search: e.target.value })}
          size="small"
          sx={{ 
            flex: 1,
            '& .MuiOutlinedInput-root': {
              borderRadius: 3,
              bgcolor: alpha(theme.palette.background.paper, 0.8),
              backdropFilter: 'blur(10px)',
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: alpha(theme.palette.background.paper, 0.9),
                transform: 'translateY(-1px)',
              },
              '&.Mui-focused': {
                bgcolor: alpha(theme.palette.background.paper, 1),
                transform: 'translateY(-2px)',
                boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.2)}`,
              },
            },
          }}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: theme.palette.text.secondary }} />,
            endAdornment: filters.search && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
              >
                <IconButton
                  size="small"
                  onClick={() => removeFilter('search')}
                  sx={{ color: theme.palette.text.secondary }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </motion.div>
            ),
          }}
        />

        {/* Advanced Filters Button */}
        <motion.div whileTap={{ scale: 0.95 }}>
          <IconButton
            onClick={handleFilterOpen}
            sx={{
              bgcolor: alpha(theme.palette.primary.main, isFilterActive(filters) ? 0.2 : 0.1),
              color: isFilterActive(filters) ? theme.palette.primary.main : theme.palette.text.secondary,
              borderRadius: 3,
              border: `1px solid ${alpha(theme.palette.primary.main, isFilterActive(filters) ? 0.3 : 0.1)}`,
              backdropFilter: 'blur(10px)',
              transition: 'all 0.3s ease',
              '&:hover': {
                bgcolor: alpha(theme.palette.primary.main, 0.2),
                color: theme.palette.primary.main,
                transform: 'translateY(-1px)',
                boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.2)}`,
              },
              position: 'relative',
            }}
          >
            <TuneIcon />
            {getActiveFiltersCount() > 0 && (
              <Box
                sx={{
                  position: 'absolute',
                  top: -4,
                  right: -4,
                  bgcolor: theme.palette.primary.main,
                  color: theme.palette.primary.contrastText,
                  borderRadius: '50%',
                  minWidth: 20,
                  height: 20,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                }}
              >
                {getActiveFiltersCount()}
              </Box>
            )}
          </IconButton>
        </motion.div>
      </Box>

      {/* Active Filters Pills */}
      <AnimatePresence>
        {(isFilterActive(filters) || filters.search) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Box sx={{ mb: 2 }}>
              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
                {filters.search && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  >
                    <Chip
                      label={`Search: "${filters.search}"`}
                      onDelete={() => removeFilter('search')}
                      size="small"
                      sx={{
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        color: theme.palette.primary.main,
                        borderRadius: 2,
                        '& .MuiChip-deleteIcon': {
                          color: theme.palette.primary.main,
                        },
                      }}
                    />
                  </motion.div>
                )}

                {filters.genres.map((genre) => (
                  <motion.div
                    key={genre}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  >
                    <Chip
                      label={genre}
                      onDelete={() => removeFilter('genre', genre)}
                      size="small"
                      sx={{
                        bgcolor: alpha(theme.palette.secondary.main, 0.1),
                        color: theme.palette.secondary.main,
                        borderRadius: 2,
                        '& .MuiChip-deleteIcon': {
                          color: theme.palette.secondary.main,
                        },
                      }}
                    />
                  </motion.div>
                ))}

                {filters.quality.map((quality) => (
                  <motion.div
                    key={quality}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  >
                    <Chip
                      label={`Quality: ${quality}`}
                      onDelete={() => removeFilter('quality', quality)}
                      size="small"
                      sx={{
                        bgcolor: alpha(theme.palette.info.main, 0.1),
                        color: theme.palette.info.main,
                        borderRadius: 2,
                        '& .MuiChip-deleteIcon': {
                          color: theme.palette.info.main,
                        },
                      }}
                    />
                  </motion.div>
                ))}

                {filters.showLikedOnly && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  >
                    <Chip
                      label="Liked Only"
                      onDelete={() => removeFilter('liked')}
                      size="small"
                      sx={{
                        bgcolor: alpha(theme.palette.error.main, 0.1),
                        color: theme.palette.error.main,
                        borderRadius: 2,
                        '& .MuiChip-deleteIcon': {
                          color: theme.palette.error.main,
                        },
                      }}
                    />
                  </motion.div>
                )}

                {filters.showExplicitOnly && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  >
                    <Chip
                      label="Explicit Only"
                      onDelete={() => removeFilter('explicit')}
                      size="small"
                      sx={{
                        bgcolor: alpha(theme.palette.warning.main, 0.1),
                        color: theme.palette.warning.main,
                        borderRadius: 2,
                        '& .MuiChip-deleteIcon': {
                          color: theme.palette.warning.main,
                        },
                      }}
                    />
                  </motion.div>
                )}

                {isFilterActive(filters) && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                  >
                    <Button
                      onClick={clearFilters}
                      size="small"
                      startIcon={<ClearIcon />}
                      sx={{
                        color: theme.palette.text.secondary,
                        fontSize: '0.75rem',
                        minHeight: 24,
                        borderRadius: 2,
                      }}
                    >
                      Clear All
                    </Button>
                  </motion.div>
                )}
              </Stack>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Advanced Filters Popover */}
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleFilterClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          sx: {
            borderRadius: 3,
            boxShadow: `0 20px 40px ${alpha(theme.palette.common.black, 0.2)}`,
            bgcolor: alpha(theme.palette.background.paper, 0.95),
            backdropFilter: 'blur(20px)',
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            minWidth: 320,
            maxWidth: 400,
          },
        }}
      >
        <Box sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Advanced Filters
            </Typography>
            <IconButton onClick={handleFilterClose} size="small">
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Basic Filters Section */}
          <Box sx={{ mb: 2 }}>
            <Button
              onClick={() => toggleSection('basic')}
              endIcon={expandedSections.has('basic') ? <ArrowUpIcon /> : <ArrowDownIcon />}
              sx={{ 
                width: '100%', 
                justifyContent: 'space-between',
                textAlign: 'left',
                color: theme.palette.text.primary,
                fontWeight: 'medium',
              }}
            >
              Basic Filters
            </Button>
            
            <Collapse in={expandedSections.has('basic')}>
              <Box sx={{ pl: 2, pt: 2 }}>
                {/* Genres */}
                <Autocomplete
                  multiple
                  options={availableGenres}
                  value={filters.genres}
                  onChange={(_, newValue) => updateFilters({ genres: newValue })}
                  renderTags={(value, getTagProps) =>
                    value.map((option, index) => (
                      <Chip
                        variant="outlined"
                        label={option}
                        size="small"
                        {...getTagProps({ index })}
                        key={option}
                      />
                    ))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Genres"
                      placeholder="Select genres..."
                      size="small"
                      sx={{ mb: 2 }}
                    />
                  )}
                />

                {/* Quality */}
                <Autocomplete
                  multiple
                  options={availableQualities}
                  value={filters.quality}
                  onChange={(_, newValue) => updateFilters({ quality: newValue })}
                  renderTags={(value, getTagProps) =>
                    value.map((option, index) => (
                      <Chip
                        variant="outlined"
                        label={option}
                        size="small"
                        {...getTagProps({ index })}
                        key={option}
                      />
                    ))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Quality"
                      placeholder="Select quality..."
                      size="small"
                      sx={{ mb: 2 }}
                    />
                  )}
                />

                {/* Checkboxes */}
                <Stack spacing={1}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={filters.showLikedOnly}
                        onChange={(e) => updateFilters({ showLikedOnly: e.target.checked })}
                        size="small"
                      />
                    }
                    label="Show liked songs only"
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={filters.showExplicitOnly}
                        onChange={(e) => updateFilters({ showExplicitOnly: e.target.checked })}
                        size="small"
                      />
                    }
                    label="Show explicit content only"
                  />
                </Stack>
              </Box>
            </Collapse>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Advanced Filters Section */}
          <Box sx={{ mb: 2 }}>
            <Button
              onClick={() => toggleSection('advanced')}
              endIcon={expandedSections.has('advanced') ? <ArrowUpIcon /> : <ArrowDownIcon />}
              sx={{ 
                width: '100%', 
                justifyContent: 'space-between',
                textAlign: 'left',
                color: theme.palette.text.primary,
                fontWeight: 'medium',
              }}
            >
              Advanced Filters
            </Button>
            
            <Collapse in={expandedSections.has('advanced')}>
              <Box sx={{ pl: 2, pt: 2 }}>
                {/* Year Range */}
                <Box sx={{ mb: 3 }}>
                  <Typography variant="body2" sx={{ mb: 2, color: theme.palette.text.secondary }}>
                    Release Year: {filters.years[0]} - {filters.years[1]}
                  </Typography>
                  <Slider
                    value={filters.years}
                    onChange={(_, newValue) => updateFilters({ years: newValue as [number, number] })}
                    valueLabelDisplay="auto"
                    min={Math.min(...availableYears)}
                    max={Math.max(...availableYears)}
                    sx={{ mx: 1 }}
                  />
                </Box>

                {/* Duration Range */}
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ mb: 2, color: theme.palette.text.secondary }}>
                    Duration: {formatDuration(filters.duration[0])} - {formatDuration(filters.duration[1])}
                  </Typography>
                  <Slider
                    value={filters.duration}
                    onChange={(_, newValue) => updateFilters({ duration: newValue as [number, number] })}
                    valueLabelDisplay="auto"
                    valueLabelFormat={formatDuration}
                    min={0}
                    max={600}
                    sx={{ mx: 1 }}
                  />
                </Box>
              </Box>
            </Collapse>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Actions */}
          <Stack direction="row" spacing={2}>
            <Button
              onClick={clearFilters}
              variant="outlined"
              size="small"
              startIcon={<ClearIcon />}
              sx={{ flex: 1 }}
            >
              Clear All
            </Button>
            <Button
              onClick={handleFilterClose}
              variant="contained"
              size="small"
              sx={{ flex: 1 }}
            >
              Apply
            </Button>
          </Stack>
        </Box>
      </Popover>
    </Box>
  );
};