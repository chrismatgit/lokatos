import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  Card,
  CardContent,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemSecondaryAction,
  Avatar,
  IconButton,
  Chip,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  TextField,
  InputAdornment,
  Pagination,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
  Tooltip,
  Skeleton,
  alpha,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  NotificationsActive as NotificationsActiveIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  DoneAll as DoneAllIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Payment as PaymentIcon,
  Description as LeaseIcon,
  Build as MaintenanceIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Info as InfoIcon,
  Settings as SettingsIcon,
  Add as AddIcon,
  PlayArrow as RunIcon,
  Refresh as RefreshIcon,
  Edit as EditIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'react-hot-toast';
import {
  fetchNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
  fetchAlerts,
  fetchAlertTypes,
  createAlert,
  updateAlert,
  deleteAlert,
  toggleAlert,
  runAlerts,
  initializeDefaultAlerts,
  fetchSchedulerStatus,
  startScheduler,
  stopScheduler,
  runSchedulerNow,
  clearError,
  clearSuccessMessage,
} from '../../redux/slices/notificationSlice';
import { usePermissions } from '../../hooks/usePermissions';
import Loader from '../../components/common/Loader';

const Notifications = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAdmin, isManager } = usePermissions();
  
  // Mobile detection
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const {
    notifications,
    unreadCount,
    total,
    totalPages,
    alerts,
    alertTypes,
    alertsTotal,
    schedulerStatus,
    isLoading,
    isAlertsLoading,
    error,
    successMessage,
  } = useSelector((state) => state.notifications);

  // Tab state
  const [tabValue, setTabValue] = useState(0);
  
  // Notification filters
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  
  // Alert modal state
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [editingAlert, setEditingAlert] = useState(null);
  const [alertFormData, setAlertFormData] = useState({
    name: '',
    description: '',
    type: '',
    triggerCondition: {
      daysBeforeEvent: 7,
      daysAfterDue: 1,
      threshold: 70,
    },
    recipients: {
      roles: ['admin', 'manager'],
    },
    channels: {
      inApp: true,
      email: false,
      sms: false,
    },
    schedule: {
      enabled: true,
      frequency: 'daily',
    },
  });

  // Menu state
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  // Fetch data on mount and when filters change
  useEffect(() => {
    if (tabValue === 0) {
      dispatch(fetchNotifications({
        page,
        status: statusFilter || undefined,
        type: typeFilter || undefined,
      }));
    } else if (tabValue === 1 && (isAdmin || isManager)) {
      dispatch(fetchAlerts());
      dispatch(fetchAlertTypes());
      dispatch(fetchSchedulerStatus());
    }
  }, [dispatch, tabValue, page, statusFilter, typeFilter, isAdmin, isManager]);

  // Handle success/error messages
  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(clearSuccessMessage());
    }
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [successMessage, error, dispatch]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleNotificationClick = (notification) => {
    if (notification.status === 'unread') {
      dispatch(markNotificationAsRead(notification._id));
    }
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllNotificationsAsRead());
  };

  const handleDeleteNotification = (id) => {
    dispatch(deleteNotification(id));
    handleMenuClose();
  };

  const handleDeleteAllNotifications = () => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer toutes les notifications ?')) {
      dispatch(deleteAllNotifications());
    }
  };

  // Alert handlers
  const handleOpenAlertModal = (alert = null) => {
    if (alert) {
      setEditingAlert(alert);
      setAlertFormData({
        name: alert.name,
        description: alert.description || '',
        type: alert.type,
        triggerCondition: alert.triggerCondition || {},
        recipients: alert.recipients || { roles: ['admin', 'manager'] },
        channels: alert.channels || { inApp: true, email: false, sms: false },
        schedule: alert.schedule || { enabled: true, frequency: 'daily' },
      });
    } else {
      setEditingAlert(null);
      setAlertFormData({
        name: '',
        description: '',
        type: '',
        triggerCondition: { daysBeforeEvent: 7, daysAfterDue: 1, threshold: 70 },
        recipients: { roles: ['admin', 'manager'] },
        channels: { inApp: true, email: false, sms: false },
        schedule: { enabled: true, frequency: 'daily' },
      });
    }
    setAlertModalOpen(true);
  };

  const handleCloseAlertModal = () => {
    setAlertModalOpen(false);
    setEditingAlert(null);
  };

  const handleAlertFormChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setAlertFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setAlertFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSaveAlert = () => {
    if (!alertFormData.name || !alertFormData.type) {
      toast.error('Veuillez remplir les champs requis');
      return;
    }

    if (editingAlert) {
      dispatch(updateAlert({ id: editingAlert._id, data: alertFormData }));
    } else {
      dispatch(createAlert(alertFormData));
    }
    handleCloseAlertModal();
  };

  const handleToggleAlert = (alertId) => {
    dispatch(toggleAlert(alertId));
  };

  const handleDeleteAlert = (alertId) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette alerte ?')) {
      dispatch(deleteAlert(alertId));
    }
    handleMenuClose();
  };

  const handleRunAlerts = () => {
    dispatch(runAlerts());
  };

  const handleInitializeAlerts = () => {
    dispatch(initializeDefaultAlerts());
  };

  // Menu handlers
  const handleMenuOpen = (event, item) => {
    setAnchorEl(event.currentTarget);
    setSelectedItem(item);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedItem(null);
  };

  // Helper functions
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'rent_due':
      case 'rent_overdue':
      case 'payment_received':
        return <PaymentIcon />;
      case 'contract_expiry':
        return <LeaseIcon />;
      case 'maintenance_update':
        return <MaintenanceIcon />;
      case 'system':
        return <InfoIcon />;
      case 'welcome':
        return <CheckIcon />;
      default:
        return <NotificationsIcon />;
    }
  };

  const getNotificationColor = (type, priority) => {
    if (priority === 'high') return '#ef4444';
    switch (type) {
      case 'rent_overdue': return '#ef4444';
      case 'rent_due': return '#f59e0b';
      case 'payment_received': return '#10b981';
      case 'contract_expiry': return '#3b82f6';
      case 'maintenance_update': return '#8b5cf6';
      default: return '#667eea';
    }
  };

  const getAlertTypeLabel = (type) => {
    const typeObj = alertTypes.find(t => t.value === type);
    return typeObj?.label || type;
  };

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      {/* Header */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between', 
        alignItems: { xs: 'stretch', sm: 'center' }, 
        mb: { xs: 3, sm: 4 },
        gap: { xs: 2, sm: 0 }
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 } }}>
          <Avatar
            sx={{
              width: { xs: 40, sm: 48 },
              height: { xs: 40, sm: 48 },
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
          >
            <NotificationsIcon sx={{ fontSize: { xs: 24, sm: 28 } }} />
          </Avatar>
          <Box>
            <Typography 
              variant="h4" 
              fontWeight="bold" 
              color="text.primary"
              sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}
            >
              Notifications & Alertes
            </Typography>
            <Typography 
              variant="body2" 
              color="text.secondary"
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              Gérez vos notifications et configurations d'alertes
            </Typography>
          </Box>
        </Box>
        {tabValue === 0 && (
          <Box sx={{ display: 'flex', gap: { xs: 1, sm: 2 }, flexWrap: 'wrap' }}>
            {unreadCount > 0 && (
              <Button
                variant="outlined"
                startIcon={!isMobile && <DoneAllIcon />}
                onClick={handleMarkAllAsRead}
                size={isMobile ? 'small' : 'medium'}
                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
              >
                {isMobile ? 'Marquer lu' : 'Tout marquer lu'}
              </Button>
            )}
            {notifications.length > 0 && (
              <Button
                variant="outlined"
                color="error"
                startIcon={!isMobile && <DeleteIcon />}
                onClick={handleDeleteAllNotifications}
                size={isMobile ? 'small' : 'medium'}
                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
              >
                {isMobile ? 'Supprimer' : 'Tout supprimer'}
              </Button>
            )}
          </Box>
        )}
        {tabValue === 1 && (isAdmin || isManager) && (
          <Box sx={{ display: 'flex', gap: { xs: 1, sm: 2 }, flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              startIcon={!isMobile && <RefreshIcon />}
              onClick={() => dispatch(fetchAlerts())}
              size={isMobile ? 'small' : 'medium'}
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              {isMobile ? 'Actualiser' : 'Actualiser'}
            </Button>
            <Button
              variant="outlined"
              startIcon={!isMobile && <RunIcon />}
              onClick={handleRunAlerts}
              size={isMobile ? 'small' : 'medium'}
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              {isMobile ? 'Exécuter' : 'Exécuter les alertes'}
            </Button>
            <Button
              variant="contained"
              startIcon={!isMobile && <AddIcon />}
              onClick={() => handleOpenAlertModal()}
              size={isMobile ? 'small' : 'medium'}
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                fontSize: { xs: '0.75rem', sm: '0.875rem' }
              }}
            >
              {isMobile ? 'Nouvelle' : 'Nouvelle alerte'}
            </Button>
          </Box>
        )}
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={{ xs: 2, sm: 3 }} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: { xs: 2, md: 3 } }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
                <Avatar sx={{ 
                  bgcolor: alpha('#667eea', 0.1),
                  width: { xs: 36, sm: 40 },
                  height: { xs: 36, sm: 40 }
                }}>
                  <NotificationsIcon sx={{ color: '#667eea', fontSize: { xs: 20, sm: 24 } }} />
                </Avatar>
                <Box>
                  <Typography 
                    variant="h4" 
                    fontWeight="bold"
                    sx={{ fontSize: { xs: '1.25rem', sm: '2.125rem' } }}
                  >
                    {total || 0}
                  </Typography>
                  <Typography 
                    variant="body2" 
                    color="text.secondary"
                    sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                  >
                    Total
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ borderRadius: { xs: 2, md: 3 } }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
                <Avatar sx={{ 
                  bgcolor: alpha('#ef4444', 0.1),
                  width: { xs: 36, sm: 40 },
                  height: { xs: 36, sm: 40 }
                }}>
                  <NotificationsActiveIcon sx={{ color: '#ef4444', fontSize: { xs: 20, sm: 24 } }} />
                </Avatar>
                <Box>
                  <Typography 
                    variant="h4" 
                    fontWeight="bold"
                    sx={{ fontSize: { xs: '1.25rem', sm: '2.125rem' } }}
                  >
                    {unreadCount}
                  </Typography>
                  <Typography 
                    variant="body2" 
                    color="text.secondary"
                    sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                  >
                    Non lues
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        {(isAdmin || isManager) && (
          <>
            <Grid size={{ xs: 6, sm: 6, md: 3 }}>
              <Card sx={{ borderRadius: { xs: 2, md: 3 } }}>
                <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
                    <Avatar sx={{ 
                      bgcolor: alpha('#10b981', 0.1),
                      width: { xs: 36, sm: 40 },
                      height: { xs: 36, sm: 40 }
                    }}>
                      <SettingsIcon sx={{ color: '#10b981', fontSize: { xs: 20, sm: 24 } }} />
                    </Avatar>
                    <Box>
                      <Typography 
                        variant="h4" 
                        fontWeight="bold"
                        sx={{ fontSize: { xs: '1.25rem', sm: '2.125rem' } }}
                      >
                        {alertsTotal}
                      </Typography>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                      >
                        Alertes configurées
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: alpha('#3b82f6', 0.1) }}>
                      <ScheduleIcon sx={{ color: '#3b82f6' }} />
                    </Avatar>
                    <Box>
                      <Typography variant="h4" fontWeight="bold">
                        {alerts.filter(a => a.isActive).length}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">Alertes actives</Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </>
        )}
      </Grid>

      {/* Tabs */}
      <Paper sx={{ mb: 3, borderRadius: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
            },
          }}
        >
          <Tab 
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <NotificationsIcon fontSize="small" />
                Notifications
                {unreadCount > 0 && (
                  <Chip label={unreadCount} size="small" color="error" />
                )}
              </Box>
            } 
          />
          {(isAdmin || isManager) && (
            <Tab 
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <SettingsIcon fontSize="small" />
                  Configuration des alertes
                </Box>
              } 
            />
          )}
        </Tabs>
      </Paper>

      {/* Tab Content */}
      {tabValue === 0 && (
        <Box>
          {/* Filters */}
          <Paper sx={{ p: 2, mb: 3, borderRadius: 3 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Statut</InputLabel>
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    label="Statut"
                  >
                    <MenuItem value="">Tous</MenuItem>
                    <MenuItem value="unread">Non lues</MenuItem>
                    <MenuItem value="read">Lues</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Type</InputLabel>
                  <Select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    label="Type"
                  >
                    <MenuItem value="">Tous</MenuItem>
                    <MenuItem value="rent_due">Rappel loyer</MenuItem>
                    <MenuItem value="rent_overdue">Loyer en retard</MenuItem>
                    <MenuItem value="payment_received">Paiement reçu</MenuItem>
                    <MenuItem value="contract_expiry">Contrat expirant</MenuItem>
                    <MenuItem value="maintenance_update">Maintenance</MenuItem>
                    <MenuItem value="system">Système</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Paper>

          {/* Notifications List */}
          {isLoading ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} variant="rounded" height={80} sx={{ borderRadius: 2 }} />
              ))}
            </Box>
          ) : notifications.length === 0 ? (
            <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
              <NotificationsIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                Aucune notification
              </Typography>
              <Typography variant="body2" color="text.disabled">
                Vous n'avez pas de notifications pour le moment
              </Typography>
            </Paper>
          ) : (
            <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
              <List sx={{ p: 0 }}>
                {notifications.map((notification, index) => {
                  const color = getNotificationColor(notification.type, notification.priority);
                  return (
                    <ListItem
                      key={notification._id}
                      sx={{
                        cursor: 'pointer',
                        bgcolor: notification.status === 'unread' ? alpha('#667eea', 0.05) : 'transparent',
                        borderLeft: `4px solid ${notification.status === 'unread' ? color : 'transparent'}`,
                        borderBottom: index < notifications.length - 1 ? '1px solid' : 'none',
                        borderColor: 'divider',
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          bgcolor: alpha('#667eea', 0.08),
                        },
                      }}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <ListItemAvatar>
                        <Avatar
                          sx={{
                            bgcolor: alpha(color, 0.1),
                            color: color,
                          }}
                        >
                          {getNotificationIcon(notification.type)}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography
                              fontWeight={notification.status === 'unread' ? 600 : 400}
                            >
                              {notification.title}
                            </Typography>
                            {notification.priority === 'high' && (
                              <Chip label="Urgent" size="small" color="error" />
                            )}
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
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
                      <ListItemSecondaryAction>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMenuOpen(e, notification);
                          }}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </ListItemSecondaryAction>
                    </ListItem>
                  );
                })}
              </List>
            </Paper>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Pagination
                count={totalPages}
                page={page}
                onChange={(e, value) => setPage(value)}
                color="primary"
              />
            </Box>
          )}
        </Box>
      )}

      {tabValue === 1 && (isAdmin || isManager) && (
        <Box>
          {/* Scheduler Control Panel */}
          <Paper sx={{ p: 3, mb: 3, borderRadius: 3, background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: schedulerStatus.isRunning ? '#10b981' : '#ef4444', width: 48, height: 48 }}>
                  <ScheduleIcon />
                </Avatar>
                <Box>
                  <Typography variant="h6" fontWeight="bold">
                    Scheduler automatique
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {schedulerStatus.isRunning 
                      ? `Actif - Vérifie toutes les ${schedulerStatus.intervalMinutes || 60} minutes`
                      : 'Inactif - Les alertes ne sont pas générées automatiquement'
                    }
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Tooltip title="Exécuter maintenant">
                  <Button
                    variant="outlined"
                    startIcon={<RunIcon />}
                    onClick={() => dispatch(runSchedulerNow())}
                    sx={{ borderRadius: 2 }}
                  >
                    Exécuter
                  </Button>
                </Tooltip>
                {schedulerStatus.isRunning ? (
                  <Tooltip title="Arrêter le scheduler">
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={() => dispatch(stopScheduler())}
                      sx={{ borderRadius: 2 }}
                    >
                      Arrêter
                    </Button>
                  </Tooltip>
                ) : (
                  <Tooltip title="Démarrer le scheduler">
                    <Button
                      variant="contained"
                      onClick={() => dispatch(startScheduler(60))}
                      sx={{ 
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      }}
                    >
                      Démarrer
                    </Button>
                  </Tooltip>
                )}
                <Tooltip title="Rafraîchir le statut">
                  <IconButton onClick={() => dispatch(fetchSchedulerStatus())}>
                    <RefreshIcon />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
            <Box sx={{ mt: 2, display: 'flex', gap: 3, flexWrap: 'wrap' }}>
              <Chip
                icon={<SettingsIcon />}
                label={`${schedulerStatus.totalAlerts || alertsTotal} alertes configurées`}
                variant="outlined"
              />
              <Chip
                icon={<CheckIcon />}
                label={`${schedulerStatus.activeAlerts || alerts.filter(a => a.isActive).length} actives`}
                color="success"
                variant="outlined"
              />
            </Box>
          </Paper>

          {/* Initialize default alerts button */}
          {alerts.length === 0 && (
            <Alert
              severity="info"
              sx={{ mb: 3, borderRadius: 2 }}
              action={
                <Button
                  color="inherit"
                  size="small"
                  onClick={handleInitializeAlerts}
                >
                  Initialiser les alertes par défaut
                </Button>
              }
            >
              Aucune alerte configurée. Cliquez pour initialiser les alertes par défaut.
            </Alert>
          )}

          {/* Alerts List */}
          {isAlertsLoading ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} variant="rounded" height={100} sx={{ borderRadius: 2 }} />
              ))}
            </Box>
          ) : (
            <Grid container spacing={3}>
              {alerts.map((alert) => (
                <Grid size={{ xs: 12, md: 6 }} key={alert._id}>
                  <Card sx={{ borderRadius: 3, height: '100%' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ bgcolor: alpha('#667eea', 0.1) }}>
                            <SettingsIcon sx={{ color: '#667eea' }} />
                          </Avatar>
                          <Box>
                            <Typography variant="h6" fontWeight="bold">
                              {alert.name}
                            </Typography>
                            <Chip
                              label={getAlertTypeLabel(alert.type)}
                              size="small"
                              sx={{ mt: 0.5 }}
                            />
                          </Box>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Switch
                            checked={alert.isActive}
                            onChange={() => handleToggleAlert(alert._id)}
                            color="primary"
                          />
                          <IconButton
                            size="small"
                            onClick={(e) => handleMenuOpen(e, alert)}
                          >
                            <MoreVertIcon />
                          </IconButton>
                        </Box>
                      </Box>
                      
                      {alert.description && (
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {alert.description}
                        </Typography>
                      )}

                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                        {alert.channels?.inApp && (
                          <Chip label="In-App" size="small" variant="outlined" />
                        )}
                        {alert.channels?.email && (
                          <Chip label="Email" size="small" variant="outlined" />
                        )}
                        {alert.channels?.sms && (
                          <Chip label="SMS" size="small" variant="outlined" />
                        )}
                      </Box>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="caption" color="text.disabled">
                          Fréquence: {alert.schedule?.frequency || 'daily'}
                        </Typography>
                        <Chip
                          label={alert.isActive ? 'Active' : 'Inactive'}
                          size="small"
                          color={alert.isActive ? 'success' : 'default'}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {tabValue === 0 && selectedItem ? (
          <MenuItem onClick={() => handleDeleteNotification(selectedItem._id)} sx={{ color: 'error.main' }}>
            <DeleteIcon sx={{ mr: 1, fontSize: 20 }} />
            Supprimer
          </MenuItem>
        ) : null}
        {tabValue === 1 && selectedItem ? (
          <MenuItem key="edit" onClick={() => { handleOpenAlertModal(selectedItem); handleMenuClose(); }}>
            <EditIcon sx={{ mr: 1, fontSize: 20 }} />
            Modifier
          </MenuItem>
        ) : null}
        {tabValue === 1 && selectedItem ? (
          <MenuItem key="delete" onClick={() => handleDeleteAlert(selectedItem._id)} sx={{ color: 'error.main' }}>
            <DeleteIcon sx={{ mr: 1, fontSize: 20 }} />
            Supprimer
          </MenuItem>
        ) : null}
      </Menu>

      {/* Alert Modal */}
      <Dialog
        open={alertModalOpen}
        onClose={handleCloseAlertModal}
        maxWidth="md"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle sx={{ 
          pb: 1,
          fontSize: { xs: '1.25rem', sm: '1.5rem' }
        }}>
          {editingAlert ? 'Modifier l\'alerte' : 'Nouvelle alerte'}
        </DialogTitle>
        <DialogContent sx={{ 
          pt: { xs: 2, sm: 3 } 
        }}>
          <Grid container spacing={{ xs: 2, sm: 2.5 }}>
            <Grid size={12}>
              <TextField
                fullWidth
                label="Nom de l'alerte"
                value={alertFormData.name}
                onChange={(e) => handleAlertFormChange('name', e.target.value)}
                required
                size={isMobile ? 'small' : 'medium'}
                sx={{
                  '& .MuiInputLabel-root': {
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  },
                  '& .MuiInputBase-input': {
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }
                }}
              />
            </Grid>
            <Grid size={12}>
              <TextField
                fullWidth
                label="Description"
                value={alertFormData.description}
                onChange={(e) => handleAlertFormChange('description', e.target.value)}
                multiline
                rows={isMobile ? 2 : 3}
                size={isMobile ? 'small' : 'medium'}
                sx={{
                  '& .MuiInputLabel-root': {
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  },
                  '& .MuiInputBase-input': {
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth size={isMobile ? 'small' : 'medium'}>
                <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                  Type d'alerte
                </InputLabel>
                <Select
                  value={alertFormData.type}
                  onChange={(e) => handleAlertFormChange('type', e.target.value)}
                  label="Type d'alerte"
                  required
                  sx={{
                    '& .MuiSelect-select': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }
                  }}
                >
                  {alertTypes.map((type) => (
                    <MenuItem 
                      key={type.value} 
                      value={type.value}
                      sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                    >
                      {type.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth size={isMobile ? 'small' : 'medium'}>
                <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                  Fréquence
                </InputLabel>
                <Select
                  value={alertFormData.schedule.frequency}
                  onChange={(e) => handleAlertFormChange('schedule.frequency', e.target.value)}
                  label="Fréquence"
                  sx={{
                    '& .MuiSelect-select': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }
                  }}
                >
                  <MenuItem value="once" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    Une fois
                  </MenuItem>
                  <MenuItem value="daily" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    Quotidienne
                  </MenuItem>
                  <MenuItem value="weekly" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    Hebdomadaire
                  </MenuItem>
                  <MenuItem value="monthly" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    Mensuelle
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            {/* Trigger conditions based on type */}
            {['rent_reminder', 'lease_expiry'].includes(alertFormData.type) && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  type="number"
                  label="Jours avant l'événement"
                  value={alertFormData.triggerCondition.daysBeforeEvent}
                  onChange={(e) => handleAlertFormChange('triggerCondition.daysBeforeEvent', parseInt(e.target.value))}
                  size={isMobile ? 'small' : 'medium'}
                  sx={{
                    '& .MuiInputLabel-root': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    },
                    '& .MuiInputBase-input': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }
                  }}
                />
              </Grid>
            )}
            {alertFormData.type === 'rent_overdue' && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  type="number"
                  label="Jours après l'échéance"
                  value={alertFormData.triggerCondition.daysAfterDue}
                  onChange={(e) => handleAlertFormChange('triggerCondition.daysAfterDue', parseInt(e.target.value))}
                  size={isMobile ? 'small' : 'medium'}
                  sx={{
                    '& .MuiInputLabel-root': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    },
                    '& .MuiInputBase-input': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }
                  }}
                />
              </Grid>
            )}
            {alertFormData.type === 'low_occupancy' && (
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  type="number"
                  label="Seuil d'occupation (%)"
                  value={alertFormData.triggerCondition.threshold}
                  onChange={(e) => handleAlertFormChange('triggerCondition.threshold', parseInt(e.target.value))}
                  size={isMobile ? 'small' : 'medium'}
                  sx={{
                    '& .MuiInputLabel-root': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    },
                    '& .MuiInputBase-input': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }
                  }}
                />
              </Grid>
            )}

            <Grid size={12}>
              <Typography 
                variant="subtitle2" 
                sx={{ 
                  mb: 1.5,
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  fontWeight: 600
                }}
              >
                Canaux de notification
              </Typography>
              <Box sx={{ 
                display: 'flex', 
                flexDirection: { xs: 'column', sm: 'row' },
                gap: { xs: 1, sm: 2 }
              }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={alertFormData.channels.inApp}
                      onChange={(e) => handleAlertFormChange('channels.inApp', e.target.checked)}
                      size={isMobile ? 'small' : 'medium'}
                    />
                  }
                  label="In-App"
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }
                  }}
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={alertFormData.channels.email}
                      onChange={(e) => handleAlertFormChange('channels.email', e.target.checked)}
                      size={isMobile ? 'small' : 'medium'}
                    />
                  }
                  label="Email"
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }
                  }}
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={alertFormData.channels.sms}
                      onChange={(e) => handleAlertFormChange('channels.sms', e.target.checked)}
                      size={isMobile ? 'small' : 'medium'}
                    />
                  }
                  label="SMS"
                  sx={{
                    '& .MuiFormControlLabel-label': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }
                  }}
                />
              </Box>
            </Grid>

            <Grid size={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={alertFormData.schedule.enabled}
                    onChange={(e) => handleAlertFormChange('schedule.enabled', e.target.checked)}
                    size={isMobile ? 'small' : 'medium'}
                  />
                }
                label="Alerte active"
                sx={{
                  '& .MuiFormControlLabel-label': {
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    fontWeight: 500
                  }
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ 
          p: { xs: 2, sm: 2.5 },
          gap: 1
        }}>
          <Button 
            onClick={handleCloseAlertModal}
            size={isMobile ? 'small' : 'medium'}
            sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
          >
            Annuler
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveAlert}
            size={isMobile ? 'small' : 'medium'}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              fontSize: { xs: '0.875rem', sm: '1rem' }
            }}
          >
            {editingAlert ? 'Mettre à jour' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Notifications;
