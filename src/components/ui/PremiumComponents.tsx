// Premium UI Components with Advanced Visual Effects
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { 
  Button as MUIButton, 
  Card as MUICard, 
  Paper, 
  Typography, 
  Switch,
  Slider,
  IconButton,
  Fab,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  ButtonProps,
  CardProps,
  SwitchProps,
  SliderProps,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { useTheme, useThemeTransition } from './ThemeProvider';

// Premium Button Component
export const PremiumButton = styled(motion(MUIButton))<ButtonProps & { glowIntensity?: number }>(
  ({ theme, glowIntensity = 1 }) => {
    const themeConfig = (theme as any).premiumConfig;
    const isGlass = (theme as any).isGlass;
    
    return {
      position: 'relative',
      overflow: 'hidden',
      borderRadius: '16px',
      padding: '12px 24px',
      fontWeight: 600,
      textTransform: 'none',
      backdropFilter: isGlass ? themeConfig?.effects?.backdropFilter : 'none',
      background: themeConfig?.effects?.gradient || themeConfig?.primary,
      border: isGlass ? `1px solid ${themeConfig?.primary}40` : 'none',
      boxShadow: `
        0 4px 20px ${themeConfig?.effects?.shadowColor}40,
        inset 0 1px 0 rgba(255, 255, 255, 0.2)
      `,
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: '-100%',
        width: '100%',
        height: '100%',
        background: `linear-gradient(90deg, transparent, ${themeConfig?.effects?.glowColor}30, transparent)`,
        transition: 'left 0.5s ease',
      },
      
      '&:hover': {
        transform: 'translateY(-2px) scale(1.02)',
        boxShadow: `
          0 8px 30px ${themeConfig?.effects?.shadowColor}60,
          0 0 ${20 * glowIntensity}px ${themeConfig?.effects?.glowColor}50,
          inset 0 1px 0 rgba(255, 255, 255, 0.3)
        `,
        '&::before': {
          left: '100%',
        },
      },
      
      '&:active': {
        transform: 'translateY(0px) scale(0.98)',
      },
      
      // Pulse animation for primary actions
      '&.pulse': {
        animation: `premium-pulse 2s infinite`,
        '@keyframes premium-pulse': {
          '0%': {
            boxShadow: `0 0 0 0 ${themeConfig?.primary}60`,
          },
          '70%': {
            boxShadow: `0 0 0 10px ${themeConfig?.primary}00`,
          },
          '100%': {
            boxShadow: `0 0 0 0 ${themeConfig?.primary}00`,
          },
        },
      },
    };
  }
);

// Premium Card Component
export const PremiumCard = styled(motion(MUICard))<CardProps & { 
  hoverEffect?: 'lift' | 'glow' | 'scale' | 'none';
  glassEffect?: boolean;
}>(({ theme, hoverEffect = 'lift', glassEffect = false }) => {
  const themeConfig = (theme as any).premiumConfig;
  const isGlass = (theme as any).isGlass || glassEffect;
  
  return {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: '24px',
    background: isGlass ? themeConfig?.surface?.primary : themeConfig?.background?.paper,
    backdropFilter: isGlass ? themeConfig?.effects?.backdropFilter : 'none',
    border: isGlass ? `1px solid rgba(255, 255, 255, 0.1)` : 'none',
    boxShadow: `
      0 8px 32px ${themeConfig?.effects?.shadowColor}30,
      inset 0 1px 0 rgba(255, 255, 255, 0.1)
    `,
    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '2px',
      background: themeConfig?.effects?.gradient,
      opacity: 0,
      transition: 'opacity 0.3s ease',
    },
    
    '&:hover': {
      ...(hoverEffect === 'lift' && {
        transform: 'translateY(-8px)',
        boxShadow: `
          0 16px 48px ${themeConfig?.effects?.shadowColor}50,
          0 0 20px ${themeConfig?.effects?.glowColor}30,
          inset 0 1px 0 rgba(255, 255, 255, 0.2)
        `,
      }),
      ...(hoverEffect === 'glow' && {
        boxShadow: `
          0 8px 32px ${themeConfig?.effects?.shadowColor}40,
          0 0 40px ${themeConfig?.effects?.glowColor}40,
          inset 0 1px 0 rgba(255, 255, 255, 0.2)
        `,
      }),
      ...(hoverEffect === 'scale' && {
        transform: 'scale(1.02)',
      }),
      '&::before': {
        opacity: 1,
      },
    },
    
    // Shimmer effect
    '&.shimmer': {
      '&::after': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: '-100%',
        width: '100%',
        height: '100%',
        background: `linear-gradient(90deg, transparent, ${themeConfig?.effects?.glowColor}20, transparent)`,
        animation: 'shimmer 2s infinite',
        '@keyframes shimmer': {
          '0%': { left: '-100%' },
          '100%': { left: '100%' },
        },
      },
    },
  };
});

// Premium Switch Component
export const PremiumSwitch = styled(Switch)<SwitchProps>(({ theme }) => {
  const themeConfig = (theme as any).premiumConfig;
  
  return {
    '& .MuiSwitch-switchBase': {
      '&.Mui-checked': {
        '& + .MuiSwitch-track': {
          background: themeConfig?.effects?.gradient || themeConfig?.primary,
          opacity: 1,
          boxShadow: `0 0 15px ${themeConfig?.effects?.glowColor}50`,
        },
        '& .MuiSwitch-thumb': {
          background: '#ffffff',
          boxShadow: `
            0 4px 8px ${themeConfig?.effects?.shadowColor}30,
            0 0 10px ${themeConfig?.effects?.glowColor}40
          `,
        },
      },
    },
    '& .MuiSwitch-thumb': {
      background: themeConfig?.surface?.secondary,
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    },
    '& .MuiSwitch-track': {
      borderRadius: '12px',
      background: themeConfig?.surface?.tertiary,
      opacity: 1,
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    },
  };
});

// Premium Slider Component
export const PremiumSlider = styled(Slider)<SliderProps>(({ theme }) => {
  const themeConfig = (theme as any).premiumConfig;
  
  return {
    height: '8px',
    
    '& .MuiSlider-track': {
      height: '8px',
      borderRadius: '4px',
      background: themeConfig?.effects?.gradient || themeConfig?.primary,
      border: 'none',
      boxShadow: `0 0 10px ${themeConfig?.effects?.glowColor}40`,
    },
    
    '& .MuiSlider-rail': {
      height: '8px',
      borderRadius: '4px',
      background: themeConfig?.surface?.tertiary,
    },
    
    '& .MuiSlider-thumb': {
      width: '24px',
      height: '24px',
      background: '#ffffff',
      border: `3px solid ${themeConfig?.primary}`,
      boxShadow: `
        0 4px 12px ${themeConfig?.effects?.shadowColor}40,
        0 0 10px ${themeConfig?.effects?.glowColor}30
      `,
      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
      
      '&:hover, &.Mui-focusVisible': {
        boxShadow: `
          0 6px 16px ${themeConfig?.effects?.shadowColor}50,
          0 0 20px ${themeConfig?.effects?.glowColor}50
        `,
        transform: 'scale(1.15)',
      },
      
      '&:active': {
        boxShadow: `
          0 8px 20px ${themeConfig?.effects?.shadowColor}60,
          0 0 25px ${themeConfig?.effects?.glowColor}60
        `,
      },
      
      '&::before': {
        boxShadow: 'none',
      },
    },
  };
});

// Premium Floating Action Button
export const PremiumFAB: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  size?: 'small' | 'medium' | 'large';
  variant?: 'circular' | 'extended';
  pulseEffect?: boolean;
}> = ({ children, onClick, size = 'large', variant = 'circular', pulseEffect = false }) => {
  const { themeConfig, animationsEnabled } = useTheme();
  
  return (
    <motion.div
      whileHover={animationsEnabled ? { scale: 1.1 } : {}}
      whileTap={animationsEnabled ? { scale: 0.95 } : {}}
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 1050,
      }}
    >
      <Fab
        size={size}
        onClick={onClick}
        sx={{
          background: themeConfig.effects.gradient || themeConfig.primary,
          backdropFilter: themeConfig.effects.backdropFilter,
          boxShadow: `
            0 8px 24px ${themeConfig.effects.shadowColor}40,
            0 0 20px ${themeConfig.effects.glowColor}30
          `,
          border: `1px solid ${themeConfig.primary}40`,
          color: themeConfig.text.primary,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          
          '&:hover': {
            background: themeConfig.effects.gradient || themeConfig.secondary,
            boxShadow: `
              0 12px 32px ${themeConfig.effects.shadowColor}60,
              0 0 30px ${themeConfig.effects.glowColor}50
            `,
            transform: 'translateY(-2px)',
          },
          
          ...(pulseEffect && {
            animation: 'premium-fab-pulse 2s infinite',
            '@keyframes premium-fab-pulse': {
              '0%': {
                boxShadow: `
                  0 8px 24px ${themeConfig.effects.shadowColor}40,
                  0 0 0 0 ${themeConfig.primary}60
                `,
              },
              '70%': {
                boxShadow: `
                  0 8px 24px ${themeConfig.effects.shadowColor}40,
                  0 0 0 10px ${themeConfig.primary}00
                `,
              },
              '100%': {
                boxShadow: `
                  0 8px 24px ${themeConfig.effects.shadowColor}40,
                  0 0 0 0 ${themeConfig.primary}00
                `,
              },
            },
          }),
        }}
      >
        {children}
      </Fab>
    </motion.div>
  );
};

// Premium Toast Notifications
export const PremiumToast: React.FC<{
  open: boolean;
  message: string;
  severity?: 'success' | 'error' | 'warning' | 'info';
  onClose: () => void;
  autoHideDuration?: number;
}> = ({ open, message, severity = 'info', onClose, autoHideDuration = 6000 }) => {
  const { themeConfig } = useTheme();
  
  return (
    <Snackbar
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      sx={{
        '& .MuiSnackbarContent-root': {
          background: 'transparent',
          boxShadow: 'none',
          padding: 0,
        },
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: -50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -50, scale: 0.9 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <Alert
          onClose={onClose}
          severity={severity}
          sx={{
            backdropFilter: themeConfig.effects.backdropFilter,
            background: `${themeConfig.surface.primary}f0`,
            border: `1px solid ${themeConfig.primary}40`,
            borderRadius: '16px',
            boxShadow: `
              0 8px 32px ${themeConfig.effects.shadowColor}50,
              0 0 20px ${themeConfig.effects.glowColor}20
            `,
            color: themeConfig.text.primary,
            
            '& .MuiAlert-icon': {
              color: themeConfig.primary,
            },
            
            '& .MuiAlert-action': {
              color: themeConfig.text.secondary,
            },
          }}
        >
          {message}
        </Alert>
      </motion.div>
    </Snackbar>
  );
};

// Premium Modal/Dialog
export const PremiumDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}> = ({ open, onClose, title, children, actions, maxWidth = 'sm' }) => {
  const { themeConfig, animationsEnabled } = useTheme();
  
  return (
    <AnimatePresence>
      {open && (
        <Dialog
          open={open}
          onClose={onClose}
          maxWidth={maxWidth}
          fullWidth
          sx={{
            '& .MuiBackdrop-root': {
              backdropFilter: 'blur(10px)',
              background: 'rgba(0, 0, 0, 0.5)',
            },
            '& .MuiDialog-paper': {
              background: themeConfig.background.paper,
              backdropFilter: themeConfig.effects.backdropFilter,
              border: `1px solid ${themeConfig.primary}30`,
              borderRadius: '24px',
              boxShadow: `
                0 24px 64px ${themeConfig.effects.shadowColor}60,
                0 0 40px ${themeConfig.effects.glowColor}20,
                inset 0 1px 0 rgba(255, 255, 255, 0.1)
              `,
              overflow: 'hidden',
            },
          }}
          TransitionComponent={motion.div as any}
          TransitionProps={{
            initial: animationsEnabled ? { opacity: 0, scale: 0.8, y: 50 } : {},
            animate: animationsEnabled ? { opacity: 1, scale: 1, y: 0 } : {},
            exit: animationsEnabled ? { opacity: 0, scale: 0.8, y: 50 } : {},
            transition: { duration: 0.3, ease: 'easeOut' },
          } as any}
        >
          <DialogTitle
            sx={{
              background: `linear-gradient(90deg, ${themeConfig.primary}20, transparent)`,
              borderBottom: `1px solid ${themeConfig.primary}20`,
              color: themeConfig.text.primary,
              fontWeight: 600,
            }}
          >
            {title}
          </DialogTitle>
          <DialogContent
            sx={{
              color: themeConfig.text.primary,
              padding: '24px',
            }}
          >
            {children}
          </DialogContent>
          {actions && (
            <DialogActions
              sx={{
                borderTop: `1px solid ${themeConfig.primary}20`,
                padding: '16px 24px',
              }}
            >
              {actions}
            </DialogActions>
          )}
        </Dialog>
      )}
    </AnimatePresence>
  );
};

// Premium Menu/Dropdown
export const PremiumMenu: React.FC<{
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  items: Array<{
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
    disabled?: boolean;
  }>;
}> = ({ anchorEl, open, onClose, items }) => {
  const { themeConfig } = useTheme();
  
  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          background: themeConfig.background.paper,
          backdropFilter: themeConfig.effects.backdropFilter,
          border: `1px solid ${themeConfig.primary}30`,
          borderRadius: '16px',
          boxShadow: `
            0 16px 48px ${themeConfig.effects.shadowColor}50,
            0 0 20px ${themeConfig.effects.glowColor}20,
            inset 0 1px 0 rgba(255, 255, 255, 0.1)
          `,
          minWidth: '200px',
          padding: '8px',
        },
      }}
      transformOrigin={{ horizontal: 'right', vertical: 'top' }}
      anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
    >
      {items.map((item, index) => (
        <motion.div
          key={index}
          whileHover={{ x: 4 }}
          transition={{ duration: 0.2 }}
        >
          <MenuItem
            onClick={() => {
              item.onClick();
              onClose();
            }}
            disabled={item.disabled}
            sx={{
              borderRadius: '12px',
              margin: '2px 0',
              padding: '12px 16px',
              color: themeConfig.text.primary,
              transition: 'all 0.2s ease',
              
              '&:hover': {
                background: `${themeConfig.primary}15`,
                color: themeConfig.primary,
              },
              
              '&.Mui-disabled': {
                color: themeConfig.text.tertiary,
              },
            }}
          >
            {item.icon && (
              <span style={{ marginRight: '12px', display: 'flex', alignItems: 'center' }}>
                {item.icon}
              </span>
            )}
            {item.label}
          </MenuItem>
        </motion.div>
      ))}
    </Menu>
  );
};

// Premium Loading Component
export const PremiumLoader: React.FC<{
  size?: number;
  variant?: 'circular' | 'linear' | 'dots';
}> = ({ size = 40, variant = 'circular' }) => {
  const { themeConfig } = useTheme();
  
  if (variant === 'dots') {
    return (
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center' }}>
        {[0, 1, 2].map((index) => (
          <motion.div
            key={index}
            animate={{
              y: [0, -10, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: index * 0.1,
            }}
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: themeConfig.effects.gradient || themeConfig.primary,
              boxShadow: `0 0 10px ${themeConfig.effects.glowColor}40`,
            }}
          />
        ))}
      </div>
    );
  }
  
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      style={{
        width: size,
        height: size,
        border: `3px solid ${themeConfig.surface.tertiary}`,
        borderTop: `3px solid ${themeConfig.primary}`,
        borderRadius: '50%',
        boxShadow: `0 0 20px ${themeConfig.effects.glowColor}30`,
      }}
    />
  );
};

export default {
  PremiumButton,
  PremiumCard,
  PremiumSwitch,
  PremiumSlider,
  PremiumFAB,
  PremiumToast,
  PremiumDialog,
  PremiumMenu,
  PremiumLoader,
};