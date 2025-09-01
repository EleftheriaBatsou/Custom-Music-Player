import React, { useState, useRef } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  AvatarGroup,
  IconButton,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Menu,
  MenuItem,
  useTheme,
  alpha,
  Stack,
  Divider,
  Badge,
  Tooltip,
} from '@mui/material';
import {
  GroupAdd as GroupAddIcon,
  PersonAdd as PersonAddIcon,
  Share as ShareIcon,
  MoreVert as MoreIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Lock as PrivateIcon,
  Public as PublicIcon,
  Notifications as NotificationsIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  QueueMusic as PlaylistIcon,
  Add as AddIcon,
  MusicNote as MusicIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import type { Track, Playlist, User } from '../../types';

interface CollaborativePlaylistProps {
  playlist: Playlist & {
    collaborators: User[];
    permissions: PlaylistPermissions;
    activity: PlaylistActivity[];
    invites: PlaylistInvite[];
  };
  currentUser: User;
  onAddCollaborator?: (email: string) => void;
  onRemoveCollaborator?: (userId: string) => void;
  onUpdatePermissions?: (userId: string, permissions: UserPermissions) => void;
  onAcceptInvite?: (inviteId: string) => void;
  onDeclineInvite?: (inviteId: string) => void;
  onAddTrack?: (track: Track) => void;
  onRemoveTrack?: (trackId: string) => void;
  onUpdatePlaylist?: (updates: Partial<Playlist>) => void;
}

interface PlaylistPermissions {
  canEdit: boolean;
  canInvite: boolean;
  canDelete: boolean;
  isOwner: boolean;
}

interface UserPermissions {
  canAddTracks: boolean;
  canRemoveTracks: boolean;
  canInviteOthers: boolean;
  role: 'owner' | 'editor' | 'viewer';
}

interface PlaylistActivity {
  id: string;
  type: 'track_added' | 'track_removed' | 'user_joined' | 'user_left' | 'playlist_updated';
  userId: string;
  userName: string;
  userAvatar?: string;
  description: string;
  timestamp: Date;
  trackInfo?: {
    title: string;
    artist: string;
  };
}

interface PlaylistInvite {
  id: string;
  email: string;
  invitedBy: string;
  permissions: UserPermissions;
  status: 'pending' | 'accepted' | 'declined';
  timestamp: Date;
}

const CollaboratorCard: React.FC<{
  user: User;
  permissions: UserPermissions;
  isCurrentUser: boolean;
  canEdit: boolean;
  onUpdatePermissions: (permissions: UserPermissions) => void;
  onRemove: () => void;
}> = ({ user, permissions, isCurrentUser, canEdit, onUpdatePermissions, onRemove }) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const roleColors = {
    owner: theme.palette.warning.main,
    editor: theme.palette.success.main,
    viewer: theme.palette.info.main,
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
    >
      <Card
        sx={{
          background: `linear-gradient(135deg, 
            ${alpha(theme.palette.background.paper, 0.8)}, 
            ${alpha(theme.palette.background.paper, 0.95)}
          )`,
          backdropFilter: 'blur(10px)',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          borderRadius: 3,
          transition: 'all 0.3s ease',
          '&:hover': {
            boxShadow: `0 8px 24px ${alpha(theme.palette.common.black, 0.1)}`,
          },
        }}
      >
        <CardContent sx={{ p: 2 }}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Badge
              overlap="circular"
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              badgeContent={
                <Box
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    bgcolor: roleColors[permissions.role],
                    border: `2px solid ${theme.palette.background.paper}`,
                  }}
                />
              }
            >
              <Avatar
                src={user.avatar}
                sx={{ width: 48, height: 48 }}
              >
                {user.name.charAt(0).toUpperCase()}
              </Avatar>
            </Badge>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 'medium' }}>
                {user.name}
                {isCurrentUser && (
                  <Chip
                    label="You"
                    size="small"
                    sx={{ ml: 1, height: 20, fontSize: '0.7rem' }}
                  />
                )}
              </Typography>
              <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                {user.email}
              </Typography>
              <Chip
                label={permissions.role.charAt(0).toUpperCase() + permissions.role.slice(1)}
                size="small"
                sx={{
                  mt: 0.5,
                  bgcolor: alpha(roleColors[permissions.role], 0.1),
                  color: roleColors[permissions.role],
                  fontWeight: 'medium',
                  fontSize: '0.75rem',
                }}
              />
            </Box>

            {canEdit && !isCurrentUser && (
              <IconButton onClick={handleMenuOpen} size="small">
                <MoreIcon />
              </IconButton>
            )}
          </Stack>
        </CardContent>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem
            onClick={() => {
              onUpdatePermissions({ ...permissions, role: 'editor' });
              handleMenuClose();
            }}
          >
            Make Editor
          </MenuItem>
          <MenuItem
            onClick={() => {
              onUpdatePermissions({ ...permissions, role: 'viewer' });
              handleMenuClose();
            }}
          >
            Make Viewer
          </MenuItem>
          <Divider />
          <MenuItem
            onClick={() => {
              onRemove();
              handleMenuClose();
            }}
            sx={{ color: theme.palette.error.main }}
          >
            Remove
          </MenuItem>
        </Menu>
      </Card>
    </motion.div>
  );
};

const ActivityItem: React.FC<{ activity: PlaylistActivity }> = ({ activity }) => {
  const theme = useTheme();

  const getActivityIcon = (type: string) => {
    const icons = {
      track_added: <AddIcon sx={{ color: theme.palette.success.main }} />,
      track_removed: <DeleteIcon sx={{ color: theme.palette.error.main }} />,
      user_joined: <PersonAddIcon sx={{ color: theme.palette.info.main }} />,
      user_left: <CloseIcon sx={{ color: theme.palette.warning.main }} />,
      playlist_updated: <EditIcon sx={{ color: theme.palette.primary.main }} />,
    };
    return icons[type as keyof typeof icons] || <MusicIcon />;
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, py: 1 }}>
      <Avatar
        src={activity.userAvatar}
        sx={{ width: 32, height: 32 }}
      >
        {activity.userName.charAt(0)}
      </Avatar>
      
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2">
          <strong>{activity.userName}</strong> {activity.description}
        </Typography>
        {activity.trackInfo && (
          <Typography variant="caption" sx={{ color: theme.palette.text.secondary }}>
            "{activity.trackInfo.title}" by {activity.trackInfo.artist}
          </Typography>
        )}
        <Typography variant="caption" sx={{ color: theme.palette.text.disabled, display: 'block' }}>
          {activity.timestamp.toLocaleString()}
        </Typography>
      </Box>
      
      <Box sx={{ mt: 0.5 }}>
        {getActivityIcon(activity.type)}
      </Box>
    </Box>
  );
};

export const CollaborativePlaylist: React.FC<CollaborativePlaylistProps> = ({
  playlist,
  currentUser,
  onAddCollaborator = () => {},
  onRemoveCollaborator = () => {},
  onUpdatePermissions = () => {},
  onAcceptInvite = () => {},
  onDeclineInvite = () => {},
  onAddTrack = () => {},
  onRemoveTrack = () => {},
  onUpdatePlaylist = () => {},
}) => {
  const theme = useTheme();
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [activityExpanded, setActivityExpanded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInviteSubmit = () => {
    if (inviteEmail.trim()) {
      onAddCollaborator(inviteEmail.trim());
      setInviteEmail('');
      setInviteDialogOpen(false);
    }
  };

  const canUserEdit = playlist.permissions.canEdit || playlist.permissions.isOwner;
  const canUserInvite = playlist.permissions.canInvite || playlist.permissions.isOwner;

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
          <Box
            sx={{
              width: 60,
              height: 60,
              borderRadius: 3,
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
            }}
          >
            <PlaylistIcon sx={{ fontSize: 32 }} />
          </Box>
          
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 0.5 }}>
              {playlist.name}
            </Typography>
            <Typography variant="body1" sx={{ color: theme.palette.text.secondary, mb: 1 }}>
              {playlist.description}
            </Typography>
            
            <Stack direction="row" alignItems="center" spacing={2}>
              <AvatarGroup max={5} sx={{ '& .MuiAvatar-root': { width: 28, height: 28 } }}>
                {playlist.collaborators.map((user) => (
                  <Avatar key={user.id} src={user.avatar}>
                    {user.name.charAt(0)}
                  </Avatar>
                ))}
              </AvatarGroup>
              
              <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
                {playlist.collaborators.length} collaborator{playlist.collaborators.length !== 1 ? 's' : ''}
              </Typography>
              
              <Chip
                icon={playlist.isPublic ? <PublicIcon /> : <PrivateIcon />}
                label={playlist.isPublic ? 'Public' : 'Private'}
                size="small"
                variant="outlined"
              />
            </Stack>
          </Box>

          {canUserInvite && (
            <Button
              variant="contained"
              startIcon={<GroupAddIcon />}
              onClick={() => setInviteDialogOpen(true)}
              sx={{ borderRadius: 3 }}
            >
              Invite
            </Button>
          )}
        </Stack>
      </Box>

      {/* Pending Invites */}
      {playlist.invites.filter(invite => invite.status === 'pending').length > 0 && (
        <Card sx={{ mb: 3, borderRadius: 3, bgcolor: alpha(theme.palette.warning.main, 0.05) }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <NotificationsIcon sx={{ color: theme.palette.warning.main }} />
              Pending Invitations
            </Typography>
            
            <Stack spacing={1}>
              {playlist.invites
                .filter(invite => invite.status === 'pending')
                .map((invite) => (
                  <Box
                    key={invite.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      p: 1,
                      borderRadius: 2,
                      bgcolor: alpha(theme.palette.background.paper, 0.5),
                    }}
                  >
                    <Typography variant="body2">
                      {invite.email} - invited as {invite.permissions.role}
                    </Typography>
                    
                    <Stack direction="row" spacing={1}>
                      <IconButton
                        size="small"
                        onClick={() => onAcceptInvite(invite.id)}
                        sx={{ color: theme.palette.success.main }}
                      >
                        <CheckIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => onDeclineInvite(invite.id)}
                        sx={{ color: theme.palette.error.main }}
                      >
                        <CloseIcon />
                      </IconButton>
                    </Stack>
                  </Box>
                ))}
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Collaborators */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
          Collaborators
        </Typography>
        
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 2 }}>
          {playlist.collaborators.map((user) => (
            <CollaboratorCard
              key={user.id}
              user={user}
              permissions={{
                canAddTracks: true,
                canRemoveTracks: user.id === currentUser.id,
                canInviteOthers: false,
                role: user.id === playlist.owner ? 'owner' : 'editor',
              }}
              isCurrentUser={user.id === currentUser.id}
              canEdit={canUserEdit}
              onUpdatePermissions={(permissions) => onUpdatePermissions(user.id, permissions)}
              onRemove={() => onRemoveCollaborator(user.id)}
            />
          ))}
        </Box>
      </Box>

      {/* Activity Feed */}
      <Card sx={{ borderRadius: 3 }}>
        <CardContent>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mb: 2,
              cursor: 'pointer',
            }}
            onClick={() => setActivityExpanded(!activityExpanded)}
          >
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              Recent Activity
            </Typography>
            
            <Badge badgeContent={playlist.activity.length} color="primary">
              <NotificationsIcon />
            </Badge>
          </Box>

          <AnimatePresence>
            {(activityExpanded || playlist.activity.length <= 3) && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Box sx={{ maxHeight: 300, overflowY: 'auto' }}>
                  {playlist.activity.slice(0, activityExpanded ? undefined : 3).map((activity) => (
                    <ActivityItem key={activity.id} activity={activity} />
                  ))}
                </Box>
                
                {playlist.activity.length > 3 && (
                  <Button
                    onClick={() => setActivityExpanded(!activityExpanded)}
                    size="small"
                    sx={{ mt: 1 }}
                  >
                    {activityExpanded ? 'Show Less' : `Show All ${playlist.activity.length} Activities`}
                  </Button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Invite Dialog */}
      <Dialog 
        open={inviteDialogOpen} 
        onClose={() => setInviteDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            background: `linear-gradient(135deg, 
              ${alpha(theme.palette.background.paper, 0.95)}, 
              ${alpha(theme.palette.background.paper, 0.8)}
            )`,
            backdropFilter: 'blur(20px)',
          },
        }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            Invite Collaborator
          </Typography>
        </DialogTitle>
        
        <DialogContent>
          <TextField
            fullWidth
            label="Email Address"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="Enter email address..."
            sx={{ mt: 1 }}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleInviteSubmit();
              }
            }}
          />
        </DialogContent>
        
        <DialogActions>
          <Button onClick={() => setInviteDialogOpen(false)}>
            Cancel
          </Button>
          <Button 
            variant="contained" 
            onClick={handleInviteSubmit}
            disabled={!inviteEmail.trim()}
          >
            Send Invite
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};