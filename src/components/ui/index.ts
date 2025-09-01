// UI Design System Components - FRD Section 2.2.1
export { 
  AppThemeProvider as ThemeProvider, 
  useTheme, 
  useRTL,
  useThemeTransition,
  useBackgroundEffects,
  ThemeSelector
} from './ThemeProvider';

export { 
  ResponsiveContainer, 
  ResponsiveGrid, 
  ResponsiveShow, 
  ResponsiveHide,
  useBreakpoint,
  useResponsiveSpacing,
  useResponsiveTypography 
} from './ResponsiveContainer';

export { 
  ScreenReaderOnly,
  SkipLink,
  FocusTrap,
  LiveRegion,
  ProgressAnnouncer,
  useHighContrastMode,
  useReducedMotion,
  useFocusManagement,
  useKeyboardNavigation 
} from './AccessibilityUtils';

export { ErrorBoundary } from './ErrorBoundary';

// Premium Components
export {
  PremiumButton,
  PremiumCard,
  PremiumSwitch,
  PremiumSlider,
  PremiumFAB,
  PremiumToast,
  PremiumDialog,
  PremiumMenu,
  PremiumLoader,
} from './PremiumComponents';

// Premium Typography
export {
  PremiumHeading,
  PremiumText,
  TypewriterText,
  AnimatedCounter,
  RevealText,
  MarqueeText,
  TypographyShowcase,
  loadCustomFonts,
  useFontLoader,
} from './PremiumTypography';

// Responsive Premium Components
export {
  PremiumMobileNav,
  PremiumAppBar,
  PremiumSwipeableDrawer,
  ResponsiveGrid as PremiumResponsiveGrid,
  PremiumContainer,
  PullToRefresh,
  OrientationWrapper,
  useResponsive,
  useAdaptiveDensity,
  useGestureNavigation,
} from './ResponsivePremium';

// Premium Showcase
export { PremiumShowcase } from './PremiumShowcase';