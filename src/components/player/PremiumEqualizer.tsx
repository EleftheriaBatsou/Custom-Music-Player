// Premium Equalizer UI Component
import React, { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Slider,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Switch,
  FormControlLabel,
  Chip,
  useTheme
} from '@mui/material';
import {
  GraphicEq as EqualizerIcon,
  Restore as ResetIcon,
  Tune as TuneIcon,
  MusicNote,
  Psychology,
  VolumeUp
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassmorphicBox, premiumSpringConfig, RippleEffect } from '../animations/PremiumAnimations';

// EQ frequency bands (Hz)
const EQ_BANDS = [
  { freq: '60', label: '60Hz' },
  { freq: '170', label: '170Hz' },
  { freq: '310', label: '310Hz' },
  { freq: '600', label: '600Hz' },
  { freq: '1K', label: '1kHz' },
  { freq: '3K', label: '3kHz' },
  { freq: '6K', label: '6kHz' },
  { freq: '12K', label: '12kHz' },
  { freq: '14K', label: '14kHz' },
  { freq: '16K', label: '16kHz' }
];

// Preset configurations
const EQ_PRESETS = {
  flat: { name: 'Flat', values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  rock: { name: 'Rock', values: [3, 2, -1, -2, 1, 2, 3, 4, 4, 4] },
  pop: { name: 'Pop', values: [-1, 2, 3, 4, 2, -1, -2, -2, -1, -1] },
  jazz: { name: 'Jazz', values: [2, 1, 1, 2, -1, -1, 0, 1, 2, 3] },
  classical: { name: 'Classical', values: [3, 2, -1, -1, -1, 0, 1, 2, 3, 4] },
  electronic: { name: 'Electronic', values: [4, 3, 1, 0, -1, 1, 0, 1, 3, 4] },
  hiphop: { name: 'Hip Hop', values: [4, 3, 1, 2, -1, -1, 1, -1, 2, 3] },
  vocal: { name: 'Vocal', values: [-1, -2, -1, 1, 3, 3, 2, 1, 0, -1] }
};

interface PremiumEqualizerProps {
  isOpen: boolean;
  onClose: () => void;
  onEqChange?: (bands: number[]) => void;
  initialValues?: number[];
  color?: string;
}

export const PremiumEqualizer: React.FC<PremiumEqualizerProps> = ({
  isOpen,
  onClose,
  onEqChange,
  initialValues = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  color = '#2196f3'
}) => {
  const theme = useTheme();
  const [eqValues, setEqValues] = useState<number[]>(initialValues);
  const [selectedPreset, setSelectedPreset] = useState<string>('flat');
  const [is3DEnabled, setIs3DEnabled] = useState(false);
  const [bassBoost, setBassBoost] = useState(false);
  const [virtualSurround, setVirtualSurround] = useState(false);
  const [presetMenuAnchor, setPresetMenuAnchor] = useState<null | HTMLElement>(null);

  const handleEqChange = useCallback((index: number, value: number) => {
    const newValues = [...eqValues];
    newValues[index] = value;
    setEqValues(newValues);
    onEqChange?.(newValues);
  }, [eqValues, onEqChange]);

  const handlePresetSelect = useCallback((presetKey: string) => {
    const preset = EQ_PRESETS[presetKey as keyof typeof EQ_PRESETS];
    if (preset) {
      setEqValues(preset.values);
      setSelectedPreset(presetKey);
      onEqChange?.(preset.values);
    }
    setPresetMenuAnchor(null);
  }, [onEqChange]);

  const handleReset = useCallback(() => {
    setEqValues([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    setSelectedPreset('flat');
    onEqChange?.([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  }, [onEqChange]);

  const getFrequencyResponse = () => {
    // Simulate frequency response curve for visualization
    return eqValues.map((value, index) => ({
      freq: EQ_BANDS[index].freq,
      gain: value,
      x: (index / (EQ_BANDS.length - 1)) * 100,
      y: 50 - (value / 12) * 40 // Convert dB to percentage
    }));
  };

  const frequencyResponse = getFrequencyResponse();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={premiumSpringConfig.gentle}
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 1500,
          width: '90vw',
          maxWidth: '800px',
          maxHeight: '90vh',
          overflow: 'auto'
        }}
      >
        <GlassmorphicBox
          sx={{
            p: 3,
            background: `linear-gradient(135deg, 
              rgba(0,0,0,0.8) 0%, 
              rgba(33,150,243,0.1) 50%, 
              rgba(0,0,0,0.8) 100%)`,
          }}
        >
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              >
                <EqualizerIcon sx={{ fontSize: 32, color }} />
              </motion.div>
              <Typography variant="h5" color="white" fontWeight="600">
                Premium Equalizer
              </Typography>
            </Box>
            <IconButton onClick={onClose} sx={{ color: 'white' }}>
              <Box sx={{ transform: 'rotate(45deg)' }}>
                <TuneIcon />
              </Box>
            </IconButton>
          </Box>

          {/* Frequency Response Visualization */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" color="white" gutterBottom>
              Frequency Response
            </Typography>
            <Box
              sx={{
                height: 120,
                background: 'rgba(0,0,0,0.3)',
                borderRadius: 2,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <svg width="100%" height="100%" style={{ position: 'absolute' }}>
                <defs>
                  <linearGradient id="responseGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor={color} stopOpacity="0.8" />
                    <stop offset="100%" stopColor={color} stopOpacity="0.2" />
                  </linearGradient>
                </defs>
                <motion.path
                  d={`M 0,50 ${frequencyResponse.map(point => `L ${point.x}%,${point.y}`).join(' ')} L 100%,100 L 0,100 Z`}
                  fill="url(#responseGradient)"
                  stroke={color}
                  strokeWidth="2"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
                
                {/* Grid lines */}
                {[0, 25, 50, 75, 100].map(y => (
                  <line
                    key={y}
                    x1="0%"
                    y1={`${y}%`}
                    x2="100%"
                    y2={`${y}%`}
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="1"
                  />
                ))}
              </svg>
              
              {/* Center line (0 dB) */}
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: 0,
                  right: 0,
                  height: '2px',
                  background: 'rgba(255,255,255,0.3)',
                  transform: 'translateY(-50%)'
                }}
              />
            </Box>
          </Box>

          {/* Preset Selection */}
          <Box sx={{ mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6" color="white">
                Presets
              </Typography>
              <RippleEffect>
                <IconButton
                  onClick={(e) => setPresetMenuAnchor(e.currentTarget)}
                  sx={{ color }}
                >
                  <TuneIcon />
                </IconButton>
              </RippleEffect>
            </Box>
            
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {Object.entries(EQ_PRESETS).map(([key, preset]) => (
                <motion.div
                  key={key}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Chip
                    label={preset.name}
                    onClick={() => handlePresetSelect(key)}
                    variant={selectedPreset === key ? 'filled' : 'outlined'}
                    sx={{
                      color: selectedPreset === key ? 'white' : color,
                      borderColor: color,
                      backgroundColor: selectedPreset === key ? color : 'transparent',
                      '&:hover': {
                        backgroundColor: selectedPreset === key ? color : `${color}20`
                      }
                    }}
                  />
                </motion.div>
              ))}
            </Stack>
          </Box>

          {/* EQ Sliders */}
          <Box sx={{ mb: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h6" color="white">
                EQ Bands
              </Typography>
              <RippleEffect>
                <IconButton onClick={handleReset} sx={{ color }}>
                  <ResetIcon />
                </IconButton>
              </RippleEffect>
            </Box>
            
            <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 2 }}>
              {EQ_BANDS.map((band, index) => (
                <motion.div
                  key={band.freq}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, ...premiumSpringConfig.gentle }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      minWidth: 60,
                      height: 200
                    }}
                  >
                    <Typography variant="caption" color="white" sx={{ mb: 1, fontWeight: 500 }}>
                      +12
                    </Typography>
                    
                    <Slider
                      orientation="vertical"
                      value={eqValues[index]}
                      onChange={(_, value) => handleEqChange(index, value as number)}
                      min={-12}
                      max={12}
                      step={0.5}
                      sx={{
                        height: 120,
                        color,
                        '& .MuiSlider-thumb': {
                          width: 16,
                          height: 16,
                          boxShadow: `0 0 20px ${color}60`,
                          '&:hover': {
                            boxShadow: `0 0 25px ${color}80`,
                          }
                        },
                        '& .MuiSlider-track': {
                          background: `linear-gradient(to top, ${color}, ${color}80)`,
                          border: 'none'
                        },
                        '& .MuiSlider-rail': {
                          backgroundColor: 'rgba(255,255,255,0.2)'
                        }
                      }}
                    />
                    
                    <Typography variant="caption" color="white" sx={{ my: 1, fontWeight: 500 }}>
                      {eqValues[index] > 0 ? '+' : ''}{eqValues[index].toFixed(1)}
                    </Typography>
                    
                    <Typography variant="caption" color="rgba(255,255,255,0.7)" sx={{ mt: 1 }}>
                      {band.label}
                    </Typography>
                    
                    <Typography variant="caption" color="white" sx={{ mt: 1 }}>
                      -12
                    </Typography>
                  </Box>
                </motion.div>
              ))}
            </Box>
          </Box>

          {/* Audio Enhancement Features */}
          <Box>
            <Typography variant="h6" color="white" gutterBottom>
              Audio Enhancement
            </Typography>
            <Stack spacing={2}>
              <motion.div whileHover={{ x: 5 }} transition={premiumSpringConfig.gentle}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={is3DEnabled}
                      onChange={(e) => setIs3DEnabled(e.target.checked)}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': {
                          color,
                        },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: color,
                        }
                      }}
                    />
                  }
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Psychology sx={{ color }} />
                      <Typography color="white">3D Audio Enhancement</Typography>
                    </Box>
                  }
                />
              </motion.div>

              <motion.div whileHover={{ x: 5 }} transition={premiumSpringConfig.gentle}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={bassBoost}
                      onChange={(e) => setBassBoost(e.target.checked)}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': {
                          color,
                        },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: color,
                        }
                      }}
                    />
                  }
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <VolumeUp sx={{ color }} />
                      <Typography color="white">Bass Boost</Typography>
                    </Box>
                  }
                />
              </motion.div>

              <motion.div whileHover={{ x: 5 }} transition={premiumSpringConfig.gentle}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={virtualSurround}
                      onChange={(e) => setVirtualSurround(e.target.checked)}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': {
                          color,
                        },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: color,
                        }
                      }}
                    />
                  }
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <MusicNote sx={{ color }} />
                      <Typography color="white">Virtual Surround</Typography>
                    </Box>
                  }
                />
              </motion.div>
            </Stack>
          </Box>

          {/* Preset Menu */}
          <Menu
            anchorEl={presetMenuAnchor}
            open={Boolean(presetMenuAnchor)}
            onClose={() => setPresetMenuAnchor(null)}
            PaperProps={{
              sx: {
                background: 'rgba(0,0,0,0.8)',
                backdropFilter: 'blur(20px)',
                color: 'white'
              }
            }}
          >
            {Object.entries(EQ_PRESETS).map(([key, preset]) => (
              <MenuItem
                key={key}
                onClick={() => handlePresetSelect(key)}
                selected={selectedPreset === key}
                sx={{
                  '&.Mui-selected': {
                    backgroundColor: `${color}30`
                  }
                }}
              >
                {preset.name}
              </MenuItem>
            ))}
          </Menu>
        </GlassmorphicBox>
      </motion.div>

      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(10px)',
          zIndex: 1400
        }}
      />
    </AnimatePresence>
  );
};