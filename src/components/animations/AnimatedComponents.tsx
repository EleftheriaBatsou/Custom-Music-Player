// Animated Wrapper Components - FRD Section 2.5
import React, { memo, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Box, type BoxProps } from '@mui/material';
import {
  fadeVariants,
  slideVariants,
  scaleVariants,
  listItemVariants,
  containerVariants,
  modalVariants,
  notificationVariants,
  loadingVariants,
  TRANSITIONS,
} from './AnimationUtils';

// Animated Box wrapper
interface AnimatedBoxProps extends Omit<BoxProps, 'component' | 'onAnimationStart'> {
  children: React.ReactNode;
  variant?: 'fade' | 'slide' | 'scale';
  direction?: 'up' | 'down' | 'left' | 'right';
  delay?: number;
}

export const AnimatedBox: React.FC<AnimatedBoxProps> = memo(({
  children,
  variant = 'fade',
  direction = 'up',
  delay = 0,
  ...props
}) => {
  const variants = useMemo(() => {
    switch (variant) {
      case 'slide':
        return slideVariants;
      case 'scale':
        return scaleVariants;
      default:
        return fadeVariants;
    }
  }, [variant]);

  const transition = useMemo(() => ({ ...TRANSITIONS.default, delay }), [delay]);

  return (
    <motion.div
      style={{ ...props.sx as any }}
      variants={variants}
      initial="hidden"
      animate="visible"
      exit="exit"
      custom={direction}
      transition={transition}
    >
      {children}
    </motion.div>
  );
});

AnimatedBox.displayName = 'AnimatedBox';

// Animated List for staggered items (REQ-VISUAL-001)
interface AnimatedListProps extends BoxProps {
  children: React.ReactNode;
  staggerDelay?: number;
}

export const AnimatedList: React.FC<AnimatedListProps> = memo(({
  children,
  staggerDelay = 0.05,
  ...props
}) => {
  const containerVars = useMemo(() => ({
    ...containerVariants,
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: 0.1,
      },
    },
  }), [staggerDelay]);

  return (
    <motion.div
      style={{ ...props.sx as any }}
      variants={containerVars}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {children}
    </motion.div>
  );
});

AnimatedList.displayName = 'AnimatedList';

// Animated List Item
interface AnimatedListItemProps extends BoxProps {
  children: React.ReactNode;
  index?: number;
}

export const AnimatedListItem: React.FC<AnimatedListItemProps> = memo(({
  children,
  index = 0,
  ...props
}) => {
  return (
    <motion.div
      style={{ ...props.sx as any }}
      variants={listItemVariants}
      custom={index}
    >
      {children}
    </motion.div>
  );
});

AnimatedListItem.displayName = 'AnimatedListItem';

// Pressable component with tap animations (REQ-VISUAL-003)
interface PressableProps extends BoxProps {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  scaleOnPress?: boolean;
}

export const Pressable: React.FC<PressableProps> = memo(({
  children,
  onPress,
  disabled = false,
  scaleOnPress = true,
  ...props
}) => {
  const whileHover = useMemo(() => !disabled ? { scale: 1.02 } : undefined, [disabled]);
  const whileTap = useMemo(() => !disabled && scaleOnPress ? { scale: 0.98 } : undefined, [disabled, scaleOnPress]);
  const style = useMemo(() => ({
    cursor: disabled ? 'default' : 'pointer',
    userSelect: 'none',
    ...props.sx as any,
  }), [disabled, props.sx]);

  return (
    <motion.div
      whileHover={whileHover}
      whileTap={whileTap}
      onClick={!disabled ? onPress : undefined}
      transition={TRANSITIONS.fast}
      style={style}
    >
      {children}
    </motion.div>
  );
});

Pressable.displayName = 'Pressable';

// Page transition wrapper
interface PageTransitionProps {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right';
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  direction = 'up',
}) => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={slideVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        custom={direction}
        style={{ height: '100%' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

// Modal transition wrapper
interface ModalTransitionProps {
  children: React.ReactNode;
  isOpen: boolean;
}

export const ModalTransition: React.FC<ModalTransitionProps> = ({
  children,
  isOpen,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Loading spinner with animation (REQ-VISUAL-002)
interface LoadingSpinnerProps {
  size?: number;
  variant?: 'rotate' | 'pulse' | 'wave';
  color?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = memo(({
  size = 24,
  variant = 'rotate',
  color = 'primary.main',
}) => {
  if (variant === 'wave') {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {Array.from({ length: 3 }).map((_, index) => (
          <Box
            key={index}
            component={motion.div}
            variants={loadingVariants}
            animate="wave"
            custom={index}
            sx={{
              width: 4,
              height: size / 2,
              backgroundColor: color,
              borderRadius: 2,
            }}
          />
        ))}
      </Box>
    );
  }

  return (
    <Box
      component={motion.div}
      variants={loadingVariants}
      animate={variant}
      sx={{
        width: size,
        height: size,
        border: `2px solid`,
        borderColor: color,
        borderTopColor: 'transparent',
        borderRadius: '50%',
      }}
    />
  );
});

LoadingSpinner.displayName = 'LoadingSpinner';

// Progress indicator with animation
interface AnimatedProgressProps {
  progress: number;
  height?: number;
  color?: string;
  backgroundColor?: string;
}

export const AnimatedProgress: React.FC<AnimatedProgressProps> = memo(({
  progress,
  height = 4,
  color = 'primary.main',
  backgroundColor = 'rgba(255,255,255,0.2)',
}) => {
  return (
    <Box
      sx={{
        width: '100%',
        height,
        backgroundColor,
        borderRadius: height / 2,
        overflow: 'hidden',
      }}
    >
      <motion.div
        style={{
          height: '100%',
          backgroundColor: color,
          borderRadius: height / 2,
        }}
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={TRANSITIONS.default}
      />
    </Box>
  );
});

AnimatedProgress.displayName = 'AnimatedProgress';

// Notification toast with entrance/exit animation (REQ-VISUAL-002)
interface NotificationToastProps {
  children: React.ReactNode;
  isVisible: boolean;
}

export const NotificationToast: React.FC<NotificationToastProps> = memo(({
  children,
  isVisible,
}) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          variants={notificationVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={{
            position: 'fixed',
            top: 16,
            right: 16,
            zIndex: 1500,
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
});

NotificationToast.displayName = 'NotificationToast';

// Hover lift effect for cards (REQ-VISUAL-003)
interface HoverLiftProps extends BoxProps {
  children: React.ReactNode;
  liftAmount?: number;
}

export const HoverLift: React.FC<HoverLiftProps> = memo(({
  children,
  liftAmount = 8,
  ...props
}) => {
  const whileHover = useMemo(() => ({
    y: -liftAmount,
    transition: TRANSITIONS.fast,
  }), [liftAmount]);

  return (
    <motion.div
      whileHover={whileHover}
      style={{ ...props.sx as any }}
    >
      {children}
    </motion.div>
  );
});

HoverLift.displayName = 'HoverLift';

// Ripple effect for buttons (REQ-VISUAL-003)
interface RippleButtonProps extends BoxProps {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
}

export const RippleButton: React.FC<RippleButtonProps> = memo(({
  children,
  onPress,
  disabled = false,
  ...props
}) => {
  const whileHover = useMemo(() => !disabled ? { scale: 1.05 } : undefined, [disabled]);
  const whileTap = useMemo(() => !disabled ? { scale: 0.95 } : undefined, [disabled]);
  const style = useMemo(() => ({
    cursor: disabled ? 'default' : 'pointer',
    userSelect: 'none',
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    ...props.sx as any,
  }), [disabled, props.sx]);

  return (
    <motion.div
      whileHover={whileHover}
      whileTap={whileTap}
      onClick={!disabled ? onPress : undefined}
      transition={TRANSITIONS.fast}
      style={style}
    >
      {children}
    </motion.div>
  );
});

RippleButton.displayName = 'RippleButton';