// Responsive Design Components - FRD REQ-UI-003
import React, { ReactNode } from 'react';
import { Box, Container, useMediaQuery, useTheme } from '@mui/material';
import { Breakpoint } from '@mui/material/styles';

interface ResponsiveContainerProps {
  children: ReactNode;
  maxWidth?: Breakpoint;
  disableGutters?: boolean;
  sx?: object;
}

export const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  maxWidth = 'xl',
  disableGutters = false,
  sx = {},
}) => {
  return (
    <Container
      maxWidth={maxWidth}
      disableGutters={disableGutters}
      sx={{
        px: { xs: 1, sm: 2, md: 3 },
        ...sx,
      }}
    >
      {children}
    </Container>
  );
};

interface ResponsiveBreakpoints {
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
}

interface ResponsiveGridProps {
  children: ReactNode;
  spacing?: number | ResponsiveBreakpoints;
  columns?: number | ResponsiveBreakpoints;
  sx?: object;
}

export const ResponsiveGrid: React.FC<ResponsiveGridProps> = ({
  children,
  spacing = { xs: 1, sm: 2, md: 3 },
  columns = { xs: 1, sm: 2, md: 3, lg: 4 },
  sx = {},
}) => {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: `repeat(${typeof columns === 'object' ? columns.xs || 1 : columns}, 1fr)`,
          sm: `repeat(${typeof columns === 'object' ? columns.sm || 2 : columns}, 1fr)`,
          md: `repeat(${typeof columns === 'object' ? columns.md || 3 : columns}, 1fr)`,
          lg: `repeat(${typeof columns === 'object' ? columns.lg || 4 : columns}, 1fr)`,
          xl: `repeat(${typeof columns === 'object' ? columns.xl || 4 : columns}, 1fr)`,
        },
        gap: spacing as any,
        ...sx,
      }}
    >
      {children}
    </Box>
  );
};

// Responsive visibility components
interface ResponsiveShowProps {
  children: ReactNode;
  breakpoint: Breakpoint;
  direction?: 'up' | 'down';
}

export const ResponsiveShow: React.FC<ResponsiveShowProps> = ({
  children,
  breakpoint,
  direction = 'up',
}) => {
  const theme = useTheme();
  const matches = useMediaQuery(
    direction === 'up' 
      ? theme.breakpoints.up(breakpoint)
      : theme.breakpoints.down(breakpoint)
  );

  return matches ? <>{children}</> : null;
};

export const ResponsiveHide: React.FC<ResponsiveShowProps> = ({
  children,
  breakpoint,
  direction = 'up',
}) => {
  const theme = useTheme();
  const matches = useMediaQuery(
    direction === 'up' 
      ? theme.breakpoints.up(breakpoint)
      : theme.breakpoints.down(breakpoint)
  );

  return !matches ? <>{children}</> : null;
};

// Mobile-first responsive hooks
export const useBreakpoint = () => {
  const theme = useTheme();
  
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const isLargeDesktop = useMediaQuery(theme.breakpoints.up('lg'));

  return {
    isMobile,
    isTablet,
    isDesktop,
    isLargeDesktop,
    current: isMobile ? 'mobile' : isTablet ? 'tablet' : isDesktop ? 'desktop' : 'large',
  };
};

// Responsive spacing hook
export const useResponsiveSpacing = () => {
  const { isMobile, isTablet } = useBreakpoint();

  const getSpacing = (mobile: number, tablet?: number, desktop?: number) => ({
    xs: mobile,
    sm: tablet || mobile * 1.5,
    md: desktop || mobile * 2,
  });

  const getPadding = (base: number = 1) => getSpacing(base, base * 1.5, base * 2);
  const getMargin = (base: number = 1) => getSpacing(base, base * 1.5, base * 2);

  return {
    spacing: getSpacing,
    padding: getPadding,
    margin: getMargin,
    isMobile,
    isTablet,
  };
};

// Responsive typography hook
export const useResponsiveTypography = () => {
  const { isMobile, isTablet } = useBreakpoint();

  const getVariant = (mobile: string, tablet?: string, desktop?: string) => {
    if (isMobile) return mobile;
    if (isTablet) return tablet || mobile;
    return desktop || tablet || mobile;
  };

  return {
    getVariant,
    heroTitle: getVariant('h4', 'h3', 'h2'),
    sectionTitle: getVariant('h6', 'h5', 'h4'),
    cardTitle: getVariant('body1', 'h6', 'h6'),
    bodyText: getVariant('body2', 'body1', 'body1'),
  };
};