// Responsive Premium Experience for Mobile and Tablet
import React, { useState, useEffect, useRef } from 'react';
import { 
  useMediaQuery, 
  useTheme as useMUITheme,
  Drawer,
  SwipeableDrawer,
  BottomNavigation,
  BottomNavigationAction,
  AppBar,
  Toolbar,
  IconButton,
  Container,
  Grid,
  Box,
  Fab,
  Collapse,
  Paper,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { motion, AnimatePresence, useScroll, useTransform, PanInfo } from 'framer-motion';
import { useTheme } from './ThemeProvider';

// Responsive breakpoints hook
export const useResponsive = () => {
  const theme = useMUITheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.between('md', 'lg'));
  const isDesktop = useMediaQuery(theme.breakpoints.up('lg'));
  const isSmallMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  // Touch device detection
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  
  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);
  
  return {
    isMobile,
    isTablet,
    isDesktop,
    isSmallMobile,
    isTouchDevice,
    screenSize: isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop',
  };
};

// Adaptive density hook
export const useAdaptiveDensity = () => {
  const { isMobile, isTablet } = useResponsive();
  
  const density = {
    spacing: isMobile ? 1 : isTablet ? 1.5 : 2,
    buttonSize: isMobile ? 'large' : 'medium',
    iconSize: isMobile ? 'large' : 'medium',
    typography: {
      scale: isMobile ? 0.9 : isTablet ? 0.95 : 1,
    },
  };
  
  return density;
};

// Premium Mobile Navigation
export const PremiumMobileNav: React.FC<{
  items: Array<{
    label: string;
    icon: React.ReactNode;
    value: string;
    badge?: number;
  }>;
  value: string;
  onChange: (value: string) => void;
}> = ({ items, value, onChange }) => {
  const { themeConfig } = useTheme();
  const { isMobile } = useResponsive();
  
  if (!isMobile) return null;
  
  return (
    <Paper
      component={motion.div}
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1100,
        background: themeConfig.background.paper,
        backdropFilter: themeConfig.effects.backdropFilter,
        borderTop: `1px solid ${themeConfig.primary}30`,
        borderRadius: '24px 24px 0 0',
        boxShadow: `
          0 -8px 32px ${themeConfig.effects.shadowColor}50,
          0 0 20px ${themeConfig.effects.glowColor}20
        `,
        overflow: 'hidden',
      }}
    >
      <BottomNavigation
        value={value}
        onChange={(_, newValue) => onChange(newValue)}
        sx={{
          background: 'transparent',
          height: '80px',
          padding: '8px 0',
          '& .MuiBottomNavigationAction-root': {
            color: themeConfig.text.secondary,
            minWidth: 'auto',
            padding: '8px 12px',
            borderRadius: '16px',
            margin: '0 4px',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            
            '&.Mui-selected': {
              color: themeConfig.primary,
              background: `${themeConfig.primary}15`,
              transform: 'translateY(-4px)',
              boxShadow: `0 4px 12px ${themeConfig.effects.shadowColor}30`,
            },
            
            '&:hover': {
              background: `${themeConfig.primary}10`,
            },
            
            '& .MuiBottomNavigationAction-label': {
              fontSize: '12px',
              fontWeight: 500,
              marginTop: '4px',
            },
          },
        }}
      >
        {items.map((item) => (
          <BottomNavigationAction
            key={item.value}
            label={item.label}
            value={item.value}
            icon={
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {item.icon}
                {item.badge && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    style={{
                      position: 'absolute',
                      top: '-4px',
                      right: '-4px',
                      background: themeConfig.secondary,
                      color: themeConfig.text.primary,
                      borderRadius: '12px',
                      padding: '2px 6px',
                      fontSize: '10px',
                      fontWeight: 600,
                      minWidth: '18px',
                      height: '18px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </motion.div>
                )}
              </motion.div>
            }
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
};

// Premium App Bar with adaptive behavior
export const PremiumAppBar: React.FC<{
  title: string;
  leftAction?: React.ReactNode;
  rightActions?: React.ReactNode[];
  transparent?: boolean;
  hideOnScroll?: boolean;
}> = ({ title, leftAction, rightActions = [], transparent = false, hideOnScroll = false }) => {
  const { themeConfig } = useTheme();
  const { isMobile } = useResponsive();
  const { scrollY } = useScroll();
  const [isVisible, setIsVisible] = useState(true);
  
  // Hide/show on scroll
  useEffect(() => {
    if (!hideOnScroll) return;
    
    let lastScrollY = 0;
    const updateVisibility = () => {
      const currentScrollY = window.scrollY;
      setIsVisible(currentScrollY < lastScrollY || currentScrollY < 100);
      lastScrollY = currentScrollY;
    };
    
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => window.removeEventListener('scroll', updateVisibility);
  }, [hideOnScroll]);
  
  const opacity = useTransform(scrollY, [0, 100], [transparent ? 0 : 1, 1]);
  const blur = useTransform(scrollY, [0, 100], [0, 20]);
  
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          exit={{ y: -100 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 1200,
          }}
        >
          <AppBar
            component={motion.div}
            style={{ opacity, backdropFilter: `blur(${blur}px)` } as any}
            sx={{
              background: transparent 
                ? `${themeConfig.background.paper}90`
                : themeConfig.background.paper,
              boxShadow: `0 4px 20px ${themeConfig.effects.shadowColor}30`,
              borderBottom: `1px solid ${themeConfig.primary}20`,
            }}
          >
            <Toolbar sx={{ minHeight: isMobile ? '64px' : '72px' }}>
              {leftAction && (
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  style={{ marginRight: '16px' }}
                >
                  {leftAction}
                </motion.div>
              )}
              
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                style={{ 
                  flex: 1, 
                  color: themeConfig.text.primary,
                  fontSize: isMobile ? '18px' : '20px',
                  fontWeight: 600,
                }}
              >
                {title}
              </motion.div>
              
              <div style={{ display: 'flex', gap: '8px' }}>
                {rightActions.map((action, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {action}
                  </motion.div>
                ))}
              </div>
            </Toolbar>
          </AppBar>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Swipeable drawer for mobile
export const PremiumSwipeableDrawer: React.FC<{
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  children: React.ReactNode;
  anchor?: 'left' | 'right' | 'top' | 'bottom';
  fullScreen?: boolean;
}> = ({ open, onOpen, onClose, children, anchor = 'left', fullScreen = false }) => {
  const { themeConfig } = useTheme();
  const { isMobile } = useResponsive();
  
  if (!isMobile) {
    return (
      <Drawer
        open={open}
        onClose={onClose}
        anchor={anchor}
        PaperProps={{
          sx: {
            background: themeConfig.background.paper,
            backdropFilter: themeConfig.effects.backdropFilter,
            border: `1px solid ${themeConfig.primary}20`,
            width: fullScreen ? '100vw' : '320px',
            maxWidth: '90vw',
          },
        }}
      >
        {children}
      </Drawer>
    );
  }
  
  return (
    <SwipeableDrawer
      open={open}
      onOpen={onOpen}
      onClose={onClose}
      anchor={anchor}
      disableSwipeToOpen={false}
      PaperProps={{
        sx: {
          background: themeConfig.background.paper,
          backdropFilter: themeConfig.effects.backdropFilter,
          border: `1px solid ${themeConfig.primary}20`,
          borderRadius: anchor === 'bottom' ? '24px 24px 0 0' : anchor === 'top' ? '0 0 24px 24px' : 0,
          width: fullScreen ? '100vw' : anchor === 'bottom' || anchor === 'top' ? '100vw' : '320px',
          height: fullScreen ? '100vh' : anchor === 'left' || anchor === 'right' ? '100vh' : 'auto',
          maxWidth: '100vw',
          boxShadow: `0 8px 32px ${themeConfig.effects.shadowColor}50`,
        },
      }}
      SwipeAreaProps={{
        style: {
          [anchor === 'left' ? 'left' : anchor === 'right' ? 'right' : anchor === 'top' ? 'top' : 'bottom']: 0,
          [anchor === 'left' || anchor === 'right' ? 'width' : 'height']: '20px',
          position: 'fixed',
          zIndex: 1199,
        },
      }}
    >
      {children}
    </SwipeableDrawer>
  );
};

// Gesture-based navigation
export const useGestureNavigation = (
  onSwipeLeft?: () => void,
  onSwipeRight?: () => void,
  onSwipeUp?: () => void,
  onSwipeDown?: () => void
) => {
  const { isTouchDevice } = useResponsive();
  
  const handleDragEnd = (info: PanInfo) => {
    if (!isTouchDevice) return;
    
    const { offset, velocity } = info;
    const swipeThreshold = 100;
    const velocityThreshold = 500;
    
    if (Math.abs(offset.x) > swipeThreshold || Math.abs(velocity.x) > velocityThreshold) {
      if (offset.x > 0 && onSwipeRight) {
        onSwipeRight();
      } else if (offset.x < 0 && onSwipeLeft) {
        onSwipeLeft();
      }
    }
    
    if (Math.abs(offset.y) > swipeThreshold || Math.abs(velocity.y) > velocityThreshold) {
      if (offset.y > 0 && onSwipeDown) {
        onSwipeDown();
      } else if (offset.y < 0 && onSwipeUp) {
        onSwipeUp();
      }
    }
  };
  
  return {
    drag: isTouchDevice,
    onDragEnd: (_: any, info: PanInfo) => handleDragEnd(info),
    dragConstraints: { left: 0, right: 0, top: 0, bottom: 0 },
    dragElastic: 0.1,
  };
};

// Responsive grid system
export const ResponsiveGrid: React.FC<{
  children: React.ReactNode;
  spacing?: number;
  columns?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
}> = ({ children, spacing = 3, columns = { xs: 1, sm: 2, md: 3, lg: 4, xl: 5 } }) => {
  return (
    <Grid container spacing={spacing}>
      {React.Children.map(children, (child, index) => (
        <Grid item xs={12 / (columns.xs || 1)} sm={12 / (columns.sm || 2)} md={12 / (columns.md || 3)} lg={12 / (columns.lg || 4)} xl={12 / (columns.xl || 5)} key={index}>
          {child}
        </Grid>
      ))}
    </Grid>
  );
};

// Adaptive container with premium effects
export const PremiumContainer: React.FC<{
  children: React.ReactNode;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;
  padding?: boolean;
  centerContent?: boolean;
  fullHeight?: boolean;
}> = ({ children, maxWidth = 'lg', padding = true, centerContent = false, fullHeight = false }) => {
  const { themeConfig } = useTheme();
  const { isMobile, isTablet } = useResponsive();
  
  return (
    <Container
      maxWidth={maxWidth}
      sx={{
        padding: padding ? (isMobile ? '16px' : isTablet ? '24px' : '32px') : 0,
        minHeight: fullHeight ? '100vh' : 'auto',
        display: centerContent ? 'flex' : 'block',
        alignItems: centerContent ? 'center' : 'stretch',
        justifyContent: centerContent ? 'center' : 'flex-start',
        position: 'relative',
        
        // Add subtle background effects
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(circle at 20% 20%, ${themeConfig.effects.glowColor}05 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, ${themeConfig.accent}05 0%, transparent 50%)
          `,
          pointerEvents: 'none',
          zIndex: -1,
        },
      }}
    >
      {children}
    </Container>
  );
};

// Pull-to-refresh component
export const PullToRefresh: React.FC<{
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
  disabled?: boolean;
}> = ({ onRefresh, children, disabled = false }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const { isTouchDevice } = useResponsive();
  const { themeConfig } = useTheme();
  
  const handleDrag = (info: PanInfo) => {
    if (disabled || !isTouchDevice || window.scrollY > 0) return;
    
    const distance = Math.max(0, info.offset.y);
    setPullDistance(Math.min(distance, 100));
  };
  
  const handleDragEnd = async (info: PanInfo) => {
    if (disabled || !isTouchDevice || pullDistance < 60) {
      setPullDistance(0);
      return;
    }
    
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
      setPullDistance(0);
    }
  };
  
  const refreshIndicatorScale = Math.min(pullDistance / 60, 1);
  const refreshIndicatorRotation = (pullDistance / 100) * 360;
  
  return (
    <motion.div
      drag={isTouchDevice ? 'y' : false}
      onDrag={(_, info) => handleDrag(info)}
      onDragEnd={(_, info) => handleDragEnd(info)}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0.3, bottom: 0 }}
      style={{ 
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Refresh indicator */}
      <AnimatePresence>
        {pullDistance > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'absolute',
              top: 0,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 10,
              padding: '16px',
            }}
          >
            <motion.div
              animate={{
                scale: refreshIndicatorScale,
                rotate: isRefreshing ? 360 : refreshIndicatorRotation,
              }}
              transition={{
                rotate: isRefreshing ? { duration: 1, repeat: Infinity, ease: 'linear' } : { duration: 0.1 },
                scale: { duration: 0.2 },
              }}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                border: `3px solid ${themeConfig.primary}`,
                borderTop: `3px solid transparent`,
                background: themeConfig.background.paper,
                boxShadow: `0 4px 12px ${themeConfig.effects.shadowColor}30`,
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Content with offset */}
      <motion.div
        animate={{ y: isRefreshing ? 60 : 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

// Orientation-specific wrapper
export const OrientationWrapper: React.FC<{
  children: React.ReactNode;
  portraitContent?: React.ReactNode;
  landscapeContent?: React.ReactNode;
}> = ({ children, portraitContent, landscapeContent }) => {
  const [isLandscape, setIsLandscape] = useState(false);
  
  useEffect(() => {
    const checkOrientation = () => {
      setIsLandscape(window.innerWidth > window.innerHeight);
    };
    
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);
  
  if (portraitContent && !isLandscape) return <>{portraitContent}</>;
  if (landscapeContent && isLandscape) return <>{landscapeContent}</>;
  
  return <>{children}</>;
};

export default {
  PremiumMobileNav,
  PremiumAppBar,
  PremiumSwipeableDrawer,
  ResponsiveGrid,
  PremiumContainer,
  PullToRefresh,
  OrientationWrapper,
  useResponsive,
  useAdaptiveDensity,
  useGestureNavigation,
};