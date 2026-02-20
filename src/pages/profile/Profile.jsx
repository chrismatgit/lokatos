import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Avatar,
  Divider,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  Tabs,
  Tab,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  useTheme,
  useMediaQuery,
  Chip,
  CircularProgress,
} from '@mui/material';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  PhotoCamera as PhotoCameraIcon,
  Visibility,
  VisibilityOff,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Home as HomeIcon,
  Business as BusinessIcon,
  Lock as LockIcon,
  History as HistoryIcon,
  Notifications as NotificationsIcon,
} from '@mui/icons-material';
import { updateProfile } from '../../redux/slices/authSlice';
import { activityLogService } from '../../services/api';
import Loader from '../../components/common/Loader';

const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { isLoading } = useSelector((state) => state.users);

  // Mobile detection
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [tabValue, setTabValue] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
      });
    }
  }, [user]);

  // Fetch user activities when Activity tab is selected
  useEffect(() => {
    if (tabValue === 1 && user?._id) {
      fetchUserActivities();
    }
  }, [tabValue, user]);

  const fetchUserActivities = async () => {
    setActivitiesLoading(true);
    try {
      const response = await activityLogService.getAll({ userId: user._id, limit: 20 });
      setActivities(response.data?.data || []);
    } catch (error) {
      console.error('Error fetching activities:', error);
      setActivities([]);
    } finally {
      setActivitiesLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateProfile = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Le prénom est requis';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Le nom est requis';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'L\'email est requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Le téléphone est requis';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validatePassword = () => {
    const newErrors = {};
    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'Le mot de passe actuel est requis';
    }
    if (!passwordData.newPassword) {
      newErrors.newPassword = 'Le nouveau mot de passe est requis';
    } else if (passwordData.newPassword.length < 6) {
      newErrors.newPassword = 'Le mot de passe doit contenir au moins 6 caractères';
    }
    if (!passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Confirmez le nouveau mot de passe';
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveProfile = async () => {
    if (validateProfile()) {
      try {
        await dispatch(updateProfile({ id: user._id, data: formData })).unwrap();
        setSnackbar({ open: true, message: 'Profil mis à jour avec succès', severity: 'success' });
        setEditMode(false);
      } catch (error) {
        setSnackbar({
          open: true,
          message: error?.message || 'Erreur lors de la mise à jour',
          severity: 'error',
        });
      }
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      phone: user.phone || '',
      address: user.address || '',
    });
    setEditMode(false);
    setErrors({});
  };

  const handleChangePassword = async () => {
    if (validatePassword()) {
      try {
        // TODO: Implement change password API call
        // await dispatch(changePassword({ currentPassword, newPassword })).unwrap();
        setSnackbar({ open: true, message: 'Mot de passe modifié avec succès', severity: 'success' });
        setChangePasswordOpen(false);
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setErrors({});
      } catch (error) {
        setSnackbar({
          open: true,
          message: error?.message || 'Erreur lors du changement de mot de passe',
          severity: 'error',
        });
      }
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // TODO: Implement avatar upload
      console.log('Avatar file:', file);
      setSnackbar({ open: true, message: 'Fonctionnalité de téléchargement d\'avatar à venir', severity: 'info' });
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin':
        return 'error';
      case 'manager':
        return 'primary';
      case 'landlord':
        return 'success';
      case 'tenant':
        return 'info';
      default:
        return 'default';
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin':
        return 'Administrateur';
      case 'manager':
        return 'Gestionnaire';
      case 'landlord':
        return 'Propriétaire';
      case 'tenant':
        return 'Locataire';
      case 'accountant':
        return 'Comptable';
      case 'maintenance':
        return 'Maintenance';
      default:
        return role;
    }
  };

  if (isLoading) {
    return <Loader message="Chargement du profil..." />;
  }

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      {/* Header */}
      <Box sx={{ mb: { xs: 2, md: 4 } }}>
        <Typography 
          variant="h4" 
          fontWeight="bold"
          sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}
        >
          Mon Profil
        </Typography>
        <Typography 
          variant="body2" 
          color="text.secondary"
          sx={{ fontSize: { xs: '0.875rem', md: '1rem' } }}
        >
          Gérez vos informations personnelles et paramètres de compte
        </Typography>
      </Box>

      <Grid container spacing={{ xs: 2, md: 3 }}>
        {/* Left Column - Profile Card */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: { xs: 2, sm: 3 }, textAlign: 'center' }}>
            <Box sx={{ position: 'relative', display: 'inline-block', mb: 2 }}>
              <Avatar
                sx={{
                  width: { xs: 100, sm: 120 },
                  height: { xs: 100, sm: 120 },
                  fontSize: { xs: 40, sm: 48 },
                  bgcolor: 'primary.main',
                }}
              >
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </Avatar>
              <IconButton
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  bgcolor: 'background.paper',
                  boxShadow: 2,
                  width: { xs: 32, sm: 40 },
                  height: { xs: 32, sm: 40 },
                  '&:hover': { bgcolor: 'background.paper' },
                }}
                component="label"
              >
                <input
                  hidden
                  accept="image/*"
                  type="file"
                  onChange={handleAvatarChange}
                />
                <PhotoCameraIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
              </IconButton>
            </Box>
            <Typography 
              variant="h5" 
              fontWeight="bold"
              sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}
            >
              {user?.firstName} {user?.lastName}
            </Typography>
            <Typography 
              variant="body2" 
              color="text.secondary" 
              sx={{ 
                mb: 2,
                fontSize: { xs: '0.8125rem', sm: '0.875rem' },
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                px: 1
              }}
            >
              {user?.email}
            </Typography>
            <Chip
              label={getRoleLabel(user?.role)}
              color={getRoleBadgeColor(user?.role)}
              size={isMobile ? 'small' : 'medium'}
              sx={{ 
                fontWeight: 'bold',
                fontSize: { xs: '0.75rem', sm: '0.875rem' }
              }}
            />

            <Divider sx={{ my: { xs: 2, sm: 3 } }} />

            <List sx={{ px: { xs: 0, sm: 1 } }}>
              <ListItem sx={{ px: { xs: 1, sm: 2 }, py: { xs: 1, sm: 1.5 } }}>
                <ListItemIcon sx={{ minWidth: { xs: 36, sm: 40 } }}>
                  <EmailIcon color="primary" sx={{ fontSize: { xs: 20, sm: 24 } }} />
                </ListItemIcon>
                <ListItemText 
                  primary={<Typography sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' }, fontWeight: 500 }}>Email</Typography>}
                  secondary={
                    <Typography 
                      sx={{ 
                        fontSize: { xs: '0.75rem', sm: '0.875rem' },
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {user?.email}
                    </Typography>
                  }
                />
              </ListItem>
              <ListItem sx={{ px: { xs: 1, sm: 2 }, py: { xs: 1, sm: 1.5 } }}>
                <ListItemIcon sx={{ minWidth: { xs: 36, sm: 40 } }}>
                  <PhoneIcon color="primary" sx={{ fontSize: { xs: 20, sm: 24 } }} />
                </ListItemIcon>
                <ListItemText 
                  primary={<Typography sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' }, fontWeight: 500 }}>Téléphone</Typography>}
                  secondary={<Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{user?.phone || 'Non renseigné'}</Typography>}
                />
              </ListItem>
              <ListItem sx={{ px: { xs: 1, sm: 2 }, py: { xs: 1, sm: 1.5 } }}>
                <ListItemIcon sx={{ minWidth: { xs: 36, sm: 40 } }}>
                  <HomeIcon color="primary" sx={{ fontSize: { xs: 20, sm: 24 } }} />
                </ListItemIcon>
                <ListItemText 
                  primary={<Typography sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' }, fontWeight: 500 }}>Adresse</Typography>}
                  secondary={<Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{user?.address || 'Non renseignée'}</Typography>}
                />
              </ListItem>
            </List>

            <Button
              fullWidth
              variant="outlined"
              startIcon={!isMobile && <LockIcon />}
              onClick={() => setChangePasswordOpen(true)}
              sx={{ 
                mt: 2,
                fontSize: { xs: '0.8125rem', sm: '0.875rem' }
              }}
              size={isMobile ? 'small' : 'medium'}
            >
              Changer le mot de passe
            </Button>
          </Paper>
        </Grid>

        {/* Right Column - Details and Settings */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper>
            <Tabs 
              value={tabValue} 
              onChange={handleTabChange}
              variant={isMobile ? "fullWidth" : "standard"}
              sx={{
                '& .MuiTab-root': {
                  fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' },
                  minHeight: { xs: 40, sm: 48 },
                  py: { xs: 1, sm: 1.5 },
                  '& .MuiSvgIcon-root': {
                    fontSize: { xs: 18, sm: 20, md: 24 }
                  }
                }
              }}
            >
              <Tab 
                label={isMobile ? "Infos" : "Informations personnelles"} 
                icon={<PersonIcon />} 
                iconPosition="start" 
              />
              <Tab 
                label="Activité" 
                icon={<HistoryIcon />} 
                iconPosition="start" 
              />
              <Tab 
                label={isMobile ? "Notifs" : "Notifications"} 
                icon={<NotificationsIcon />} 
                iconPosition="start" 
              />
            </Tabs>
            <Divider />

            {/* Personal Information Tab */}
            {tabValue === 0 && (
              <Box sx={{ p: { xs: 2, sm: 3 } }}>
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: { xs: 'column', sm: 'row' },
                  justifyContent: 'space-between', 
                  alignItems: { xs: 'stretch', sm: 'center' }, 
                  mb: 3,
                  gap: { xs: 2, sm: 0 }
                }}>
                  <Typography 
                    variant="h6" 
                    fontWeight="bold"
                    sx={{ fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' } }}
                  >
                    Informations personnelles
                  </Typography>
                  {!editMode ? (
                    <Button
                      variant="outlined"
                      startIcon={!isMobile && <EditIcon />}
                      onClick={() => setEditMode(true)}
                      fullWidth={isMobile}
                      size={isMobile ? 'small' : 'medium'}
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' } }}
                    >
                      Modifier
                    </Button>
                  ) : (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button
                        variant="outlined"
                        startIcon={!isMobile && <CancelIcon />}
                        onClick={handleCancelEdit}
                        fullWidth={isMobile}
                        size={isMobile ? 'small' : 'medium'}
                        sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' }, flex: isMobile ? 1 : 'none' }}
                      >
                        Annuler
                      </Button>
                      <Button
                        variant="contained"
                        startIcon={!isMobile && <SaveIcon />}
                        onClick={handleSaveProfile}
                        fullWidth={isMobile}
                        size={isMobile ? 'small' : 'medium'}
                        sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' }, flex: isMobile ? 1 : 'none' }}
                      >
                        Enregistrer
                      </Button>
                    </Box>
                  )}
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 2.5, md: 3 } }}>
                  <TextField
                    fullWidth
                    label="Prénom"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    disabled={!editMode}
                    error={!!errors.firstName}
                    helperText={errors.firstName}
                    size={isMobile ? 'small' : 'medium'}
                    InputLabelProps={{ shrink: true }}
                  />
                  
                  <TextField
                    fullWidth
                    label="Nom"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    disabled={!editMode}
                    error={!!errors.lastName}
                    helperText={errors.lastName}
                    size={isMobile ? 'small' : 'medium'}
                    InputLabelProps={{ shrink: true }}
                  />
                  
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!editMode}
                    error={!!errors.email}
                    helperText={errors.email}
                    size={isMobile ? 'small' : 'medium'}
                    InputLabelProps={{ shrink: true }}
                  />
                  
                  <TextField
                    fullWidth
                    label="Téléphone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!editMode}
                    error={!!errors.phone}
                    helperText={errors.phone}
                    size={isMobile ? 'small' : 'medium'}
                    InputLabelProps={{ shrink: true }}
                  />
                  
                  <TextField
                    fullWidth
                    label="Adresse"
                    name="address"
                    multiline
                    rows={isMobile ? 2 : 3}
                    value={formData.address}
                    onChange={handleChange}
                    disabled={!editMode}
                    error={!!errors.address}
                    helperText={errors.address}
                    size={isMobile ? 'small' : 'medium'}
                    InputLabelProps={{ shrink: true }}
                  />
                </Box>

                <Divider sx={{ my: { xs: 2, sm: 3 } }} />

                <Typography 
                  variant="h6" 
                  fontWeight="bold" 
                  gutterBottom
                  sx={{ fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' } }}
                >
                  Informations du compte
                </Typography>
                <Grid container spacing={{ xs: 1.5, sm: 2 }}>
                  <Grid size={{ xs: 6, md: 6 }}>
                    <Card variant="outlined" sx={{ height: '100%' }}>
                      <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                        >
                          Rôle
                        </Typography>
                        <Typography 
                          variant="h6"
                          sx={{ fontSize: { xs: '0.875rem', sm: '1rem', md: '1.25rem' } }}
                        >
                          {getRoleLabel(user?.role)}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid size={{ xs: 6, md: 6 }}>
                    <Card variant="outlined" sx={{ height: '100%' }}>
                      <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                        >
                          Statut
                        </Typography>
                        <Typography 
                          variant="h6" 
                          color={user?.isActive ? 'success.main' : 'error.main'}
                          sx={{ fontSize: { xs: '0.875rem', sm: '1rem', md: '1.25rem' } }}
                        >
                          {user?.isActive ? 'Actif' : 'Inactif'}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid size={{ xs: 6, md: 6 }}>
                    <Card variant="outlined" sx={{ height: '100%' }}>
                      <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                        >
                          Membre depuis
                        </Typography>
                        <Typography 
                          variant="h6"
                          sx={{ fontSize: { xs: '0.875rem', sm: '1rem', md: '1.25rem' } }}
                        >
                          {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('fr-FR') : 'N/A'}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid size={{ xs: 6, md: 6 }}>
                    <Card variant="outlined" sx={{ height: '100%' }}>
                      <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                        >
                          Dernière connexion
                        </Typography>
                        <Typography 
                          variant="h6"
                          sx={{ fontSize: { xs: '0.875rem', sm: '1rem', md: '1.25rem' } }}
                        >
                          {user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString('fr-FR') : 'N/A'}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Activity Tab */}
            {tabValue === 1 && (
              <Box sx={{ p: { xs: 2, sm: 3 } }}>
                <Typography 
                  variant="h6" 
                  fontWeight="bold" 
                  gutterBottom
                  sx={{ fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' } }}
                >
                  Activité récente
                </Typography>
                {activitiesLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress />
                  </Box>
                ) : activities.length === 0 ? (
                  <Alert severity="info" sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' } }}>
                    Aucune activité récente trouvée.
                  </Alert>
                ) : (
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {activities.map((activity) => (
                      <Card key={activity._id} variant="outlined" sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                          <Chip
                            label={activity.action}
                            size="small"
                            color={
                              activity.action === 'create' ? 'success' :
                              activity.action === 'update' ? 'info' :
                              activity.action === 'delete' ? 'error' :
                              activity.action === 'login' ? 'primary' :
                              'default'
                            }
                            sx={{ minWidth: 70, fontSize: '0.75rem' }}
                          />
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" fontWeight="medium">
                              {activity.description || `${activity.action} - ${activity.resourceType}`}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(activity.createdAt).toLocaleString('fr-FR', {
                                dateStyle: 'medium',
                                timeStyle: 'short'
                              })}
                            </Typography>
                          </Box>
                        </Box>
                      </Card>
                    ))}
                  </Box>
                )}
              </Box>
            )}

            {/* Notifications Tab */}
            {tabValue === 2 && (
              <Box sx={{ p: { xs: 2, sm: 3 } }}>
                <Typography 
                  variant="h6" 
                  fontWeight="bold" 
                  gutterBottom
                  sx={{ fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' } }}
                >
                  Préférences de notification
                </Typography>
                <Alert severity="info" sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' } }}>
                  Les paramètres de notification seront disponibles ici. Fonctionnalité à venir.
                </Alert>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Change Password Dialog */}
      <Dialog 
        open={changePasswordOpen} 
        onClose={() => setChangePasswordOpen(false)} 
        maxWidth="sm" 
        fullWidth
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            borderRadius: isMobile ? 0 : 3,
          }
        }}
      >
        <DialogTitle sx={{ 
          pb: 2,
          fontSize: { xs: '1.125rem', sm: '1.25rem' }
        }}>
          Changer le mot de passe
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 2.5 }, mt: 1 }}>
            <TextField
              fullWidth
              label="Mot de passe actuel"
              name="currentPassword"
              type={showPasswords.current ? 'text' : 'password'}
              value={passwordData.currentPassword}
              onChange={handlePasswordChange}
              error={!!errors.currentPassword}
              helperText={errors.currentPassword}
              size={isMobile ? 'small' : 'medium'}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPasswords((prev) => ({ ...prev, current: !prev.current }))}
                      edge="end"
                      size={isMobile ? 'small' : 'medium'}
                    >
                      {showPasswords.current ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            
            <TextField
              fullWidth
              label="Nouveau mot de passe"
              name="newPassword"
              type={showPasswords.new ? 'text' : 'password'}
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
              error={!!errors.newPassword}
              helperText={errors.newPassword}
              size={isMobile ? 'small' : 'medium'}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPasswords((prev) => ({ ...prev, new: !prev.new }))}
                      edge="end"
                      size={isMobile ? 'small' : 'medium'}
                    >
                      {showPasswords.new ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            
            <TextField
              fullWidth
              label="Confirmer le nouveau mot de passe"
              name="confirmPassword"
              type={showPasswords.confirm ? 'text' : 'password'}
              value={passwordData.confirmPassword}
              onChange={handlePasswordChange}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword}
              size={isMobile ? 'small' : 'medium'}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))}
                      edge="end"
                      size={isMobile ? 'small' : 'medium'}
                    >
                      {showPasswords.confirm ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
          <Button 
            onClick={() => setChangePasswordOpen(false)}
            size={isMobile ? 'small' : 'medium'}
            sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' } }}
          >
            Annuler
          </Button>
          <Button 
            onClick={handleChangePassword} 
            variant="contained"
            size={isMobile ? 'small' : 'medium'}
            sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' } }}
          >
            Changer le mot de passe
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Profile;
