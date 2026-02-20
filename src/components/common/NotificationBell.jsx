import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  IconButton,
  Badge,
  Menu,
  Box,
  Typography,
  Button,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Chip,
  alpha,
  CircularProgress,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  NotificationsActive as NotificationsActiveIcon,
  Payment as PaymentIcon,
  Description as LeaseIcon,
  Build as MaintenanceIcon,
  Home as HomeIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Info as InfoIcon,
  DoneAll as DoneAllIcon,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  fetchNotifications,
  fetchUnreadCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '../../redux/slices/notificationSlice';

const NotificationBell = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { notifications, unreadCount, isLoading } = useSelector((state) => state.notifications);
  const [anchorEl, setAnchorEl] = useState(null);

  useEffect(() => {
    dispatch(fetchUnreadCount());
    // Fetch notifications every 30 seconds
    const interval = setInterval(() => {
      dispatch(fetchUnreadCount());
    }, 30000);
    return () => clearInterval(interval);
  }, [dispatch]);

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
    dispatch(fetchNotifications({ limit: 10 }));
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationClick = (notification) => {
    if (notification.status === 'unread') {
      dispatch(markNotificationAsRead(notification._id));
    }
    if (notification.link) {
      navigate(notification.link);
    }
    handleClose();
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllNotificationsAsRead());
  };

  const handleViewAll = () => {
    navigate('/notifications');
    handleClose();
  };

  const getNotificationIcon = (type) => {
    const iconProps = { fontSize: 'small' };
    switch (type) {
      case 'rent_due':
      case 'rent_overdue':
      case 'payment_received':
        return <PaymentIcon {...iconProps} />;
      case 'contract_expiry':
        return <LeaseIcon {...iconProps} />;
      case 'maintenance_update':
        return <MaintenanceIcon {...iconProps} />;
      case 'system':
        return <InfoIcon {...iconProps} />;
      case 'welcome':
        return <CheckIcon {...iconProps} />;
      default:
        return <NotificationsIcon {...iconProps} />;
    }
  };

  const getNotificationColor = (type, priority) => {
    if (priority === 'high') return '#ef4444';
    switch (type) {
      case 'rent_overdue':
        return '#ef4444';
      case 'rent_due':
        return '#f59e0b';
      case 'payment_received':
        return '#10b981';
      case 'contract_expiry':
        return '#3b82f6';
      case 'maintenance_update':
        return '#8b5cf6';
      default:
        return '#667eea';
    }
  };

  return (
    <>
      <IconButton
        onClick={handleOpen}
        sx={{
          color: 'text.secondary',
          '&:hover': {
            bgcolor: alpha('#667eea', 0.1),
            color: '#667eea',
          },
        }}
      >
        <Badge 
          badgeContent={unreadCount} 
          color="error"
          max={99}
          sx={{
            '& .MuiBadge-badge': {
              fontSize: '0.7rem',
              height: 18,
              minWidth: 18,
            },
          }}
        >
          {unreadCount > 0 ? (
            <NotificationsActiveIcon />
          ) : (
            <NotificationsIcon />
          )}
        </Badge>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          sx: {
            width: 380,
            maxHeight: 500,
            borderRadius: 2,
            boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        {/* Header */}
        <Box sx={{ p: 2, pb: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight="bold">
              Notifications
            </Typography>
            {unreadCount > 0 && (
              <Button
                size="small"
                startIcon={<DoneAllIcon />}
                onClick={handleMarkAllAsRead}
                sx={{ fontSize: '0.75rem' }}
              >
                Tout marquer lu
              </Button>
            )}
          </Box>
          {unreadCount > 0 && (
            <Chip
              label={`${unreadCount} non lue${unreadCount > 1 ? 's' : ''}`}
              size="small"
              color="primary"
              sx={{ mt: 1 }}
            />
          )}
        </Box>

        <Divider />

        {/* Notifications List */}
        <Box sx={{ maxHeight: 340, overflowY: 'auto' }}>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress size={24} />
            </Box>
          ) : notifications.length === 0 ? (
            <Box sx={{ textAlign: 'center', p: 4 }}>
              <NotificationsIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
              <Typography color="text.secondary">
                Aucune notification
              </Typography>
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              {notifications.slice(0, 10).map((notification) => {
                const color = getNotificationColor(notification.type, notification.priority);
                return (
                  <ListItem
                    key={notification._id}
                    onClick={() => handleNotificationClick(notification)}
                    sx={{
                      cursor: 'pointer',
                      bgcolor: notification.status === 'unread' ? alpha('#667eea', 0.05) : 'transparent',
                      borderLeft: notification.status === 'unread' ? `3px solid ${color}` : '3px solid transparent',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: alpha('#667eea', 0.1),
                      },
                    }}
                  >
                    <ListItemAvatar>
                      <Avatar
                        sx={{
                          width: 36,
                          height: 36,
                          bgcolor: alpha(color, 0.1),
                          color: color,
                        }}
                      >
                        {getNotificationIcon(notification.type)}
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography
                          variant="body2"
                          fontWeight={notification.status === 'unread' ? 600 : 400}
                          sx={{ 
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {notification.title}
                        </Typography>
                      }
                      secondary={
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              display: 'block',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {notification.message}
                          </Typography>
                          <Typography variant="caption" color="text.disabled">
                            {formatDistanceToNow(new Date(notification.createdAt), {
                              addSuffix: true,
                              locale: fr,
                            })}
                          </Typography>
                        </Box>
                      }
                    />
                    {notification.priority === 'high' && (
                      <WarningIcon sx={{ color: '#ef4444', fontSize: 16, ml: 1 }} />
                    )}
                  </ListItem>
                );
              })}
            </List>
          )}
        </Box>

        <Divider />

        {/* Footer */}
        <Box sx={{ p: 1.5, textAlign: 'center' }}>
          <Button
            fullWidth
            onClick={handleViewAll}
            sx={{
              borderRadius: 2,
              color: '#667eea',
              '&:hover': {
                bgcolor: alpha('#667eea', 0.1),
              },
            }}
          >
            Voir toutes les notifications
          </Button>
        </Box>
      </Menu>
    </>
  );
};

export default NotificationBell;
