// Animation Utilities and Constants - FRD Section 2.5
import type { Variants, Transition } from 'framer-motion';

// Animation duration constants (REQ-VISUAL-001)
export const ANIMATION_DURATIONS = {
  FAST: 0.15,
  NORMAL: 0.25,
  SLOW: 0.4,
  ENTRANCE: 0.3,
  EXIT: 0.2,
} as const;

// Easing functions for consistent animations
export const ANIMATION_EASINGS = {
  EASE_OUT: [0.0, 0.0, 0.2, 1],
  EASE_IN: [0.4, 0.0, 1, 1],
  EASE_IN_OUT: [0.4, 0.0, 0.2, 1],
  BOUNCE: [0.68, -0.55, 0.265, 1.55],
} as const;

// Common transition configurations
export const TRANSITIONS: Record<string, Transition> = {
  default: {
    duration: ANIMATION_DURATIONS.NORMAL,
    ease: ANIMATION_EASINGS.EASE_OUT,
  },
  fast: {
    duration: ANIMATION_DURATIONS.FAST,
    ease: ANIMATION_EASINGS.EASE_OUT,
  },
  slow: {
    duration: ANIMATION_DURATIONS.SLOW,
    ease: ANIMATION_EASINGS.EASE_IN_OUT,
  },
  bounce: {
    duration: ANIMATION_DURATIONS.NORMAL,
    ease: ANIMATION_EASINGS.BOUNCE,
  },
  spring: {
    type: 'spring',
    damping: 20,
    stiffness: 300,
  },
};

// Fade animations (REQ-VISUAL-001)
export const fadeVariants: Variants = {
  hidden: {
    opacity: 0,
    transition: TRANSITIONS.fast,
  },
  visible: {
    opacity: 1,
    transition: TRANSITIONS.default,
  },
  exit: {
    opacity: 0,
    transition: TRANSITIONS.fast,
  },
};

// Slide animations
export const slideVariants: Variants = {
  hidden: (direction: 'up' | 'down' | 'left' | 'right' = 'up') => ({
    opacity: 0,
    y: direction === 'up' ? 20 : direction === 'down' ? -20 : 0,
    x: direction === 'left' ? 20 : direction === 'right' ? -20 : 0,
    transition: TRANSITIONS.fast,
  }),
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: TRANSITIONS.default,
  },
  exit: (direction: 'up' | 'down' | 'left' | 'right' = 'up') => ({
    opacity: 0,
    y: direction === 'up' ? -20 : direction === 'down' ? 20 : 0,
    x: direction === 'left' ? -20 : direction === 'right' ? 20 : 0,
    transition: TRANSITIONS.fast,
  }),
};

// Scale animations (REQ-VISUAL-003: Micro-interactions)
export const scaleVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    transition: TRANSITIONS.fast,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: TRANSITIONS.bounce,
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    transition: TRANSITIONS.fast,
  },
  hover: {
    scale: 1.05,
    transition: TRANSITIONS.fast,
  },
  tap: {
    scale: 0.95,
    transition: TRANSITIONS.fast,
  },
};

// List item animations (REQ-VISUAL-001)
export const listItemVariants: Variants = {
  hidden: {
    opacity: 0,
    x: -20,
    transition: TRANSITIONS.fast,
  },
  visible: (index: number) => ({
    opacity: 1,
    x: 0,
    transition: {
      ...TRANSITIONS.default,
      delay: index * 0.05, // Staggered animation
    },
  }),
  exit: {
    opacity: 0,
    x: 20,
    transition: TRANSITIONS.fast,
  },
};

// Container animations for staggered children
export const containerVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      staggerChildren: 0.02,
      staggerDirection: -1,
    },
  },
};

// Player controls animations (REQ-VISUAL-003)
export const playerControlVariants: Variants = {
  idle: {
    scale: 1,
    rotate: 0,
  },
  hover: {
    scale: 1.1,
    transition: TRANSITIONS.fast,
  },
  tap: {
    scale: 0.9,
    transition: TRANSITIONS.fast,
  },
  playing: {
    rotate: 360,
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

// Progress bar animations
export const progressVariants: Variants = {
  loading: {
    scaleX: [0, 1, 0],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
  complete: {
    scaleX: 1,
    transition: TRANSITIONS.default,
  },
};

// Modal/Dialog animations
export const modalVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    y: 20,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: TRANSITIONS.spring,
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    y: 20,
    transition: TRANSITIONS.fast,
  },
};

// Notification animations (REQ-VISUAL-002)
export const notificationVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -50,
    scale: 0.9,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: TRANSITIONS.spring,
  },
  exit: {
    opacity: 0,
    y: -50,
    scale: 0.9,
    transition: TRANSITIONS.fast,
  },
};

// Gesture configurations (REQ-VISUAL-004: Mobile gestures)
export const GESTURE_CONFIG = {
  swipe: {
    threshold: 50,
    velocity: 300,
  },
  pan: {
    threshold: 10,
  },
  tap: {
    maxDuration: 300,
    maxDistance: 5,
  },
} as const;

// Loading animation variants (REQ-VISUAL-002)
export const loadingVariants: Variants = {
  loading: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: 'linear',
    },
  },
  pulse: {
    scale: [1, 1.2, 1],
    opacity: [0.5, 1, 0.5],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
  wave: (index: number) => ({
    y: [0, -10, 0],
    transition: {
      duration: 0.6,
      repeat: Infinity,
      delay: index * 0.1,
      ease: 'easeInOut',
    },
  }),
};

// Utility functions for responsive animations
export const getResponsiveVariant = (isMobile: boolean, variants: Record<string, Variants>) => {
  return isMobile ? variants.mobile || variants.default : variants.desktop || variants.default;
};

export const createStaggerAnimation = (baseDelay: number = 0.05) => ({
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: baseDelay,
      delayChildren: 0.1,
      when: "beforeChildren",
    },
  },
  hidden: {
    opacity: 0,
    transition: {
      staggerChildren: baseDelay / 2,
      staggerDirection: -1,
      when: "afterChildren",
    },
  },
});