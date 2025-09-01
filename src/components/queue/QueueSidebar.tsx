// Queue Sidebar Panel - FRD Section 2.3.2
import React from 'react';
import {
  Drawer,
  Box,
  IconButton,
  Typography,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Close as CloseIcon,
} from '@mui/icons-material';
import { ConnectedQueueManager } from './ConnectedQueueManager';

interface QueueSidebarProps {
  open: boolean;
  onClose: () => void;
  anchor?: 'left' | 'right';
}

export const QueueSidebar: React.FC<QueueSidebarProps> = ({
  open,
  onClose,
  anchor = 'right',
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <Drawer
      anchor={anchor}
      open={open}
      onClose={onClose}
      variant={isMobile ? 'temporary' : 'persistent'}
      sx={{
        '& .MuiDrawer-paper': {
          width: { xs: '100vw', sm: 400 },
          height: '100vh',
          paddingBottom: 10, // Account for player bar
        },
      }}
      ModalProps={{
        keepMounted: true, // Better mobile performance
      }}
    >
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box sx={{ 
          p: 2, 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          borderBottom: 1,
          borderColor: 'divider',
        }}>
          <Typography variant="h6">Queue</Typography>
          <IconButton onClick={onClose} aria-label="Close queue">
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Queue Manager */}
        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          <ConnectedQueueManager onClose={onClose} />
        </Box>
      </Box>
    </Drawer>
  );
};