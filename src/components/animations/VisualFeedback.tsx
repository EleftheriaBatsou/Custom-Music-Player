// Visual Feedback Components - FRD REQ-VISUAL-005
import React, { useState, useEffect, memo, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Box,
  Alert,
  CircularProgress,
  LinearProgress,
  Skeleton,
  Chip,
  Typography,
  IconButton,
  Button,
} from '@mui/material';
import {
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Close as CloseIcon,
  CloudUpload as UploadIcon,
  CloudDownload as DownloadIcon,
  Favorite as LikeIcon,
  PlaylistAdd as PlaylistAddIcon,
  QueueMusic as QueueIcon,
} from '@mui/icons-material';
import { fadeVariants, scaleVariants, notificationVariants, TRANSITIONS } from './AnimationUtils';

// Toast notification system (REQ-VISUAL-002)
interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContainerProps {
  notifications: ToastNotification[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = memo(({
  notifications,
  onDismiss,
}) => {
  const getIcon = useCallback((type: ToastNotification['type']) => {
    switch (type) {
      case 'success': return <SuccessIcon />;
      case 'error': return <ErrorIcon />;
      case 'warning': return <WarningIcon />;
      case 'info': return <InfoIcon />;
    }
  }, []);

  const getColor = useCallback((type: ToastNotification['type']) => {
    switch (type) {
      case 'success': return 'success';
      case 'error': return 'error';
      case 'warning': return 'warning';
      case 'info': return 'info';
    }
  }, []);

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 16,
        right: 16,
        zIndex: 1500,
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        maxWidth: 400,
      }}
    >
      <AnimatePresence>
        {notifications.map((notification) => (
          <motion.div
            key={notification.id}
            variants={notificationVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            layout
          >
            <Alert
              severity={getColor(notification.type)}
              icon={getIcon(notification.type)}
              action={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {notification.action && (
                    <Button
                      size="small"
                      onClick={notification.action.onClick}
                    >
                      {notification.action.label}
                    </Button>
                  )}
                  <IconButton
                    size="small"
                    onClick={() => onDismiss(notification.id)}
                    aria-label="Close notification"
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>
              }
              sx={{ width: '100%' }}
            >
              <Typography variant="subtitle2">{notification.title}</Typography>
              {notification.message && (
                <Typography variant="body2">{notification.message}</Typography>
              )}
            </Alert>
          </motion.div>
        ))}
      </AnimatePresence>
    </Box>
  );
});

ToastContainer.displayName = 'ToastContainer';

// Action feedback indicators (REQ-VISUAL-005)
interface ActionFeedbackProps {
  action: 'like' | 'unlike' | 'addToQueue' | 'addToPlaylist' | 'download' | 'upload';
  isVisible: boolean;
  position?: { x: number; y: number };
}

export const ActionFeedback: React.FC<ActionFeedbackProps> = memo(({
  action,
  isVisible,
  position = { x: 0, y: 0 },
}) => {
  const icon = useMemo(() => {
    switch (action) {
      case 'like': return <LikeIcon sx={{ color: 'error.main' }} />;
      case 'unlike': return <LikeIcon sx={{ color: 'text.secondary' }} />;
      case 'addToQueue': return <QueueIcon sx={{ color: 'primary.main' }} />;
      case 'addToPlaylist': return <PlaylistAddIcon sx={{ color: 'success.main' }} />;
      case 'download': return <DownloadIcon sx={{ color: 'info.main' }} />;
      case 'upload': return <UploadIcon sx={{ color: 'warning.main' }} />;
    }
  }, [action]);

  const text = useMemo(() => {
    switch (action) {
      case 'like': return 'Liked';
      case 'unlike': return 'Removed from liked';
      case 'addToQueue': return 'Added to queue';
      case 'addToPlaylist': return 'Added to playlist';
      case 'download': return 'Downloaded';
      case 'upload': return 'Uploaded';
    }
  }, [action]);

  return (
    <AnimatePresence>
      {isVisible && (
        <Box
          component={motion.div}
          initial={{ opacity: 0, scale: 0.5, y: 0 }}
          animate={{ opacity: 1, scale: 1, y: -20 }}
          exit={{ opacity: 0, scale: 0.5, y: -40 }}
          transition={TRANSITIONS.bounce}
          sx={{
            position: 'fixed',
            left: position.x,
            top: position.y,
            zIndex: 1600,
            pointerEvents: 'none',
          }}
        >
          <Chip
            icon={icon}
            label={text}
            color="primary"
            variant="filled"
            sx={{
              backgroundColor: 'background.paper',
              color: 'text.primary',
              boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
            }}
          />
        </Box>
      )}
    </AnimatePresence>
  );
});

ActionFeedback.displayName = 'ActionFeedback';

// Loading states with skeleton animations (REQ-VISUAL-002)
interface LoadingStateProps {
  type: 'track' | 'playlist' | 'album' | 'artist';
  count?: number;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  type,
  count = 8,
}) => {
  const renderSkeleton = () => {
    switch (type) {
      case 'track':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 1 }}>
            <Skeleton variant="rectangular" width={48} height={48} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="60%" />
              <Skeleton variant="text" width="40%" />
            </Box>
            <Skeleton variant="circular" width={24} height={24} />
          </Box>
        );

      case 'playlist':
        return (
          <Box sx={{ width: 200 }}>
            <Skeleton variant="rectangular" width="100%" height={200} />
            <Box sx={{ p: 1 }}>
              <Skeleton variant="text" width="80%" />
              <Skeleton variant="text" width="60%" />
            </Box>
          </Box>
        );

      case 'album':
        return (
          <Box sx={{ width: 180 }}>
            <Skeleton variant="rectangular" width="100%" height={180} />
            <Box sx={{ p: 1 }}>
              <Skeleton variant="text" width="90%" />
              <Skeleton variant="text" width="70%" />
              <Skeleton variant="text" width="50%" />
            </Box>
          </Box>
        );

      case 'artist':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
            <Skeleton variant="circular" width={120} height={120} />
            <Skeleton variant="text" width={100} />
            <Skeleton variant="text" width={80} />
          </Box>
        );
    }
  };

  return (
    <Box
      component={motion.div}
      variants={fadeVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          variants={scaleVariants}
          custom={index}
          transition={{ delay: index * 0.1 }}
        >
          {renderSkeleton()}
        </motion.div>
      ))}
    </Box>
  );
};

// Progress indicator with animation
interface ProgressIndicatorProps {
  progress: number;
  label?: string;
  showPercentage?: boolean;
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
  variant?: 'linear' | 'circular';
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  progress,
  label,
  showPercentage = true,
  color = 'primary',
  variant = 'linear',
}) => {
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progress);
    }, 100);

    return () => clearTimeout(timer);
  }, [progress]);

  if (variant === 'circular') {
    return (
      <Box sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ position: 'relative' }}>
          <CircularProgress
            variant="determinate"
            value={animatedProgress}
            color={color}
            size={40}
          />
          {showPercentage && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                bottom: 0,
                right: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Typography variant="caption" component="div" color="text.secondary">
                {Math.round(animatedProgress)}%
              </Typography>
            </Box>
          )}
        </Box>
        {label && (
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
        )}
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%' }}>
      {label && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
          {showPercentage && (
            <Typography variant="body2" color="text.secondary">
              {Math.round(animatedProgress)}%
            </Typography>
          )}
        </Box>
      )}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: animatedProgress / 100 }}
        transition={TRANSITIONS.default}
        style={{ transformOrigin: 'left' }}
      >
        <LinearProgress
          variant="determinate"
          value={100}
          color={color}
          sx={{ borderRadius: 2, height: 6 }}
        />
      </motion.div>
    </Box>
  );
};

// Custom hook for managing toast notifications
export const useToast = () => {
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);

  const addNotification = (notification: Omit<ToastNotification, 'id'>) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newNotification = { ...notification, id };
    
    setNotifications(prev => [...prev, newNotification]);

    // Auto-dismiss after duration
    const duration = notification.duration || 5000;
    setTimeout(() => {
      dismissNotification(id);
    }, duration);

    return id;
  };

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const showSuccess = (title: string, message?: string) => {
    return addNotification({ type: 'success', title, message });
  };

  const showError = (title: string, message?: string) => {
    return addNotification({ type: 'error', title, message });
  };

  const showWarning = (title: string, message?: string) => {
    return addNotification({ type: 'warning', title, message });
  };

  const showInfo = (title: string, message?: string) => {
    return addNotification({ type: 'info', title, message });
  };

  return {
    notifications,
    addNotification,
    dismissNotification,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };
};