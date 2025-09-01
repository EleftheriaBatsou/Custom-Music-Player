// Gesture Handlers for Mobile Interactions - FRD REQ-VISUAL-004
import React, { memo, useCallback, useMemo } from 'react';
import { motion, type PanInfo, useDragControls, AnimatePresence } from 'framer-motion';
import { Box, type BoxProps } from '@mui/material';
import { useAppSelector } from '../../store';
import { GESTURE_CONFIG, TRANSITIONS } from './AnimationUtils';

// Swipeable container for mobile navigation
interface SwipeableProps extends BoxProps {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  disabled?: boolean;
  threshold?: number;
}

export const Swipeable: React.FC<SwipeableProps> = memo(({
  children,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  disabled = false,
  threshold = GESTURE_CONFIG.swipe.threshold,
  ...props
}) => {
  const { premium } = useAppSelector(state => state.settings);
  const gesturesEnabled = premium.featuresEnabled.gestureControls;
  
  const handleDragEnd = useCallback((_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!gesturesEnabled || disabled) return;
    
    const { offset, velocity } = info;
    const { x, y } = offset;
    const { x: vx, y: vy } = velocity;

    // Check if gesture meets threshold requirements
    const meetsThreshold = Math.abs(x) > threshold || Math.abs(y) > threshold;
    const meetsVelocity = Math.abs(vx) > GESTURE_CONFIG.swipe.velocity || Math.abs(vy) > GESTURE_CONFIG.swipe.velocity;

    if (!meetsThreshold && !meetsVelocity) return;

    // Determine swipe direction
    if (Math.abs(x) > Math.abs(y)) {
      // Horizontal swipe
      if (x > 0 && onSwipeRight) {
        onSwipeRight();
      } else if (x < 0 && onSwipeLeft) {
        onSwipeLeft();
      }
    } else {
      // Vertical swipe
      if (y > 0 && onSwipeDown) {
        onSwipeDown();
      } else if (y < 0 && onSwipeUp) {
        onSwipeUp();
      }
    }
  }, [gesturesEnabled, disabled, threshold, onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown]);

  const dragProps = useMemo(() => ({
    drag: gesturesEnabled && !disabled,
    dragConstraints: { left: 0, right: 0, top: 0, bottom: 0 },
    dragElastic: 0.1,
    onDragEnd: handleDragEnd,
    transition: TRANSITIONS.spring,
  }), [gesturesEnabled, disabled, handleDragEnd]);

  return (
    <Box
      component={motion.div}
      {...dragProps}
      {...props}
    >
      {children}
    </Box>
  );
});

Swipeable.displayName = 'Swipeable';

// Draggable item for queue reordering
interface DraggableItemProps extends BoxProps {
  children: React.ReactNode;
  dragId: string;
  onDragStart?: () => void;
  onDragEnd?: () => void;
  disabled?: boolean;
}

export const DraggableItem: React.FC<DraggableItemProps> = memo(({
  children,
  dragId,
  onDragStart,
  onDragEnd,
  disabled = false,
  ...props
}) => {
  const { premium } = useAppSelector(state => state.settings);
  const gesturesEnabled = premium.featuresEnabled.gestureControls;
  const dragControls = useDragControls();

  const dragProps = useMemo(() => ({
    drag: gesturesEnabled && !disabled ? 'y' : false,
    dragControls,
    dragListener: false,
    dragElastic: 0,
    onDragStart,
    onDragEnd,
    whileDrag: {
      scale: 1.05,
      zIndex: 1,
      boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
    },
    transition: TRANSITIONS.spring,
  }), [gesturesEnabled, disabled, dragControls, onDragStart, onDragEnd]);

  return (
    <Box
      component={motion.div}
      {...dragProps}
      {...props}
    >
      {children}
    </Box>
  );
});

DraggableItem.displayName = 'DraggableItem';

// Pull-to-refresh container
interface PullToRefreshProps extends BoxProps {
  children: React.ReactNode;
  onRefresh?: () => void;
  refreshThreshold?: number;
  disabled?: boolean;
}

export const PullToRefresh: React.FC<PullToRefreshProps> = ({
  children,
  onRefresh,
  refreshThreshold = 80,
  disabled = false,
  ...props
}) => {
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [pullDistance, setPullDistance] = React.useState(0);

  const handleDrag = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (disabled || isRefreshing) return;
    
    // Only allow pull down when at the top of the scroll container
    const scrollTop = (event.target as HTMLElement).scrollTop;
    if (scrollTop > 0) return;

    const distance = Math.max(0, info.offset.y);
    setPullDistance(Math.min(distance, refreshThreshold * 1.5));
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (disabled || isRefreshing) return;

    if (info.offset.y > refreshThreshold && onRefresh) {
      setIsRefreshing(true);
      onRefresh();
      
      // Reset after a delay (in real app, this would be controlled by the refresh completion)
      setTimeout(() => {
        setIsRefreshing(false);
        setPullDistance(0);
      }, 2000);
    } else {
      setPullDistance(0);
    }
  };

  return (
    <Box
      component={motion.div}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.2}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      style={{ y: pullDistance * 0.5 }}
      transition={TRANSITIONS.spring}
      {...props}
    >
      {/* Pull indicator */}
      {pullDistance > 0 && (
        <Box
          component={motion.div}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ 
            opacity: pullDistance / refreshThreshold,
            scale: Math.min(1, pullDistance / refreshThreshold),
          }}
          sx={{
            position: 'absolute',
            top: -40,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            borderRadius: '50%',
            backgroundColor: 'primary.main',
            color: 'primary.contrastText',
          }}
        >
          <motion.div
            animate={{ rotate: isRefreshing ? 360 : 0 }}
            transition={isRefreshing ? { duration: 1, repeat: Infinity, ease: 'linear' } : TRANSITIONS.fast}
          >
            ↻
          </motion.div>
        </Box>
      )}
      
      {children}
    </Box>
  );
};

// Slide-up panel for mobile (REQ-VISUAL-004)
interface SlideUpPanelProps extends BoxProps {
  children: React.ReactNode;
  isOpen: boolean;
  onClose?: () => void;
  height?: number | string;
}

export const SlideUpPanel: React.FC<SlideUpPanelProps> = ({
  children,
  isOpen,
  onClose,
  height = '50vh',
  ...props
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={TRANSITIONS.fast}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              zIndex: 1300,
            }}
            onClick={onClose}
          />
          
          {/* Panel */}
          <Box
            component={motion.div}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={TRANSITIONS.spring}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.1}
            onDragEnd={(_: any, info: any) => {
              if (info.offset.y > 100 || info.velocity.y > 500) {
                onClose?.();
              }
            }}
            sx={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              height,
              backgroundColor: 'background.paper',
              borderRadius: '16px 16px 0 0',
              zIndex: 1400,
              overflow: 'hidden',
              ...props.sx,
            }}
            {...props}
          >
            {/* Drag Handle */}
            <Box
              sx={{
                width: 40,
                height: 4,
                backgroundColor: 'divider',
                borderRadius: 2,
                margin: '8px auto',
                cursor: 'grab',
              }}
            />
            
            {children}
          </Box>
        </>
      )}
    </AnimatePresence>
  );
};

// Floating Action Button with animations (REQ-VISUAL-003)
interface AnimatedFABProps extends BoxProps {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
}

export const AnimatedFAB: React.FC<AnimatedFABProps> = ({
  children,
  onPress,
  disabled = false,
  size = 'medium',
  ...props
}) => {
  const sizeMap = {
    small: 40,
    medium: 56,
    large: 72,
  };

  return (
    <Box
      component={motion.div}
      whileHover={!disabled ? { scale: 1.1, boxShadow: '0 8px 32px rgba(0,0,0,0.2)' } : undefined}
      whileTap={!disabled ? { scale: 0.9 } : undefined}
      onClick={!disabled ? onPress : undefined}
      transition={TRANSITIONS.bounce}
      sx={{
        width: sizeMap[size],
        height: sizeMap[size],
        borderRadius: '50%',
        backgroundColor: 'primary.main',
        color: 'primary.contrastText',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: disabled ? 'default' : 'pointer',
        boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
        userSelect: 'none',
        ...props.sx,
      }}
      {...props}
    >
      {children}
    </Box>
  );
};