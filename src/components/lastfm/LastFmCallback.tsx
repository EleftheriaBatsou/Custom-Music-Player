import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Box, Typography, CircularProgress, Alert } from '@mui/material';
import lastfmService from '../../services/lastfm';

export const LastFmCallback: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const handleAuth = async () => {
      const urlParams = new URLSearchParams(location.search);
      const token = urlParams.get('token');

      if (!token) {
        setStatus('error');
        setError('No authentication token received from Last.fm');
        return;
      }

      try {
        await lastfmService.authenticate(token);
        setStatus('success');
        
        // Notify parent window if opened as popup
        if (window.opener) {
          window.opener.postMessage({ type: 'LASTFM_AUTH_SUCCESS' }, window.location.origin);
          window.close();
        } else {
          // Redirect if opened as main window
          setTimeout(() => navigate('/lastfm-dashboard'), 2000);
        }
      } catch (err) {
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Authentication failed');
      }
    };

    handleAuth();
  }, [location.search, navigate]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        p: 3,
      }}
    >
      {status === 'loading' && (
        <>
          <CircularProgress sx={{ mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Connecting to Last.fm...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please wait while we authenticate your account
          </Typography>
        </>
      )}

      {status === 'success' && (
        <>
          <Alert severity="success" sx={{ mb: 2 }}>
            Successfully connected to Last.fm!
          </Alert>
          <Typography variant="body2" color="text.secondary">
            {window.opener ? 'You can close this window' : 'Redirecting to dashboard...'}
          </Typography>
        </>
      )}

      {status === 'error' && (
        <>
          <Alert severity="error" sx={{ mb: 2 }}>
            Authentication failed: {error}
          </Alert>
          <Typography variant="body2" color="text.secondary">
            Please try again or contact support
          </Typography>
        </>
      )}
    </Box>
  );
};

export default LastFmCallback;