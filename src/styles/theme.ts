// Material-UI 3 Design System with Premium Themes - Enhanced Theme System
import { createTheme, type ThemeOptions } from '@mui/material/styles';
import type { PaletteMode } from '@mui/material';

// Premium theme names
export type PremiumThemeName = 
  | 'default-light'
  | 'default-dark'
  | 'midnight-jazz'
  | 'aurora'
  | 'carbon'
  | 'sunset-vibes'
  | 'ocean-breeze'
  | 'cosmic'
  | 'vintage-vinyl'
  | 'glass';

// Premium theme configuration
export interface PremiumThemeConfig {
  name: PremiumThemeName;
  displayName: string;
  description: string;
  primary: string;
  secondary: string;
  accent: string;
  background: {
    default: string;
    paper: string;
    elevated: string;
  };
  surface: {
    primary: string;
    secondary: string;
    tertiary: string;
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
  };
  effects: {
    gradient?: string;
    backdropFilter?: string;
    particleColor?: string;
    glowColor?: string;
    shadowColor?: string;
  };
  animations: {
    enabled: boolean;
    intensity: 'subtle' | 'normal' | 'enhanced';
  };
}

// Premium theme definitions
const premiumThemes: Record<PremiumThemeName, PremiumThemeConfig> = {
  'default-light': {
    name: 'default-light',
    displayName: 'Default Light',
    description: 'Clean and modern light theme',
    primary: '#2196f3',
    secondary: '#e91e63',
    accent: '#ffc107',
    background: {
      default: '#fafafa',
      paper: '#ffffff',
      elevated: '#f5f5f5',
    },
    surface: {
      primary: '#ffffff',
      secondary: '#f8f9fa',
      tertiary: '#e9ecef',
    },
    text: {
      primary: '#212121',
      secondary: '#757575',
      tertiary: '#9e9e9e',
    },
    effects: {
      shadowColor: 'rgba(0, 0, 0, 0.1)',
    },
    animations: {
      enabled: true,
      intensity: 'normal',
    },
  },
  'default-dark': {
    name: 'default-dark',
    displayName: 'Default Dark',
    description: 'Sleek dark theme for low-light environments',
    primary: '#2196f3',
    secondary: '#e91e63',
    accent: '#ffc107',
    background: {
      default: '#212121',
      paper: '#424242',
      elevated: '#303030',
    },
    surface: {
      primary: '#424242',
      secondary: '#333333',
      tertiary: '#2c2c2c',
    },
    text: {
      primary: '#f5f5f5',
      secondary: '#bdbdbd',
      tertiary: '#9e9e9e',
    },
    effects: {
      shadowColor: 'rgba(0, 0, 0, 0.3)',
    },
    animations: {
      enabled: true,
      intensity: 'normal',
    },
  },
  'midnight-jazz': {
    name: 'midnight-jazz',
    displayName: 'Midnight Jazz',
    description: 'Deep blues with luxurious gold accents',
    primary: '#1a237e',
    secondary: '#ffd700',
    accent: '#ff6b35',
    background: {
      default: 'linear-gradient(135deg, #0d1421 0%, #1a237e 100%)',
      paper: 'rgba(26, 35, 126, 0.15)',
      elevated: 'rgba(26, 35, 126, 0.25)',
    },
    surface: {
      primary: 'rgba(26, 35, 126, 0.2)',
      secondary: 'rgba(13, 20, 33, 0.8)',
      tertiary: 'rgba(255, 215, 0, 0.1)',
    },
    text: {
      primary: '#ffffff',
      secondary: '#e8eaf6',
      tertiary: '#ffd700',
    },
    effects: {
      gradient: 'linear-gradient(135deg, #1a237e 0%, #3949ab 50%, #ffd700 100%)',
      backdropFilter: 'blur(20px) saturate(180%)',
      glowColor: '#ffd700',
      shadowColor: 'rgba(26, 35, 126, 0.4)',
    },
    animations: {
      enabled: true,
      intensity: 'enhanced',
    },
  },
  'aurora': {
    name: 'aurora',
    displayName: 'Aurora',
    description: 'Northern lights inspired with flowing gradients',
    primary: '#00bcd4',
    secondary: '#e91e63',
    accent: '#4caf50',
    background: {
      default: 'linear-gradient(135deg, #0a0e27 0%, #1e3c72 50%, #2a5298 100%)',
      paper: 'rgba(30, 60, 114, 0.15)',
      elevated: 'rgba(30, 60, 114, 0.25)',
    },
    surface: {
      primary: 'rgba(30, 60, 114, 0.2)',
      secondary: 'rgba(10, 14, 39, 0.8)',
      tertiary: 'rgba(0, 188, 212, 0.1)',
    },
    text: {
      primary: '#ffffff',
      secondary: '#b3e5fc',
      tertiary: '#00bcd4',
    },
    effects: {
      gradient: 'linear-gradient(135deg, #00bcd4 0%, #e91e63 50%, #4caf50 100%)',
      backdropFilter: 'blur(25px) saturate(200%)',
      glowColor: '#00bcd4',
      shadowColor: 'rgba(30, 60, 114, 0.4)',
      particleColor: '#00bcd4',
    },
    animations: {
      enabled: true,
      intensity: 'enhanced',
    },
  },
  'carbon': {
    name: 'carbon',
    displayName: 'Carbon',
    description: 'Ultra-dark with electric neon accents',
    primary: '#00ff41',
    secondary: '#ff0080',
    accent: '#00d4ff',
    background: {
      default: '#0a0a0a',
      paper: 'rgba(20, 20, 20, 0.9)',
      elevated: 'rgba(30, 30, 30, 0.9)',
    },
    surface: {
      primary: 'rgba(20, 20, 20, 0.95)',
      secondary: 'rgba(15, 15, 15, 0.9)',
      tertiary: 'rgba(0, 255, 65, 0.05)',
    },
    text: {
      primary: '#ffffff',
      secondary: '#b0b0b0',
      tertiary: '#00ff41',
    },
    effects: {
      gradient: 'linear-gradient(135deg, #00ff41 0%, #ff0080 50%, #00d4ff 100%)',
      backdropFilter: 'blur(15px) contrast(120%)',
      glowColor: '#00ff41',
      shadowColor: 'rgba(0, 255, 65, 0.3)',
    },
    animations: {
      enabled: true,
      intensity: 'enhanced',
    },
  },
  'sunset-vibes': {
    name: 'sunset-vibes',
    displayName: 'Sunset Vibes',
    description: 'Warm gradients reminiscent of golden hour',
    primary: '#ff6b35',
    secondary: '#f7931e',
    accent: '#ffcc02',
    background: {
      default: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
      paper: 'rgba(118, 75, 162, 0.15)',
      elevated: 'rgba(118, 75, 162, 0.25)',
    },
    surface: {
      primary: 'rgba(118, 75, 162, 0.2)',
      secondary: 'rgba(102, 126, 234, 0.15)',
      tertiary: 'rgba(255, 107, 53, 0.1)',
    },
    text: {
      primary: '#ffffff',
      secondary: '#f3e5f5',
      tertiary: '#ff6b35',
    },
    effects: {
      gradient: 'linear-gradient(135deg, #ff6b35 0%, #f7931e 50%, #ffcc02 100%)',
      backdropFilter: 'blur(20px) saturate(150%)',
      glowColor: '#ff6b35',
      shadowColor: 'rgba(255, 107, 53, 0.3)',
    },
    animations: {
      enabled: true,
      intensity: 'enhanced',
    },
  },
  'ocean-breeze': {
    name: 'ocean-breeze',
    displayName: 'Ocean Breeze',
    description: 'Aqua and teal with flowing wave patterns',
    primary: '#00acc1',
    secondary: '#26a69a',
    accent: '#80deea',
    background: {
      default: 'linear-gradient(135deg, #006064 0%, #00838f 50%, #00acc1 100%)',
      paper: 'rgba(0, 131, 143, 0.15)',
      elevated: 'rgba(0, 131, 143, 0.25)',
    },
    surface: {
      primary: 'rgba(0, 131, 143, 0.2)',
      secondary: 'rgba(0, 96, 100, 0.15)',
      tertiary: 'rgba(0, 172, 193, 0.1)',
    },
    text: {
      primary: '#ffffff',
      secondary: '#b2ebf2',
      tertiary: '#00acc1',
    },
    effects: {
      gradient: 'linear-gradient(135deg, #00acc1 0%, #26a69a 50%, #80deea 100%)',
      backdropFilter: 'blur(22px) saturate(170%)',
      glowColor: '#00acc1',
      shadowColor: 'rgba(0, 172, 193, 0.3)',
    },
    animations: {
      enabled: true,
      intensity: 'enhanced',
    },
  },
  'cosmic': {
    name: 'cosmic',
    displayName: 'Cosmic',
    description: 'Deep space theme with particle effects',
    primary: '#9c27b0',
    secondary: '#3f51b5',
    accent: '#e91e63',
    background: {
      default: 'radial-gradient(ellipse at center, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
      paper: 'rgba(26, 26, 46, 0.2)',
      elevated: 'rgba(26, 26, 46, 0.3)',
    },
    surface: {
      primary: 'rgba(26, 26, 46, 0.25)',
      secondary: 'rgba(22, 33, 62, 0.2)',
      tertiary: 'rgba(156, 39, 176, 0.1)',
    },
    text: {
      primary: '#ffffff',
      secondary: '#ce93d8',
      tertiary: '#9c27b0',
    },
    effects: {
      gradient: 'linear-gradient(135deg, #9c27b0 0%, #3f51b5 50%, #e91e63 100%)',
      backdropFilter: 'blur(30px) saturate(200%)',
      glowColor: '#9c27b0',
      shadowColor: 'rgba(156, 39, 176, 0.4)',
      particleColor: '#9c27b0',
    },
    animations: {
      enabled: true,
      intensity: 'enhanced',
    },
  },
  'vintage-vinyl': {
    name: 'vintage-vinyl',
    displayName: 'Vintage Vinyl',
    description: 'Retro warm tones with nostalgic feel',
    primary: '#d4af37',
    secondary: '#cd853f',
    accent: '#daa520',
    background: {
      default: 'linear-gradient(135deg, #3c1810 0%, #8b4513 50%, #a0522d 100%)',
      paper: 'rgba(139, 69, 19, 0.2)',
      elevated: 'rgba(139, 69, 19, 0.3)',
    },
    surface: {
      primary: 'rgba(139, 69, 19, 0.25)',
      secondary: 'rgba(60, 24, 16, 0.8)',
      tertiary: 'rgba(212, 175, 55, 0.1)',
    },
    text: {
      primary: '#f5deb3',
      secondary: '#deb887',
      tertiary: '#d4af37',
    },
    effects: {
      gradient: 'linear-gradient(135deg, #d4af37 0%, #cd853f 50%, #daa520 100%)',
      backdropFilter: 'blur(18px) sepia(20%)',
      glowColor: '#d4af37',
      shadowColor: 'rgba(212, 175, 55, 0.3)',
    },
    animations: {
      enabled: true,
      intensity: 'subtle',
    },
  },
  'glass': {
    name: 'glass',
    displayName: 'Glass',
    description: 'Transparent glassmorphism throughout',
    primary: '#ffffff',
    secondary: '#f0f0f0',
    accent: '#e0e0e0',
    background: {
      default: 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
      paper: 'rgba(255, 255, 255, 0.1)',
      elevated: 'rgba(255, 255, 255, 0.15)',
    },
    surface: {
      primary: 'rgba(255, 255, 255, 0.12)',
      secondary: 'rgba(255, 255, 255, 0.08)',
      tertiary: 'rgba(255, 255, 255, 0.06)',
    },
    text: {
      primary: 'rgba(255, 255, 255, 0.9)',
      secondary: 'rgba(255, 255, 255, 0.7)',
      tertiary: 'rgba(255, 255, 255, 0.5)',
    },
    effects: {
      gradient: 'linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%)',
      backdropFilter: 'blur(40px) saturate(180%)',
      glowColor: 'rgba(255, 255, 255, 0.3)',
      shadowColor: 'rgba(0, 0, 0, 0.1)',
    },
    animations: {
      enabled: true,
      intensity: 'subtle',
    },
  },
};

// Define color palette following Material Design 3
const colorTokens = {
  primary: {
    50: '#e3f2fd',
    100: '#bbdefb',
    200: '#90caf9',
    300: '#64b5f6',
    400: '#42a5f5',
    500: '#2196f3',
    600: '#1976d2',
    700: '#1565c0',
    800: '#0d47a1',
    900: '#0a1c4a',
  },
  secondary: {
    50: '#fce4ec',
    100: '#f8bbd9',
    200: '#f48fb1',
    300: '#f06292',
    400: '#ec407a',
    500: '#e91e63',
    600: '#d81b60',
    700: '#c2185b',
    800: '#ad1457',
    900: '#880e4f',
  },
  neutral: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#eeeeee',
    300: '#e0e0e0',
    400: '#bdbdbd',
    500: '#9e9e9e',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },
  error: {
    50: '#ffebee',
    100: '#ffcdd2',
    200: '#ef9a9a',
    300: '#e57373',
    400: '#ef5350',
    500: '#f44336',
    600: '#e53935',
    700: '#d32f2f',
    800: '#c62828',
    900: '#b71c1c',
  },
  success: {
    50: '#e8f5e8',
    100: '#c8e6c9',
    200: '#a5d6a7',
    300: '#81c784',
    400: '#66bb6a',
    500: '#4caf50',
    600: '#43a047',
    700: '#388e3c',
    800: '#2e7d32',
    900: '#1b5e20',
  },
  warning: {
    50: '#fff8e1',
    100: '#ffecb3',
    200: '#ffe082',
    300: '#ffd54f',
    400: '#ffca28',
    500: '#ffc107',
    600: '#ffb300',
    700: '#ffa000',
    800: '#ff8f00',
    900: '#ff6f00',
  },
};

// Responsive breakpoints (FRD REQ-UI-003)
const breakpoints = {
  values: {
    xs: 0,
    sm: 600,
    md: 900,
    lg: 1200,
    xl: 1536,
  },
};

// Typography scale optimized for music app
const typography = {
  fontFamily: [
    '"Roboto"',
    '"Helvetica"',
    '"Arial"',
    'sans-serif',
  ].join(','),
  h1: {
    fontSize: '2.5rem',
    fontWeight: 600,
    lineHeight: 1.2,
  },
  h2: {
    fontSize: '2rem',
    fontWeight: 600,
    lineHeight: 1.3,
  },
  h3: {
    fontSize: '1.5rem',
    fontWeight: 600,
    lineHeight: 1.4,
  },
  h4: {
    fontSize: '1.25rem',
    fontWeight: 500,
    lineHeight: 1.4,
  },
  h5: {
    fontSize: '1.125rem',
    fontWeight: 500,
    lineHeight: 1.5,
  },
  h6: {
    fontSize: '1rem',
    fontWeight: 500,
    lineHeight: 1.5,
  },
  body1: {
    fontSize: '1rem',
    fontWeight: 400,
    lineHeight: 1.6,
  },
  body2: {
    fontSize: '0.875rem',
    fontWeight: 400,
    lineHeight: 1.6,
  },
  caption: {
    fontSize: '0.75rem',
    fontWeight: 400,
    lineHeight: 1.5,
  },
};

// Premium component overrides
const getPremiumComponentOverrides = (
  themeConfig: PremiumThemeConfig,
  animations: any,
  isGlass: boolean
) => ({
  MuiCssBaseline: {
    styleOverrides: {
      body: {
        scrollbarWidth: 'thin',
        background: themeConfig.background.default,
        minHeight: '100vh',
        '&::-webkit-scrollbar': {
          width: '12px',
        },
        '&::-webkit-scrollbar-track': {
          background: themeConfig.surface.secondary,
          borderRadius: '6px',
        },
        '&::-webkit-scrollbar-thumb': {
          background: themeConfig.effects.gradient || themeConfig.primary,
          borderRadius: '6px',
          border: `2px solid ${themeConfig.surface.secondary}`,
        },
        '&::-webkit-scrollbar-thumb:hover': {
          background: themeConfig.secondary,
        },
        // Add premium grain texture
        '&::before': isGlass ? {} : {
          content: '""',
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: `
            radial-gradient(circle at 20% 80%, ${themeConfig.effects.glowColor}22 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, ${themeConfig.accent}22 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, ${themeConfig.secondary}11 0%, transparent 50%)
          `,
          pointerEvents: 'none',
          zIndex: -1,
        },
      },
      '*': {
        transition: `all ${animations.duration.short}ms ${animations.easing.ease}`,
      },
      // Premium focus styles
      '*:focus-visible': {
        outline: `2px solid ${themeConfig.primary}`,
        outlineOffset: '2px',
        boxShadow: `0 0 20px ${themeConfig.effects.glowColor}40`,
      },
    },
  },
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: '12px',
        textTransform: 'none' as const,
        fontWeight: 600,
        position: 'relative',
        overflow: 'hidden',
        transition: `all ${animations.duration.standard}ms ${animations.easing.ease}`,
        backdropFilter: isGlass ? themeConfig.effects.backdropFilter : 'none',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 8px 25px ${themeConfig.effects.shadowColor}60`,
          '&::before': {
            opacity: 1,
          },
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: themeConfig.effects.gradient,
          opacity: 0,
          transition: `opacity ${animations.duration.short}ms ${animations.easing.ease}`,
          zIndex: -1,
        },
        '&:active': {
          transform: 'translateY(0px)',
        },
      },
      contained: {
        background: themeConfig.effects.gradient || themeConfig.primary,
        color: themeConfig.text.primary,
        '&:hover': {
          background: themeConfig.effects.gradient || themeConfig.primary,
        },
      },
      outlined: {
        borderColor: themeConfig.primary,
        color: themeConfig.primary,
        backdropFilter: isGlass ? themeConfig.effects.backdropFilter : 'none',
        '&:hover': {
          borderColor: themeConfig.secondary,
          background: `${themeConfig.primary}15`,
        },
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: '20px',
        background: themeConfig.background.paper,
        backdropFilter: themeConfig.effects.backdropFilter,
        border: isGlass ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
        boxShadow: `
          0 8px 32px ${themeConfig.effects.shadowColor}60,
          inset 0 1px 0 rgba(255, 255, 255, 0.1)
        `,
        position: 'relative',
        overflow: 'hidden',
        transition: `all ${animations.duration.standard}ms ${animations.easing.ease}`,
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `
            0 12px 48px ${themeConfig.effects.shadowColor}80,
            0 0 20px ${themeConfig.effects.glowColor}30,
            inset 0 1px 0 rgba(255, 255, 255, 0.2)
          `,
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: '-100%',
          width: '100%',
          height: '100%',
          background: `linear-gradient(90deg, transparent, ${themeConfig.effects.glowColor}20, transparent)`,
          transition: `left ${animations.duration.complex}ms ${animations.easing.ease}`,
        },
        '&:hover::before': {
          left: '100%',
        },
      },
    },
  },
  MuiSlider: {
    styleOverrides: {
      root: {
        height: '8px',
        '& .MuiSlider-thumb': {
          width: '20px',
          height: '20px',
          background: themeConfig.effects.gradient || themeConfig.primary,
          border: `2px solid ${themeConfig.text.primary}`,
          boxShadow: `0 0 15px ${themeConfig.effects.glowColor}60`,
          '&:hover': {
            boxShadow: `0 0 25px ${themeConfig.effects.glowColor}80`,
            transform: 'scale(1.1)',
          },
          '&::before': {
            boxShadow: 'none',
          },
        },
        '& .MuiSlider-track': {
          border: 'none',
          height: '8px',
          background: themeConfig.effects.gradient || themeConfig.primary,
          borderRadius: '4px',
        },
        '& .MuiSlider-rail': {
          height: '8px',
          background: themeConfig.surface.tertiary,
          borderRadius: '4px',
        },
      },
    },
  },
  // Premium AppBar
  MuiAppBar: {
    styleOverrides: {
      root: {
        background: themeConfig.background.paper,
        backdropFilter: themeConfig.effects.backdropFilter,
        boxShadow: `0 4px 20px ${themeConfig.effects.shadowColor}40`,
        borderBottom: isGlass ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
      },
    },
  },
  // Premium Drawer
  MuiDrawer: {
    styleOverrides: {
      paper: {
        background: themeConfig.background.paper,
        backdropFilter: themeConfig.effects.backdropFilter,
        borderRight: isGlass ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
      },
    },
  },
  // Premium Paper
  MuiPaper: {
    styleOverrides: {
      root: {
        background: themeConfig.surface.primary,
        backdropFilter: themeConfig.effects.backdropFilter,
        border: isGlass ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
      },
    },
  },
});

// Premium font configurations
const premiumFonts = {
  inter: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  poppins: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
  roboto: '"Roboto", "Helvetica", "Arial", sans-serif',
};

// Advanced animation configurations
const premiumAnimations = {
  subtle: {
    duration: {
      shortest: 100,
      short: 150,
      standard: 200,
      complex: 250,
    },
    easing: {
      ease: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
      easeOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
    },
  },
  normal: {
    duration: {
      shortest: 150,
      short: 200,
      standard: 300,
      complex: 375,
    },
    easing: {
      ease: 'cubic-bezier(0.4, 0, 0.2, 1)',
      easeOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
    },
  },
  enhanced: {
    duration: {
      shortest: 200,
      short: 300,
      standard: 400,
      complex: 500,
    },
    easing: {
      ease: 'cubic-bezier(0.4, 0, 0.6, 1)',
      easeOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
    },
  },
};

// Create premium theme function
export const createPremiumTheme = (
  themeName: PremiumThemeName,
  customFont: keyof typeof premiumFonts = 'inter'
): ReturnType<typeof createTheme> => {
  const themeConfig = premiumThemes[themeName];
  const isDark = themeName !== 'default-light' && themeName !== 'glass';
  const isGlass = themeName === 'glass';
  const animations = premiumAnimations[themeConfig.animations.intensity];

  const themeOptions: ThemeOptions = {
    palette: {
      mode: isDark ? 'dark' : 'light',
      primary: {
        main: themeConfig.primary,
        light: isGlass ? 'rgba(255, 255, 255, 0.3)' : themeConfig.primary,
        dark: isGlass ? 'rgba(255, 255, 255, 0.1)' : themeConfig.primary,
        contrastText: themeConfig.text.primary,
      },
      secondary: {
        main: themeConfig.secondary,
        light: themeConfig.accent,
        dark: themeConfig.secondary,
        contrastText: themeConfig.text.primary,
      },
      error: {
        main: '#f44336',
        light: '#e57373',
        dark: '#d32f2f',
      },
      warning: {
        main: '#ff9800',
        light: '#ffb74d',
        dark: '#f57c00',
      },
      success: {
        main: '#4caf50',
        light: '#81c784',
        dark: '#388e3c',
      },
      background: {
        default: themeConfig.background.default,
        paper: themeConfig.background.paper,
      },
      text: {
        primary: themeConfig.text.primary,
        secondary: themeConfig.text.secondary,
        disabled: themeConfig.text.tertiary,
      },
      divider: isGlass ? 'rgba(255, 255, 255, 0.1)' : themeConfig.text.tertiary,
      // Custom palette extensions
      surface: {
        primary: themeConfig.surface.primary,
        secondary: themeConfig.surface.secondary,
        tertiary: themeConfig.surface.tertiary,
      },
    } as any,
    typography: {
      ...typography,
      fontFamily: premiumFonts[customFont],
      h1: {
        ...typography.h1,
        fontWeight: 700,
        letterSpacing: '-0.02em',
        background: themeConfig.effects.gradient,
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        color: isGlass ? themeConfig.text.primary : 'transparent',
      },
      h2: {
        ...typography.h2,
        fontWeight: 600,
        letterSpacing: '-0.01em',
      },
      h3: {
        ...typography.h3,
        fontWeight: 600,
        letterSpacing: '-0.005em',
      },
    },
    breakpoints,
    spacing: 8,
    shape: {
      borderRadius: 8,
    },
    components: getPremiumComponentOverrides(themeConfig, animations, isGlass),
  };

  const theme = createTheme(themeOptions);
  
  // Add custom properties to theme
  (theme as any).premiumConfig = themeConfig;
  (theme as any).animations = animations;
  (theme as any).isGlass = isGlass;
  
  return theme;
};

// Backward compatibility - Create legacy theme function
export const createAppTheme = (mode: PaletteMode): ReturnType<typeof createTheme> => {
  return createPremiumTheme(mode === 'dark' ? 'default-dark' : 'default-light');
};

// Export premium themes
export const premiumThemeConfigs = premiumThemes;

// Default themes
export const lightTheme = createAppTheme('light');
export const darkTheme = createAppTheme('dark');

// Premium theme instances
export const midnightJazzTheme = createPremiumTheme('midnight-jazz');
export const auroraTheme = createPremiumTheme('aurora');
export const carbonTheme = createPremiumTheme('carbon');
export const sunsetVibesTheme = createPremiumTheme('sunset-vibes');
export const oceanBreezeTheme = createPremiumTheme('ocean-breeze');
export const cosmicTheme = createPremiumTheme('cosmic');
export const vintageVinylTheme = createPremiumTheme('vintage-vinyl');
export const glassTheme = createPremiumTheme('glass');

// Theme tokens for custom components
export { colorTokens };

// Utility functions for theme detection
export const getSystemTheme = (): PaletteMode => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
};

export const watchSystemTheme = (callback: (mode: PaletteMode) => void): (() => void) => {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {};
  }

  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  
  const handler = (e: MediaQueryListEvent) => {
    callback(e.matches ? 'dark' : 'light');
  };

  mediaQuery.addEventListener('change', handler);
  
  return () => {
    mediaQuery.removeEventListener('change', handler);
  };
};

// Responsive utilities
export const responsiveValue = <T>(values: {
  xs?: T;
  sm?: T;
  md?: T;
  lg?: T;
  xl?: T;
}) => values;

// Animation tokens
export const animationTokens = {
  duration: {
    shortest: 150,
    shorter: 200,
    short: 250,
    standard: 300,
    complex: 375,
    enteringScreen: 225,
    leavingScreen: 195,
  },
  easing: {
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    easeOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',
  },
};

// Z-index tokens for layering
export const zIndexTokens = {
  mobileStepper: 1000,
  fab: 1050,
  speedDial: 1050,
  appBar: 1100,
  drawer: 1200,
  modal: 1300,
  snackbar: 1400,
  tooltip: 1500,
  player: 1250, // Custom for persistent player
};