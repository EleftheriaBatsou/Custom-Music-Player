// What's New Modal - Feature Announcement
import React, { memo, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Box,
  Typography,
  Button,
  IconButton,
  Card,
  CardContent,
  Chip,
  Avatar,
  useTheme,
} from '@mui/material';
import {
  Close as CloseIcon,
  NewReleases as NewIcon,
  Star as StarIcon,
  BugReport as BugIcon,
  Speed as PerformanceIcon,
  Security as SecurityIcon,
  Palette as DesignIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppDispatch } from '../../store';
import { markWhatsNewSeen } from '../../store/slices/settingsSlice';
import { AnimatedBox, Pressable } from '../animations/AnimatedComponents';

interface WhatsNewModalProps {
  isOpen: boolean;
  onClose: () => void;
  version: string;
}

interface ChangelogItem {
  type: 'feature' | 'improvement' | 'fix' | 'performance' | 'security' | 'design';
  title: string;
  description: string;
  isPremium?: boolean;
}

const getChangelogForVersion = (version: string): ChangelogItem[] => {
  // In a real app, this would fetch from an API or config
  const changelogs: Record<string, ChangelogItem[]> = {
    '1.0.0': [
      {
        type: 'feature',
        title: 'Premium Audio Visualizer',
        description: 'Real-time frequency visualizations with multiple display modes and customizable effects.',
        isPremium: true,
      },
      {
        type: 'feature',
        title: 'Advanced Equalizer',
        description: '10-band equalizer with preset options and fine-tuning controls.',
        isPremium: true,
      },
      {
        type: 'feature',
        title: 'Gesture Controls',
        description: 'Swipe gestures for mobile navigation and playback control.',
        isPremium: true,
      },
      {
        type: 'feature',
        title: 'Keyboard Shortcuts',
        description: 'Comprehensive keyboard shortcuts for desktop power users.',
        isPremium: true,
      },
      {
        type: 'design',
        title: 'Custom Themes',
        description: 'Personalize your experience with custom colors and theme options.',
        isPremium: true,
      },
      {
        type: 'improvement',
        title: 'Performance Optimizations',
        description: 'Reduced memory usage and improved rendering performance across all devices.',
      },
      {
        type: 'improvement',
        title: 'Better Accessibility',
        description: 'Enhanced screen reader support and keyboard navigation.',
      },
      {
        type: 'fix',
        title: 'Playback Stability',
        description: 'Fixed issues with track transitions and queue management.',
      },
    ],
    '1.1.0': [
      {
        type: 'feature',
        title: 'Crossfade & Gapless Playback',
        description: 'Smooth transitions between tracks with customizable crossfade duration.',
        isPremium: true,
      },
      {
        type: 'feature',
        title: 'Playback Speed Control',
        description: 'Adjust playback speed from 0.5x to 2x without affecting pitch.',
        isPremium: true,
      },
      {
        type: 'improvement',
        title: 'Enhanced Queue Management',
        description: 'Drag and drop reordering with better visual feedback.',
      },
      {
        type: 'performance',
        title: 'Lazy Loading',
        description: 'Premium features now load on-demand for better performance.',
      },
    ],
  };

  return changelogs[version] || [];
};

const getTypeIcon = (type: ChangelogItem['type']) => {
  switch (type) {
    case 'feature': return <NewIcon />;
    case 'improvement': return <StarIcon />;
    case 'fix': return <BugIcon />;
    case 'performance': return <PerformanceIcon />;
    case 'security': return <SecurityIcon />;
    case 'design': return <DesignIcon />;
    default: return <NewIcon />;
  }
};

const getTypeColor = (type: ChangelogItem['type']) => {
  switch (type) {
    case 'feature': return 'success';
    case 'improvement': return 'primary';
    case 'fix': return 'warning';
    case 'performance': return 'info';
    case 'security': return 'error';
    case 'design': return 'secondary';
    default: return 'default';
  }
};

const getTypeLabel = (type: ChangelogItem['type']) => {
  switch (type) {
    case 'feature': return 'New';
    case 'improvement': return 'Improved';
    case 'fix': return 'Fixed';
    case 'performance': return 'Performance';
    case 'security': return 'Security';
    case 'design': return 'Design';
    default: return 'Update';
  }
};

export const WhatsNewModal: React.FC<WhatsNewModalProps> = memo(({ isOpen, onClose, version }) => {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const changelog = getChangelogForVersion(version);

  const handleClose = useCallback(() => {
    dispatch(markWhatsNewSeen(version));
    onClose();
  }, [dispatch, version, onClose]);

  const featuresCount = changelog.filter(item => item.type === 'feature').length;
  const improvementsCount = changelog.filter(item => item.type === 'improvement' || item.type === 'performance').length;
  const fixesCount = changelog.filter(item => item.type === 'fix').length;

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          maxHeight: '80vh',
        },
      }}
    >
      <DialogTitle sx={{ pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar
              sx={{
                backgroundColor: 'primary.main',
                width: 48,
                height: 48,
              }}
            >
              <NewIcon />
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight="bold">
                What's New in v{version}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {featuresCount} new features, {improvementsCount} improvements, {fixesCount} fixes
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={handleClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 0 }}>
        <Box sx={{ mb: 3, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip 
            icon={<NewIcon />} 
            label={`${featuresCount} New Features`} 
            color="success" 
            size="small" 
          />
          <Chip 
            icon={<StarIcon />} 
            label={`${improvementsCount} Improvements`} 
            color="primary" 
            size="small" 
          />
          {fixesCount > 0 && (
            <Chip 
              icon={<BugIcon />} 
              label={`${fixesCount} Fixes`} 
              color="warning" 
              size="small" 
            />
          )}
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <AnimatePresence>
            {changelog.map((item, index) => (
              <AnimatedBox
                key={`${item.type}-${index}`}
                variant="slide"
                direction="up"
                delay={index * 0.1}
              >
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card 
                    sx={{ 
                      backgroundColor: theme.palette.mode === 'dark' 
                        ? 'rgba(255,255,255,0.05)' 
                        : 'rgba(0,0,0,0.02)',
                      border: item.isPremium ? `1px solid ${theme.palette.primary.main}` : 'none',
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                        <Avatar
                          sx={{
                            backgroundColor: `${getTypeColor(item.type)}.main`,
                            width: 40,
                            height: 40,
                          }}
                        >
                          {getTypeIcon(item.type)}
                        </Avatar>
                        
                        <Box sx={{ flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Typography variant="h6" fontWeight="bold">
                              {item.title}
                            </Typography>
                            
                            <Chip
                              label={getTypeLabel(item.type)}
                              color={getTypeColor(item.type) as any}
                              size="small"
                            />
                            
                            {item.isPremium && (
                              <Chip
                                label="Premium"
                                color="primary"
                                size="small"
                                variant="outlined"
                                sx={{
                                  borderColor: 'primary.main',
                                  color: 'primary.main',
                                  fontWeight: 'bold',
                                }}
                              />
                            )}
                          </Box>
                          
                          <Typography variant="body2" color="text.secondary">
                            {item.description}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatedBox>
            ))}
          </AnimatePresence>
        </Box>

        {/* Premium CTA */}
        <Box sx={{ mt: 4, p: 3, backgroundColor: 'rgba(33, 150, 243, 0.1)', borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom>
            Enjoying the Premium Features?
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            You have access to all premium features including the audio visualizer, 
            advanced equalizer, custom themes, and more!
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
            <Pressable>
              <Button 
                variant="contained" 
                color="primary"
                onClick={handleClose}
              >
                Start Exploring
              </Button>
            </Pressable>
            <Button 
              variant="outlined" 
              color="primary"
              onClick={handleClose}
            >
              Maybe Later
            </Button>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
});

WhatsNewModal.displayName = 'WhatsNewModal';