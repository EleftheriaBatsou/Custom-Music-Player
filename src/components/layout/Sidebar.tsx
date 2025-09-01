// Primary Sidebar Navigation - FRD REQ-NAV-001
import React from 'react';
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  Collapse,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Home as HomeIcon,
  Search as SearchIcon,
  LibraryMusic as LibraryIcon,
  QueueMusic as PlaylistIcon,
  Favorite as FavoritesIcon,
  History as HistoryIcon,
  TrendingUp as TrendingIcon,
  Settings as SettingsIcon,
  ExpandLess,
  ExpandMore,
  Add as AddIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';

interface SidebarProps {
  collapsed?: boolean;
  onNavigate?: () => void;
}

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  children?: NavigationItem[];
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed = false, onNavigate }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [expandedSections, setExpandedSections] = React.useState<Set<string>>(new Set(['library']));

  const handleNavigation = (path: string) => {
    navigate(path);
    onNavigate?.();
  };

  const handleSectionToggle = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  // Primary navigation items (FRD REQ-NAV-001)
  const primaryNavigation: NavigationItem[] = [
    {
      id: 'home',
      label: 'Home',
      icon: <HomeIcon />,
      path: '/',
    },
    {
      id: 'search',
      label: 'Search',
      icon: <SearchIcon />,
      path: '/search',
    },
  ];

  // Library navigation items
  const libraryNavigation: NavigationItem[] = [
    {
      id: 'library',
      label: 'Your Library',
      icon: <LibraryIcon />,
      path: '/library',
      children: [
        {
          id: 'liked',
          label: 'Liked Songs',
          icon: <FavoritesIcon />,
          path: '/library/liked',
        },
        {
          id: 'playlists',
          label: 'Playlists',
          icon: <PlaylistIcon />,
          path: '/library/playlists',
        },
        {
          id: 'history',
          label: 'Recently Played',
          icon: <HistoryIcon />,
          path: '/library/history',
        },
      ],
    },
  ];

  // Discovery navigation items
  const discoveryNavigation: NavigationItem[] = [
    {
      id: 'discover',
      label: 'Discover',
      icon: <TrendingIcon />,
      path: '/discover',
    },
  ];

  const renderNavigationItem = (item: NavigationItem, isChild = false) => {
    const isSelected = location.pathname === item.path;
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedSections.has(item.id);

    if (collapsed && !isChild) {
      return (
        <Tooltip key={item.id} title={item.label} placement="right">
          <ListItem disablePadding>
            <ListItemButton
              selected={isSelected}
              onClick={() => handleNavigation(item.path)}
              sx={{
                minHeight: 48,
                justifyContent: 'center',
                px: 2.5,
              }}
              aria-label={item.label}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  justifyContent: 'center',
                }}
              >
                {item.icon}
              </ListItemIcon>
            </ListItemButton>
          </ListItem>
        </Tooltip>
      );
    }

    return (
      <React.Fragment key={item.id}>
        <ListItem disablePadding>
          <ListItemButton
            selected={isSelected && !hasChildren}
            onClick={() => {
              if (hasChildren) {
                handleSectionToggle(item.id);
              } else {
                handleNavigation(item.path);
              }
            }}
            sx={{
              pl: isChild ? 4 : 2,
              '&.Mui-selected': {
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
                '&:hover': {
                  backgroundColor: 'primary.dark',
                },
                '& .MuiListItemIcon-root': {
                  color: 'inherit',
                },
              },
            }}
            aria-expanded={hasChildren ? isExpanded : undefined}
            aria-controls={hasChildren ? `${item.id}-submenu` : undefined}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
            {item.badge && (
              <Box
                sx={{
                  backgroundColor: 'primary.main',
                  color: 'primary.contrastText',
                  borderRadius: '10px',
                  px: 1,
                  py: 0.25,
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  minWidth: '20px',
                  textAlign: 'center',
                }}
              >
                {item.badge}
              </Box>
            )}
            {hasChildren && (
              <IconButton
                edge="end"
                aria-label={`${isExpanded ? 'collapse' : 'expand'} ${item.label}`}
                size="small"
              >
                {isExpanded ? <ExpandLess /> : <ExpandMore />}
              </IconButton>
            )}
          </ListItemButton>
        </ListItem>

        {/* Render children */}
        {hasChildren && (
          <Collapse
            in={isExpanded}
            timeout="auto"
            unmountOnExit
            id={`${item.id}-submenu`}
          >
            <List component="div" disablePadding>
              {item.children!.map(child => renderNavigationItem(child, true))}
            </List>
          </Collapse>
        )}
      </React.Fragment>
    );
  };

  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        borderRight: 1,
        borderColor: 'divider',
      }}
    >
      {/* Logo/Brand */}
      <Box
        sx={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          px: collapsed ? 1 : 2,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        {collapsed ? (
          <Box
            sx={{
              width: 40,
              height: 40,
              backgroundColor: 'primary.main',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'primary.contrastText',
              fontWeight: 'bold',
              fontSize: '1.25rem',
            }}
          >
            YT
          </Box>
        ) : (
          <Typography variant="h6" fontWeight="bold" color="primary">
            YT Music Client
          </Typography>
        )}
      </Box>

      {/* Navigation Lists */}
      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        {/* Primary Navigation */}
        <List>
          {primaryNavigation.map(item => renderNavigationItem(item))}
        </List>

        <Divider />

        {/* Library Navigation */}
        <List>
          {libraryNavigation.map(item => renderNavigationItem(item))}
        </List>

        {!collapsed && (
          <>
            {/* Create Playlist Button */}
            <Box sx={{ px: 2, py: 1 }}>
              <ListItemButton
                onClick={() => handleNavigation('/library/playlists/create')}
                sx={{
                  borderRadius: 1,
                  border: 1,
                  borderColor: 'divider',
                  '&:hover': {
                    borderColor: 'primary.main',
                  },
                }}
              >
                <ListItemIcon>
                  <AddIcon />
                </ListItemIcon>
                <ListItemText primary="Create Playlist" />
              </ListItemButton>
            </Box>
          </>
        )}

        <Divider />

        {/* Discovery Navigation */}
        <List>
          {discoveryNavigation.map(item => renderNavigationItem(item))}
        </List>
      </Box>

      {/* Settings at Bottom */}
      <Box sx={{ borderTop: 1, borderColor: 'divider' }}>
        <List>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => handleNavigation('/settings')}
              selected={location.pathname === '/settings'}
            >
              <ListItemIcon>
                <SettingsIcon />
              </ListItemIcon>
              {!collapsed && <ListItemText primary="Settings" />}
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
    </Box>
  );
};