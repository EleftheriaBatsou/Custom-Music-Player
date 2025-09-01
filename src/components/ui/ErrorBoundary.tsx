// Error Boundary Component - FRD Section 4.5
import React, { Component, ErrorInfo, ReactNode } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Stack,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Error as ErrorIcon,
  Refresh as RefreshIcon,
  ExpandMore as ExpandIcon,
  BugReport as BugIcon,
} from '@mui/icons-material';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  private handleReload = () => {
    window.location.reload();
  };

  private handleReportBug = () => {
    const errorDetails = {
      error: this.state.error?.message,
      stack: this.state.error?.stack,
      componentStack: this.state.errorInfo?.componentStack,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
    };

    // In a real app, this would send the error to a logging service
    console.log('Bug report data:', errorDetails);
    
    // For now, copy to clipboard
    navigator.clipboard.writeText(JSON.stringify(errorDetails, null, 2))
      .then(() => alert('Error details copied to clipboard'))
      .catch(() => alert('Could not copy error details'));
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <Box
          sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'background.default',
            p: 3,
          }}
        >
          <Paper
            sx={{
              maxWidth: 600,
              width: '100%',
              p: 4,
              textAlign: 'center',
            }}
          >
            <Stack spacing={3} alignItems="center">
              <ErrorIcon sx={{ fontSize: 80, color: 'error.main' }} />
              
              <Box>
                <Typography variant="h4" gutterBottom>
                  Something went wrong
                </Typography>
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  The music player encountered an unexpected error. Don't worry, your music and data are safe.
                </Typography>
              </Box>

              {/* Error Details */}
              {this.state.error && (
                <Box sx={{ width: '100%' }}>
                  <Accordion>
                    <AccordionSummary expandIcon={<ExpandIcon />}>
                      <Typography variant="subtitle2">Error Details</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Stack spacing={2}>
                        <Alert severity="error">
                          <Typography variant="body2" component="pre" sx={{ fontSize: '0.75rem' }}>
                            {this.state.error.message}
                          </Typography>
                        </Alert>
                        
                        {this.state.error.stack && (
                          <Box
                            sx={{
                              backgroundColor: 'grey.100',
                              p: 2,
                              borderRadius: 1,
                              maxHeight: 200,
                              overflow: 'auto',
                            }}
                          >
                            <Typography variant="caption" component="pre" sx={{ fontSize: '0.7rem' }}>
                              {this.state.error.stack}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                    </AccordionDetails>
                  </Accordion>
                </Box>
              )}

              {/* Action Buttons */}
              <Stack direction="row" spacing={2}>
                <Button
                  variant="contained"
                  startIcon={<RefreshIcon />}
                  onClick={this.handleReset}
                  size="large"
                >
                  Try Again
                </Button>
                
                <Button
                  variant="outlined"
                  onClick={this.handleReload}
                  size="large"
                >
                  Reload App
                </Button>
                
                <Button
                  variant="text"
                  startIcon={<BugIcon />}
                  onClick={this.handleReportBug}
                  size="large"
                >
                  Report Bug
                </Button>
              </Stack>

              {/* Help Text */}
              <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 400 }}>
                If this problem persists, try refreshing the page or clearing your browser cache. 
                You can also report this issue to help us improve the app.
              </Typography>
            </Stack>
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}