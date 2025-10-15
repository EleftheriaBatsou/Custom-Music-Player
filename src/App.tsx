// Main Application Component - FRD Integration Layer
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppThemeProvider } from './components/ui/ThemeProvider';
import { AppLayout } from './components/layout';
import { ConnectedLibraryView } from './components/library';
import { ConnectedNowPlayingView } from './components/player';
import { QueueSidebar } from './components/queue';
import { ToastContainer, useToast } from './components/animations';
import { PremiumShowcase } from './components/ui/PremiumShowcase';
import { LastFmDemo } from './components/lastfm/LastFmDemo';
import { LastFmDashboard } from './components/lastfm/LastFmDashboard';
import { LastFmCallback } from './components/lastfm/LastFmCallback';
import { store } from './store';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { MixtapeList } from './components/mixtapes/MixtapeList';
import { MixtapeDetail } from './components/mixtapes/MixtapeDetail';
import { MixtapeCollaborative } from './components/mixtapes/MixtapeCollaborative';

// Create query client for API caching
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
});

// Main App component with routing and providers
const AppContent: React.FC = () => {
  const [queueSidebarOpen, setQueueSidebarOpen] = useState(false);
  const [nowPlayingOpen, setNowPlayingOpen] = useState(false);
  const { notifications, dismissNotification } = useToast();

  return (
    <ErrorBoundary>
      <Router>
        <AppLayout
          onQueueToggle={() => setQueueSidebarOpen(!queueSidebarOpen)}
          onNowPlayingToggle={() => setNowPlayingOpen(!nowPlayingOpen)}
        >
          <Routes>
            {/* Default route - redirect to Last.fm dashboard */}
            <Route path="/" element={<Navigate to="/lastfm-dashboard" replace />} />
            
            {/* Last.fm Routes */}
            <Route path="/lastfm" element={<LastFmDemo />} />
            <Route path="/lastfm-dashboard" element={<LastFmDashboard />} />
            <Route path="/lastfm/callback" element={<LastFmCallback />} />
            
            {/* Smart Mixtapes */}
            <Route path="/mixtapes" element={<MixtapeList />} />
            <Route path="/mixtapes/collaborative" element={<MixtapeCollaborative />} />
            <Route path="/mixtapes/:id" element={<MixtapeDetail />} />
            
            {/* Premium Theme Showcase */}
            <Route path="/premium" element={<PremiumShowcase />} />
            
            {/* Library routes */}
            <Route path="/library" element={<ConnectedLibraryView />} />
            <Route path="/library/liked" element={<ConnectedLibraryView />} />
            <Route path="/library/playlists" element={<ConnectedLibraryView />} />
            <Route path="/library/recent" element={<ConnectedLibraryView />} />
            
            {/* Playlist detail routes */}
            <Route path="/playlist/:id" element={<div>Playlist Detail View (Coming Soon)</div>} />
            
            {/* Album detail routes */}
            <Route path="/album/:id" element={<div>Album Detail View (Coming Soon)</div>} />
            
            {/* Artist detail routes */}
            <Route path="/artist/:id" element={<div>Artist Detail View (Coming Soon)</div>} />
            
            {/* Search routes */}
            <Route path="/search" element={<div>Search Results (Coming Soon)</div>} />
            <Route path="/search/:query" element={<div>Search Results (Coming Soon)</div>} />
            
            {/* Browse routes */}
            <Route path="/browse" element={<div>Browse Music (Coming Soon)</div>} />
            <Route path="/browse/genres" element={<div>Browse Genres (Coming Soon)</div>} />
            <Route path="/browse/new-releases" element={<div>New Releases (Coming Soon)</div>} />
            <Route path="/browse/charts" element={<div>Charts (Coming Soon)</div>} />
            
            {/* Settings routes */}
            <Route path="/settings" element={<div>Settings (Coming Soon)</div>} />
            <Route path="/settings/audio" element={<div>Audio Settings (Coming Soon)</div>} />
            <Route path="/settings/appearance" element={<div>Appearance Settings (Coming Soon)</div>} />
            <Route path="/settings/privacy" element={<div>Privacy Settings (Coming Soon)</div>} />
            
            {/* Catch-all route */}
            <Route path="*" element={<Navigate to="/library" replace />} />
          </Routes>
        </AppLayout>

        {/* Queue Sidebar */}
        <QueueSidebar
          open={queueSidebarOpen}
          onClose={() => setQueueSidebarOpen(false)}
        />

        {/* Now Playing Fullscreen View */}
        {nowPlayingOpen && (
          <ConnectedNowPlayingView
            onClose={() => setNowPlayingOpen(false)}
          />
        )}

        {/* Toast Notifications */}
        <ToastContainer
          notifications={notifications}
          onDismiss={dismissNotification}
        />
      </Router>
    </ErrorBoundary>
  );
};

// Root App component with all providers
export const App: React.FC = () => {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AppThemeProvider>
          <AppContent />
        </AppThemeProvider>
      </QueryClientProvider>
    </Provider>
  );
};

export default App;
