// Main Application Layout - FRD Section 2.2.2
import React, { useState } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  IconButton,
  useTheme,
} from '@mui/material';
import { Menu as MenuIcon, Search as SearchIcon } from '@mui/icons-material';
import { Sidebar } from './Sidebar';
import { SearchBar } from './SearchBar';
import { ConnectedPlayerBar } from '../player/ConnectedPlayerBar';
import { Breadcrumbs } from './Breadcrumbs';
import { SkipLink, useBreakpoint } from '../ui';
import { zIndexTokens } from '../../styles/theme';
import { PageTransition, SlideUpPanel } from '../animations';

interface AppLayoutProps {
  children: React.ReactNode;
  onQueueToggle?: () => void;
  onNowPlayingToggle?: () => void;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children, onQueueToggle, onNowPlayingToggle }) => {
  const theme = useTheme();
  const { isMobile } = useBreakpoint();
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [searchOpen, setSearchOpen] = useState(false);

  const sidebarWidth = 280;
  const playerBarHeight = 90;
  const appBarHeight = 64;

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSearchToggle = () => {
    setSearchOpen(!searchOpen);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Skip Navigation Links (FRD REQ-UI-004: Accessibility) */}
      <SkipLink href="#main-content">Skip to main content</SkipLink>
      <SkipLink href="#player-controls">Skip to player controls</SkipLink>

      {/* App Bar */}
      <AppBar
        position="fixed"
        sx={{
          zIndex: zIndexTokens.appBar,
          width: { sm: `calc(100% - ${sidebarOpen ? sidebarWidth : 0}px)` },
          ml: { sm: sidebarOpen ? `${sidebarWidth}px` : 0 },
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        <Toolbar sx={{ minHeight: `${appBarHeight}px !important` }}>
          {/* Menu Button (Mobile) */}
          {isMobile && (
            <IconButton
              color="inherit"
              aria-label="open navigation menu"
              edge="start"
              onClick={handleSidebarToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
          )}

          {/* Search Button/Bar */}
          <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'center' }}>
            {isMobile ? (
              <IconButton
                color="inherit"
                aria-label="open search"
                onClick={handleSearchToggle}
              >
                <SearchIcon />
              </IconButton>
            ) : (
              <SearchBar />
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar Navigation (FRD REQ-NAV-001) */}
      <Box
        component="nav"
        sx={{ width: { sm: sidebarWidth }, flexShrink: { sm: 0 } }}
        aria-label="primary navigation"
      >
        {isMobile ? (
          <Drawer
            variant="temporary"
            open={sidebarOpen}
            onClose={handleSidebarToggle}
            ModalProps={{
              keepMounted: true, // Better open performance on mobile
            }}
            sx={{
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: sidebarWidth,
                borderRight: 'none',
                backgroundImage: 'none',
              },
            }}
          >
            <Sidebar onNavigate={() => setSidebarOpen(false)} />
          </Drawer>
        ) : (
          <Drawer
            variant="permanent"
            open={sidebarOpen}
            sx={{
              '& .MuiDrawer-paper': {
                boxSizing: 'border-box',
                width: sidebarOpen ? sidebarWidth : 72,
                borderRight: 'none',
                backgroundImage: 'none',
                transition: theme.transitions.create('width', {
                  easing: theme.transitions.easing.sharp,
                  duration: theme.transitions.duration.enteringScreen,
                }),
                overflowX: 'hidden',
              },
            }}
          >
            <Sidebar collapsed={!sidebarOpen} />
          </Drawer>
        )}
      </Box>

      {/* Main Content Area */}
      <Box
        component="main"
        id="main-content"
        role="main"
        sx={{
          flexGrow: 1,
          width: { sm: `calc(100% - ${sidebarOpen ? sidebarWidth : 72}px)` },
          minHeight: '100vh',
          paddingTop: `${appBarHeight}px`,
          paddingBottom: `${playerBarHeight}px`,
          transition: theme.transitions.create(['width', 'margin'], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        {/* Breadcrumb Navigation (FRD REQ-NAV-004) */}
        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Breadcrumbs />
        </Box>

        {/* Page Content with Transitions */}
        <PageTransition>
          <Box sx={{ p: 2 }}>
            {children}
          </Box>
        </PageTransition>
      </Box>

      {/* Persistent Player Bar (FRD REQ-NAV-002) */}
      <ConnectedPlayerBar 
        onQueueToggle={onQueueToggle}
        onFullscreenToggle={onNowPlayingToggle}
      />

      {/* Mobile Search Overlay */}
      {isMobile && (
        <SlideUpPanel
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          height="100vh"
          sx={{ zIndex: zIndexTokens.modal }}
        >
          <Box sx={{ p: 2 }}>
            <SearchBar 
              autoFocus
              onClose={() => setSearchOpen(false)}
              fullWidth
            />
          </Box>
        </SlideUpPanel>
      )}
    </Box>
  );
};