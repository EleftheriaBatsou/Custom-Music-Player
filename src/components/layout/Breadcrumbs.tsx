// Breadcrumb Navigation - FRD REQ-NAV-004
import React, { useState } from 'react';
import {
  Breadcrumbs as MUIBreadcrumbs,
  Link,
  Typography,
  Box,
  IconButton,
} from '@mui/material';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate, Link as RouterLink } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  path: string;
  icon?: React.ReactNode;
}

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const breadcrumbs: BreadcrumbItem[] = [
      {
        label: 'Home',
        path: '/',
        icon: <HomeIcon fontSize="small" />,
      },
    ];

    let currentPath = '';
    
    pathSegments.forEach((segment, index) => {
      currentPath += `/${segment}`;
      
      // Generate human-readable labels
      const label = generateLabelFromSegment(segment, pathSegments, index);
      
      breadcrumbs.push({
        label,
        path: currentPath,
      });
    });

    return breadcrumbs;
  };

  const generateLabelFromSegment = (segment: string, allSegments: string[], index: number): string => {
    // Map common route segments to readable labels
    const labelMap: Record<string, string> = {
      'library': 'Your Library',
      'playlists': 'Playlists',
      'liked': 'Liked Songs',
      'history': 'Recently Played',
      'discover': 'Discover',
      'search': 'Search',
      'settings': 'Settings',
      'queue': 'Queue',
      'player': 'Now Playing',
    };

    // Check if it's a known route
    if (labelMap[segment]) {
      return labelMap[segment];
    }

    // Check if it's an ID (usually comes after a known segment)
    if (index > 0) {
      const previousSegment = allSegments[index - 1];
      if (previousSegment === 'playlists') {
        return 'Playlist Details'; // Would fetch actual playlist name in real app
      }
      if (previousSegment === 'artists') {
        return 'Artist Profile'; // Would fetch actual artist name in real app
      }
      if (previousSegment === 'albums') {
        return 'Album Details'; // Would fetch actual album name in real app
      }
    }

    // Default: capitalize and remove dashes/underscores
    return segment
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase());
  };

  const breadcrumbs = generateBreadcrumbs();
  const showBackButton = breadcrumbs.length > 1;

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        minHeight: 40,
      }}
    >
      {/* Back Button for Deep Navigation */}
      {showBackButton && (
        <IconButton
          onClick={handleBack}
          aria-label="Go back"
          size="small"
          sx={{
            '&:hover': {
              backgroundColor: 'action.hover',
            },
          }}
        >
          <ArrowBackIcon />
        </IconButton>
      )}

      {/* Breadcrumb Trail */}
      <MUIBreadcrumbs
        separator={<NavigateNextIcon fontSize="small" />}
        aria-label="navigation breadcrumbs"
        sx={{ flexGrow: 1 }}
      >
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          const isHome = index === 0;

          if (isLast) {
            // Current page - not clickable
            return (
              <Box
                key={crumb.path}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  color: 'text.primary',
                  fontWeight: 500,
                }}
                aria-current="page"
              >
                {crumb.icon}
                <Typography variant="body2" color="inherit">
                  {crumb.label}
                </Typography>
              </Box>
            );
          }

          return (
            <Link
              key={crumb.path}
              component={RouterLink}
              to={crumb.path}
              underline="hover"
              color="inherit"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                '&:hover': {
                  color: 'primary.main',
                },
              }}
              aria-label={`Navigate to ${crumb.label}`}
            >
              {crumb.icon}
              <Typography variant="body2" color="inherit">
                {isHome ? '' : crumb.label} {/* Hide "Home" text on small screens */}
              </Typography>
            </Link>
          );
        })}
      </MUIBreadcrumbs>
    </Box>
  );
};

// Breadcrumb context provider for custom breadcrumbs
interface BreadcrumbContextValue {
  setBreadcrumbs: (breadcrumbs: BreadcrumbItem[]) => void;
  addBreadcrumb: (breadcrumb: BreadcrumbItem) => void;
  clearBreadcrumbs: () => void;
}

const BreadcrumbContext = React.createContext<BreadcrumbContextValue | undefined>(undefined);

interface BreadcrumbProviderProps {
  children: React.ReactNode;
}

export const BreadcrumbProvider: React.FC<BreadcrumbProviderProps> = ({ children }) => {
  const [customBreadcrumbs, setCustomBreadcrumbs] = useState<BreadcrumbItem[]>([]);

  const setBreadcrumbs = (breadcrumbs: BreadcrumbItem[]) => {
    setCustomBreadcrumbs(breadcrumbs);
  };

  const addBreadcrumb = (breadcrumb: BreadcrumbItem) => {
    setCustomBreadcrumbs((prev: BreadcrumbItem[]) => [...prev, breadcrumb]);
  };

  const clearBreadcrumbs = () => {
    setCustomBreadcrumbs([]);
  };

  return (
    <BreadcrumbContext.Provider value={{ setBreadcrumbs, addBreadcrumb, clearBreadcrumbs }}>
      {children}
    </BreadcrumbContext.Provider>
  );
};

// Hook to control breadcrumbs from components
export const useBreadcrumbs = () => {
  const context = React.useContext(BreadcrumbContext);
  if (!context) {
    throw new Error('useBreadcrumbs must be used within a BreadcrumbProvider');
  }
  return context;
};