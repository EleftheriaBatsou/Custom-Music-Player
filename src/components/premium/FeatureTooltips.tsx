// Feature Discovery Tooltips - Premium Feature Guidance
import React, { memo, useState, useEffect, useCallback } from 'react';
import {
  Tooltip,
  Box,
  Typography,
  Button,
  Portal,
  Fade,
  Paper,
  IconButton,
} from '@mui/material';
import {
  Close as CloseIcon,
  LightbulbOutlined as TipIcon,
  ArrowForward as NextIcon,
  ArrowBack as BackIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppSelector, useAppDispatch } from '../../store';
import { completeOnboarding } from '../../store/slices/settingsSlice';
import { Pressable } from '../animations/AnimatedComponents';

interface FeatureTooltipStep {
  id: string;
  selector: string;
  title: string;
  description: string;
  placement: 'top' | 'bottom' | 'left' | 'right';
  isPremium?: boolean;
}

const tooltipSteps: FeatureTooltipStep[] = [
  {
    id: 'player-bar',
    selector: '[data-testid="player-bar"]',
    title: 'Enhanced Player Controls',
    description: 'Access advanced playback features including crossfade, speed control, and equalizer settings.',
    placement: 'top',
    isPremium: true,
  },
  {
    id: 'visualizer',
    selector: '[data-testid="audio-visualizer"]',
    title: 'Audio Visualizer',
    description: 'Watch your music come alive with real-time frequency visualizations. Click to cycle through different modes.',
    placement: 'top',
    isPremium: true,
  },
  {
    id: 'queue-button',
    selector: '[data-testid="queue-button"]',
    title: 'Smart Queue Management',
    description: 'Manage your queue with drag-and-drop reordering and smart shuffle algorithms.',
    placement: 'left',
  },
  {
    id: 'search-bar',
    selector: '[data-testid="search-bar"]',
    title: 'Quick Search',
    description: 'Use keyboard shortcut "/" or Ctrl+F to quickly search your library.',
    placement: 'bottom',
  },
  {
    id: 'theme-toggle',
    selector: '[data-testid="theme-toggle"]',
    title: 'Custom Themes',
    description: 'Switch between light and dark themes, or customize with your own colors.',
    placement: 'bottom',
    isPremium: true,
  },
  {
    id: 'gesture-area',
    selector: '[data-testid="gesture-area"]',
    title: 'Gesture Controls',
    description: 'On mobile: swipe left/right to skip tracks, swipe up for queue. Desktop: use keyboard shortcuts.',
    placement: 'top',
    isPremium: true,
  },
];

interface TooltipOverlayProps {
  step: FeatureTooltipStep;
  isVisible: boolean;
  onNext: () => void;
  onPrevious: () => void;
  onClose: () => void;
  isFirst: boolean;
  isLast: boolean;
  stepNumber: number;
  totalSteps: number;
}

const TooltipOverlay: React.FC<TooltipOverlayProps> = memo(({
  step,
  isVisible,
  onNext,
  onPrevious,
  onClose,
  isFirst,
  isLast,
  stepNumber,
  totalSteps,
}) => {
  const [targetElement, setTargetElement] = useState<Element | null>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    if (!isVisible) return;

    const element = document.querySelector(step.selector);
    if (element) {
      setTargetElement(element);
      
      const rect = element.getBoundingClientRect();
      const tooltipOffset = 16;
      
      let top = 0;
      let left = 0;

      switch (step.placement) {
        case 'top':
          top = rect.top - tooltipOffset;
          left = rect.left + rect.width / 2;
          break;
        case 'bottom':
          top = rect.bottom + tooltipOffset;
          left = rect.left + rect.width / 2;
          break;
        case 'left':
          top = rect.top + rect.height / 2;
          left = rect.left - tooltipOffset;
          break;
        case 'right':
          top = rect.top + rect.height / 2;
          left = rect.right + tooltipOffset;
          break;
      }

      setPosition({ top, left });

      // Highlight the target element
      element.classList.add('feature-tooltip-highlight');
    }

    return () => {
      if (element) {
        element.classList.remove('feature-tooltip-highlight');
      }
    };
  }, [step, isVisible]);

  if (!isVisible || !position || !targetElement) return null;

  return (
    <Portal>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          zIndex: 9998,
          pointerEvents: 'auto',
        }}
        onClick={onClose}
      />

      {/* Spotlight */}
      <Box
        sx={{
          position: 'fixed',
          top: targetElement.getBoundingClientRect().top - 8,
          left: targetElement.getBoundingClientRect().left - 8,
          width: targetElement.getBoundingClientRect().width + 16,
          height: targetElement.getBoundingClientRect().height + 16,
          borderRadius: 2,
          boxShadow: '0 0 0 4px rgba(33, 150, 243, 0.5), 0 0 0 9999px rgba(0,0,0,0.5)',
          zIndex: 9999,
          pointerEvents: 'none',
          animation: 'pulse-border 2s ease-in-out infinite',
        }}
      />

      {/* Tooltip */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        style={{
          position: 'fixed',
          top: position.top,
          left: position.left,
          zIndex: 10000,
          transform: step.placement === 'top' || step.placement === 'bottom' 
            ? 'translateX(-50%)' 
            : 'translateY(-50%)',
        }}
      >
        <Paper
          elevation={8}
          sx={{
            p: 3,
            maxWidth: 320,
            backgroundColor: 'background.paper',
            border: step.isPremium ? '2px solid' : '1px solid',
            borderColor: step.isPremium ? 'primary.main' : 'divider',
          }}
        >
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <TipIcon color="primary" />
              <Typography variant="h6" fontWeight="bold">
                {step.title}
              </Typography>
              {step.isPremium && (
                <Box
                  sx={{
                    px: 1,
                    py: 0.5,
                    borderRadius: 1,
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                    fontSize: 10,
                    fontWeight: 'bold',
                  }}
                >
                  PREMIUM
                </Box>
              )}
            </Box>
            <IconButton size="small" onClick={onClose}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          {/* Content */}
          <Typography variant="body2" color="text.secondary" paragraph>
            {step.description}
          </Typography>

          {/* Actions */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
            <Typography variant="caption" color="text.secondary">
              {stepNumber} of {totalSteps}
            </Typography>

            <Box sx={{ display: 'flex', gap: 1 }}>
              {!isFirst && (
                <Button
                  size="small"
                  startIcon={<BackIcon />}
                  onClick={onPrevious}
                  variant="outlined"
                >
                  Back
                </Button>
              )}
              
              <Pressable onPress={isLast ? onClose : onNext}>
                <Button
                  size="small"
                  endIcon={!isLast && <NextIcon />}
                  onClick={isLast ? onClose : onNext}
                  variant="contained"
                >
                  {isLast ? 'Got it!' : 'Next'}
                </Button>
              </Pressable>
            </Box>
          </Box>
        </Paper>
      </motion.div>

      {/* Global styles for highlighting */}
      <style>
        {`
          .feature-tooltip-highlight {
            position: relative !important;
            z-index: 10001 !important;
            border-radius: 8px !important;
            animation: pulse-highlight 2s ease-in-out infinite !important;
          }

          @keyframes pulse-highlight {
            0%, 100% { 
              box-shadow: 0 0 0 0 rgba(33, 150, 243, 0.4) !important; 
            }
            50% { 
              box-shadow: 0 0 0 8px rgba(33, 150, 243, 0.1) !important; 
            }
          }

          @keyframes pulse-border {
            0%, 100% { 
              box-shadow: 0 0 0 4px rgba(33, 150, 243, 0.5), 0 0 0 9999px rgba(0,0,0,0.5) !important; 
            }
            50% { 
              box-shadow: 0 0 0 8px rgba(33, 150, 243, 0.8), 0 0 0 9999px rgba(0,0,0,0.5) !important; 
            }
          }
        `}
      </style>
    </Portal>
  );
});

TooltipOverlay.displayName = 'TooltipOverlay';

export const FeatureTooltips: React.FC = memo(() => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const dispatch = useAppDispatch();
  const { premium } = useAppSelector(state => state.settings);

  const visibleSteps = tooltipSteps.filter(step => 
    !step.isPremium || premium.featuresEnabled.keyboardShortcuts
  );

  useEffect(() => {
    // Start tooltips after a short delay when component mounts
    const timer = setTimeout(() => {
      if (!premium.onboardingCompleted && visibleSteps.length > 0) {
        setIsActive(true);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [premium.onboardingCompleted, visibleSteps.length]);

  const handleNext = useCallback(() => {
    if (currentStep < visibleSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  }, [currentStep, visibleSteps.length]);

  const handlePrevious = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep]);

  const handleComplete = useCallback(() => {
    setIsActive(false);
    dispatch(completeOnboarding());
  }, [dispatch]);

  const handleClose = useCallback(() => {
    setIsActive(false);
    // Don't mark onboarding as complete when closing early
  }, []);

  if (!isActive || visibleSteps.length === 0 || premium.onboardingCompleted) {
    return null;
  }

  const currentStepData = visibleSteps[currentStep];

  return (
    <AnimatePresence>
      <TooltipOverlay
        step={currentStepData}
        isVisible={isActive}
        onNext={handleNext}
        onPrevious={handlePrevious}
        onClose={handleClose}
        isFirst={currentStep === 0}
        isLast={currentStep === visibleSteps.length - 1}
        stepNumber={currentStep + 1}
        totalSteps={visibleSteps.length}
      />
    </AnimatePresence>
  );
});

FeatureTooltips.displayName = 'FeatureTooltips';

// Hook for manually triggering feature tooltips
export const useFeatureTooltips = () => {
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const showTooltip = useCallback((stepId: string) => {
    setActiveTooltip(stepId);
  }, []);

  const hideTooltip = useCallback(() => {
    setActiveTooltip(null);
  }, []);

  return {
    activeTooltip,
    showTooltip,
    hideTooltip,
  };
};