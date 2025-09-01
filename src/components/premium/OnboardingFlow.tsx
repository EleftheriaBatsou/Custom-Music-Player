// Premium Onboarding Flow - User Introduction to Features
import React, { memo, useState, useCallback, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Button,
  IconButton,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  Chip,
  Avatar,
  useTheme,
} from '@mui/material';
import {
  Close as CloseIcon,
  PlayArrow as PlayIcon,
  Equalizer as EqualizerIcon,
  Palette as PaletteIcon,
  TouchApp as GestureIcon,
  Keyboard as KeyboardIcon,
  CloudDownload as OfflineIcon,
  Speed as SpeedIcon,
  VolumeUp as VolumeIcon,
  Shuffle as ShuffleIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '../../store';
import { completeOnboarding } from '../../store/slices/settingsSlice';
import { AnimatedBox, Pressable } from '../animations/AnimatedComponents';

interface OnboardingFlowProps {
  isOpen: boolean;
  onComplete: () => void;
}

interface OnboardingStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  features: string[];
  demoComponent?: React.ReactNode;
}

const onboardingSteps: OnboardingStep[] = [
  {
    title: 'Welcome to Premium!',
    description: 'Unlock the full potential of your music experience with advanced features designed for audio enthusiasts.',
    icon: <PlayIcon sx={{ fontSize: 48, color: 'primary.main' }} />,
    features: [
      'High-quality audio streaming',
      'Advanced audio visualizations',
      'Custom themes and appearance',
      'Gesture controls for mobile',
      'Keyboard shortcuts for desktop',
    ],
  },
  {
    title: 'Audio Visualizer',
    description: 'Watch your music come alive with real-time audio visualizations that react to frequency data.',
    icon: <EqualizerIcon sx={{ fontSize: 48, color: 'success.main' }} />,
    features: [
      'Multiple visualization modes',
      'Customizable colors and effects',
      'Performance optimized rendering',
      'Web Audio API integration',
    ],
    demoComponent: (
      <Box sx={{ height: 80, backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: 1, p: 1, display: 'flex', gap: 1, alignItems: 'end' }}>
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            style={{
              width: 8,
              backgroundColor: '#2196f3',
              borderRadius: 4,
            }}
            animate={{
              height: [10, Math.random() * 60 + 10, 10],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: i * 0.1,
            }}
          />
        ))}
      </Box>
    ),
  },
  {
    title: 'Advanced Controls',
    description: 'Take full control of your music with professional-grade features and customization options.',
    icon: <VolumeIcon sx={{ fontSize: 48, color: 'warning.main' }} />,
    features: [
      '10-band equalizer',
      'Crossfade between tracks',
      'Playback speed control',
      'Gapless playback',
      'Volume normalization',
    ],
    demoComponent: (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip label="Rock" size="small" />
          <Chip label="Jazz" size="small" />
          <Chip label="Pop" size="small" />
        </Box>
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'space-between' }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <Box
              key={i}
              sx={{
                width: 12,
                height: 60,
                backgroundColor: 'rgba(0,0,0,0.1)',
                borderRadius: 6,
                position: 'relative',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  width: '100%',
                  height: `${30 + Math.random() * 40}%`,
                  backgroundColor: 'primary.main',
                  borderRadius: 6,
                }}
              />
            </Box>
          ))}
        </Box>
      </Box>
    ),
  },
  {
    title: 'Themes & Customization',
    description: 'Personalize your music experience with custom themes, colors, and visual preferences.',
    icon: <PaletteIcon sx={{ fontSize: 48, color: 'secondary.main' }} />,
    features: [
      'Custom accent colors',
      'Dark and light themes',
      'Compact mode options',
      'Font size adjustments',
      'Animation preferences',
    ],
    demoComponent: (
      <Box sx={{ display: 'flex', gap: 2 }}>
        {['#2196f3', '#f44336', '#4caf50', '#ff9800'].map((color, i) => (
          <motion.div
            key={color}
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              backgroundColor: color,
              cursor: 'pointer',
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          />
        ))}
      </Box>
    ),
  },
  {
    title: 'Smart Controls',
    description: 'Navigate and control your music effortlessly with gesture controls and keyboard shortcuts.',
    icon: <GestureIcon sx={{ fontSize: 48, color: 'info.main' }} />,
    features: [
      'Swipe gestures on mobile',
      'Keyboard shortcuts for desktop',
      'Voice commands (coming soon)',
      'Customizable hotkeys',
    ],
    demoComponent: (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip icon={<KeyboardIcon />} label="Space" size="small" />
          <Typography variant="body2">Play/Pause</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip icon={<ShuffleIcon />} label="S" size="small" />
          <Typography variant="body2">Shuffle</Typography>
        </Box>
      </Box>
    ),
  },
];

export const OnboardingFlow: React.FC<OnboardingFlowProps> = memo(({ isOpen, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const dispatch = useAppDispatch();
  const theme = useTheme();

  const handleNext = useCallback(() => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  }, [currentStep]);

  const handleBack = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep]);

  const handleComplete = useCallback(() => {
    dispatch(completeOnboarding());
    onComplete();
  }, [dispatch, onComplete]);

  const handleSkip = useCallback(() => {
    handleComplete();
  }, [handleComplete]);

  const currentStepData = onboardingSteps[currentStep];
  const isLastStep = currentStep === onboardingSteps.length - 1;

  return (
    <Dialog
      open={isOpen}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          minHeight: '60vh',
        },
      }}
    >
      <Box sx={{ position: 'relative', p: 3 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h5" fontWeight="bold">
            Premium Features
          </Typography>
          <IconButton onClick={handleSkip} size="small">
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Progress Stepper */}
        <Stepper activeStep={currentStep} sx={{ mb: 4 }}>
          {onboardingSteps.map((step, index) => (
            <Step key={index}>
              <StepLabel />
            </Step>
          ))}
        </Stepper>

        {/* Content */}
        <DialogContent sx={{ px: 0, minHeight: 400 }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <Avatar
                  sx={{
                    width: 80,
                    height: 80,
                    margin: '0 auto 16px',
                    backgroundColor: 'transparent',
                  }}
                >
                  {currentStepData.icon}
                </Avatar>
                
                <Typography variant="h4" fontWeight="bold" gutterBottom>
                  {currentStepData.title}
                </Typography>
                
                <Typography variant="body1" color="text.secondary" paragraph>
                  {currentStepData.description}
                </Typography>
              </Box>

              {/* Demo Component */}
              {currentStepData.demoComponent && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
                  <Card sx={{ p: 2, backgroundColor: 'rgba(0,0,0,0.02)' }}>
                    {currentStepData.demoComponent}
                  </Card>
                </Box>
              )}

              {/* Features List */}
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 4 }}>
                {currentStepData.features.map((feature, index) => (
                  <AnimatedBox
                    key={feature}
                    variant="slide"
                    direction="left"
                    delay={index * 0.1}
                  >
                    <Card sx={{ backgroundColor: 'rgba(0,0,0,0.02)' }}>
                      <CardContent sx={{ py: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Box
                            sx={{
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              backgroundColor: 'primary.main',
                            }}
                          />
                          <Typography variant="body2">{feature}</Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  </AnimatedBox>
                ))}
              </Box>
            </motion.div>
          </AnimatePresence>
        </DialogContent>

        {/* Actions */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
          <Button
            variant="text"
            onClick={handleSkip}
            color="inherit"
          >
            Skip Tour
          </Button>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              onClick={handleBack}
              disabled={currentStep === 0}
            >
              Back
            </Button>
            
            <Pressable onPress={handleNext}>
              <Button
                variant="contained"
                size="large"
                sx={{
                  minWidth: 120,
                  background: theme.palette.mode === 'dark' 
                    ? 'linear-gradient(45deg, #2196f3, #21cbf3)'
                    : 'linear-gradient(45deg, #2196f3, #1976d2)',
                }}
              >
                {isLastStep ? 'Get Started' : 'Next'}
              </Button>
            </Pressable>
          </Box>
        </Box>

        {/* Step Indicator */}
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 2 }}>
          {onboardingSteps.map((_, index) => (
            <Box
              key={index}
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: index === currentStep ? 'primary.main' : 'divider',
                cursor: 'pointer',
                transition: 'all 0.3s',
              }}
              onClick={() => setCurrentStep(index)}
            />
          ))}
        </Box>
      </Box>
    </Dialog>
  );
});

OnboardingFlow.displayName = 'OnboardingFlow';