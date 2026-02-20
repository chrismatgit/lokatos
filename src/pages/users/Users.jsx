import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  Alert,
  CircularProgress,
  Avatar,
  InputAdornment,
  Tooltip,
  Card,
  CardContent,
  alpha,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Block as BlockIcon,
  CheckCircle as CheckCircleIcon,
  Search as SearchIcon,
  People as PeopleIcon,
  FilterList as FilterIcon,
} from '@mui/icons-material';
import {
  fetchUsers,
  createUser,
  updateUser,
  deleteUser,
  suspendUser,
  activateUser,
  clearSuccessMessage,
} from '../../redux/slices/userSlice';
import { usePermissions } from '../../hooks/usePermissions';

const Users = () => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { users, isLoading, error, successMessage, pagination } = useSelector((state) => state.users);
  const currentLoggedUser = useSelector((state) => state.auth.user);
  const { can, isAdmin } = usePermissions();

  // State
  const [openModal, setOpenModal] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    role: 'tenant',
    status: 'active',
  });

  const [formErrors, setFormErrors] = useState({});

  const loadUsers = useCallback(() => {
    const params = {
      page: page + 1,
      limit: rowsPerPage,
      search: searchTerm,
      role: roleFilter,
      status: statusFilter,
    };
    dispatch(fetchUsers(params));
  }, [dispatch, page, rowsPerPage, searchTerm, roleFilter, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        dispatch(clearSuccessMessage());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, dispatch]);

  const handleOpenModal = (user = null) => {
    if (user) {
      setSelectedUser(user);
      setFormData({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        password: '',
        role: user.role,
        status: user.status,
      });
    } else {
      setSelectedUser(null);
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        role: 'tenant',
        status: 'active',
      });
    }
    setFormErrors({});
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedUser(null);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      role: 'tenant',
      status: 'active',
    });
    setFormErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.firstName.trim()) errors.firstName = 'Le prénom est requis';
    if (!formData.lastName.trim()) errors.lastName = 'Le nom est requis';
    if (!formData.email.trim()) {
      errors.email = 'L\'email est requis';
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      errors.email = 'Email invalide';
    }
    if (!formData.phone.trim()) {
      errors.phone = 'Le téléphone est requis';
    } else if (!/^[+]?[\d\s-]{8,15}$/.test(formData.phone)) {
      errors.phone = 'Téléphone invalide';
    }
    if (!selectedUser && !formData.password) {
      errors.password = 'Le mot de passe est requis';
    } else if (formData.password && formData.password.length < 6) {
      errors.password = 'Le mot de passe doit contenir au moins 6 caractères';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const userData = { ...formData };
    // Remove password if empty (for update)
    if (!userData.password) {
      delete userData.password;
    }

    if (selectedUser) {
      await dispatch(updateUser({ id: selectedUser._id, data: userData }));
    } else {
      await dispatch(createUser(userData));
    }

    handleCloseModal();
  };

  const handleOpenMenu = (event, user) => {
    setAnchorEl(event.currentTarget);
    setSelectedUser(user);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    handleOpenModal(selectedUser);
    handleCloseMenu();
  };

  const handleSuspend = async () => {
    if (selectedUser) {
      await dispatch(suspendUser(selectedUser._id));
    }
    handleCloseMenu();
  };

  const handleActivate = async () => {
    if (selectedUser) {
      await dispatch(activateUser(selectedUser._id));
    }
    handleCloseMenu();
  };

  const handleOpenDeleteDialog = () => {
    setOpenDeleteDialog(true);
    handleCloseMenu();
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
  };

  const handleDelete = async () => {
    if (selectedUser) {
      await dispatch(deleteUser(selectedUser._id));
      handleCloseDeleteDialog();
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getRoleLabel = (role) => {
    const roles = {
      admin: 'Administrateur',
      manager: 'Gestionnaire',
      landlord: 'Propriétaire',
      tenant: 'Locataire',
      accountant: 'Comptable',
    };
    return roles[role] || role;
  };

  const getRoleColor = (role) => {
    const colors = {
      admin: 'error',
      manager: 'warning',
      landlord: 'info',
      tenant: 'success',
      accountant: 'secondary',
    };
    return colors[role] || 'default';
  };

  const getStatusLabel = (status) => {
    const statuses = {
      active: 'Actif',
      suspended: 'Suspendu',
      pending: 'En attente',
    };
    return statuses[status] || status;
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'success',
      suspended: 'error',
      pending: 'warning',
    };
    return colors[status] || 'default';
  };

  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
  };

  const canModifyUser = (user) => {
    // Prevent modifying self
    if (currentLoggedUser && user._id === currentLoggedUser._id) return false;
    // Admin can modify anyone
    if (currentLoggedUser?.role === 'admin') return true;
    // Manager can only modify tenants
    if (currentLoggedUser?.role === 'manager' && user.role === 'tenant') return true;
    return false;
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
          <Avatar sx={{ 
            bgcolor: alpha(theme.palette.primary.main, 0.1), 
            color: 'primary.main', 
            width: { xs: 40, sm: 48 }, 
            height: { xs: 40, sm: 48 } 
          }}>
            <PeopleIcon sx={{ fontSize: { xs: 24, sm: 28 } }} />
          </Avatar>
          <Box>
            <Typography 
              variant="h4" 
              fontWeight="bold"
              sx={{
                fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' },
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              👥 Gestion des Utilisateurs
            </Typography>
            {isMobile && (
              <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{ fontSize: '0.75rem', mt: 0.5 }}
              >
                {pagination.total} utilisateur{pagination.total > 1 ? 's' : ''}
              </Typography>
            )}
          </Box>
        </Box>
        {can.createUser && (
          <Button 
            variant="contained" 
            startIcon={!isMobile && <AddIcon />} 
            onClick={() => handleOpenModal()}
            size={isMobile ? 'small' : 'medium'}
            fullWidth={isMobile}
            sx={{
              borderRadius: 2,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
              fontSize: { xs: '0.875rem', sm: '0.875rem' },
              '&:hover': {
                background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)',
                boxShadow: '0 6px 20px rgba(102, 126, 234, 0.5)',
              },
            }}
          >
            {isMobile ? 'Nouvel utilisateur' : 'Nouvel Utilisateur'}
          </Button>
        )}
      </Box>

      {/* Alerts */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ 
            mb: { xs: 2, sm: 3 },
            fontSize: { xs: '0.8125rem', sm: '0.875rem' }
          }} 
          onClose={() => {}}
        >
          {error}
        </Alert>
      )}
      {successMessage && (
        <Alert 
          severity="success" 
          sx={{ 
            mb: { xs: 2, sm: 3 },
            fontSize: { xs: '0.8125rem', sm: '0.875rem' }
          }}
        >
          {successMessage}
        </Alert>
      )}

      {/* Filters */}
      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: { xs: 2, sm: 3 }, borderRadius: 3 }}>
        <Grid container spacing={{ xs: 1.5, sm: 2 }} alignItems="center">
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              sx={{
                '& .MuiInputBase-input': {
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: { xs: 18, sm: 20 } }} />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid size={{ xs: 6, sm: 3, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Rôle
              </InputLabel>
              <Select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                label="Rôle"
                startAdornment={<FilterIcon sx={{ mr: 1, color: 'action.active', fontSize: { xs: 18, sm: 20 } }} />}
                sx={{
                  '& .MuiSelect-select': {
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }
                }}
              >
                <MenuItem value="">Tous les rôles</MenuItem>
                <MenuItem value="admin" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Administrateur</MenuItem>
                <MenuItem value="manager" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Gestionnaire</MenuItem>
                <MenuItem value="landlord" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Propriétaire</MenuItem>
                <MenuItem value="tenant" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Locataire</MenuItem>
                <MenuItem value="accountant" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Comptable</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 6, sm: 3, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Statut
              </InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Statut"
                startAdornment={<FilterIcon sx={{ mr: 1, color: 'action.active', fontSize: { xs: 18, sm: 20 } }} />}
                sx={{
                  '& .MuiSelect-select': {
                    fontSize: { xs: '0.875rem', sm: '1rem' }
                  }
                }}
              >
                <MenuItem value="">Tous les statuts</MenuItem>
                <MenuItem value="active" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Actif</MenuItem>
                <MenuItem value="suspended" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Suspendu</MenuItem>
                <MenuItem value="pending" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>En attente</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <Button
              fullWidth
              variant="outlined"
              size="small"
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
              onClick={() => {
                setSearchTerm('');
                setRoleFilter('');
                setStatusFilter('');
              }}
            >
              Réinitialiser
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Table / Cards */}
      {isMobile ? (
        // Mobile Card Layout
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
              <CircularProgress size={32} />
            </Box>
          ) : users.length === 0 ? (
            <Paper sx={{ p: 3, textAlign: 'center', borderRadius: 3 }}>
              <Typography color="text.secondary" sx={{ fontSize: '0.875rem' }}>
                Aucun utilisateur trouvé
              </Typography>
            </Paper>
          ) : (
            users.map((user) => (
              <Card 
                key={user._id}
                sx={{ 
                  borderRadius: 2,
                  transition: 'all 0.2s ease',
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                  '&:active': {
                    transform: 'scale(0.98)',
                    boxShadow: `0 4px 15px ${alpha(theme.palette.primary.main, 0.12)}`,
                  },
                }}
              >
                <CardContent sx={{ p: 1.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flex: 1, minWidth: 0 }}>
                      <Avatar 
                        sx={{ 
                          bgcolor: alpha(theme.palette.primary.main, 0.1),
                          color: theme.palette.primary.main,
                          width: 40,
                          height: 40,
                          fontSize: '0.95rem',
                          fontWeight: 'bold',
                          flexShrink: 0,
                        }}
                      >
                        {getInitials(user.firstName, user.lastName)}
                      </Avatar>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                          <Typography 
                            variant="h6" 
                            fontWeight="bold"
                            sx={{ 
                              fontSize: '0.95rem',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {user.firstName} {user.lastName}
                          </Typography>
                          {currentLoggedUser?._id === user._id && (
                            <Chip 
                              label="Vous" 
                              size="small" 
                              color="primary"
                              sx={{ 
                                height: 18,
                                fontSize: '0.65rem',
                                '& .MuiChip-label': { px: 0.75, py: 0 }
                              }}
                            />
                          )}
                        </Box>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ 
                            fontSize: '0.75rem',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {user.email}
                        </Typography>
                      </Box>
                    </Box>
                    {canModifyUser(user) && (
                      <IconButton
                        size="small"
                        onClick={(e) => handleOpenMenu(e, user)}
                        sx={{ p: 0.5, ml: 0.5 }}
                      >
                        <MoreVertIcon sx={{ fontSize: 18 }} />
                      </IconButton>
                    )}
                  </Box>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 1.25 }}>
                    <Chip
                      label={getRoleLabel(user.role)}
                      color={getRoleColor(user.role)}
                      size="small"
                      sx={{ 
                        height: 20,
                        fontSize: '0.65rem',
                        fontWeight: 500,
                        '& .MuiChip-label': { px: 1, py: 0 }
                      }}
                    />
                    <Chip
                      label={getStatusLabel(user.status)}
                      color={getStatusColor(user.status)}
                      size="small"
                      sx={{ 
                        height: 20,
                        fontSize: '0.65rem',
                        '& .MuiChip-label': { px: 1, py: 0 }
                      }}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                    <Typography 
                      variant="body2" 
                      color="text.secondary"
                      sx={{ fontSize: '0.7rem' }}
                    >
                      📞 {user.phone || 'Non renseigné'}
                    </Typography>
                    <Typography 
                      variant="body2" 
                      color="text.secondary"
                      sx={{ fontSize: '0.7rem' }}
                    >
                      Connexion: {user.lastLogin
                        ? new Date(user.lastLogin).toLocaleDateString('fr-FR')
                        : 'Jamais'}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            ))
          )}
          <Paper sx={{ mt: 1, borderRadius: 2 }}>
            <TablePagination
              component="div"
              count={pagination.total}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelRowsPerPage="Par page:"
              labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
              sx={{
                '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                  fontSize: '0.75rem',
                },
                '& .MuiTablePagination-select': {
                  fontSize: '0.75rem',
                },
              }}
            />
          </Paper>
        </Box>
      ) : (
        // Desktop Table Layout
        <TableContainer component={Paper} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                <TableCell><strong>Utilisateur</strong></TableCell>
                <TableCell><strong>Email</strong></TableCell>
                <TableCell><strong>Téléphone</strong></TableCell>
                <TableCell><strong>Rôle</strong></TableCell>
                <TableCell><strong>Statut</strong></TableCell>
                <TableCell><strong>Dernière Connexion</strong></TableCell>
                <TableCell align="right"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                    <Typography color="text.secondary">Aucun utilisateur trouvé</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow 
                    key={user._id} 
                    hover
                    sx={{
                      '&:hover': {
                        bgcolor: alpha(theme.palette.primary.main, 0.04),
                      },
                    }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main' }}>
                          {getInitials(user.firstName, user.lastName)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {user.firstName} {user.lastName}
                          </Typography>
                          {currentLoggedUser?._id === user._id && (
                            <Chip label="Vous" size="small" color="primary" sx={{ mt: 0.5 }} />
                          )}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.phone}</TableCell>
                    <TableCell>
                      <Chip label={getRoleLabel(user.role)} size="small" color={getRoleColor(user.role)} />
                    </TableCell>
                    <TableCell>
                      <Chip label={getStatusLabel(user.status)} size="small" color={getStatusColor(user.status)} />
                    </TableCell>
                    <TableCell>
                      {user.lastLogin
                        ? new Date(user.lastLogin).toLocaleDateString('fr-FR')
                        : 'Jamais connecté'}
                    </TableCell>
                    <TableCell align="right">
                      {canModifyUser(user) && (
                        <IconButton size="small" onClick={(e) => handleOpenMenu(e, user)}>
                          <MoreVertIcon />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={pagination.total}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Lignes par page:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
          />
        </TableContainer>
      )}

      {/* Actions Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleCloseMenu}>
        {can.editUser ? (
          <MenuItem onClick={handleEdit} sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
            <EditIcon sx={{ mr: 1, fontSize: { xs: 18, sm: 20 } }} />
            Modifier
          </MenuItem>
        ) : null}
        {can.suspendUser && selectedUser?.status === 'active' ? (
          <MenuItem onClick={handleSuspend} sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
            <BlockIcon sx={{ mr: 1, fontSize: { xs: 18, sm: 20 } }} />
            Suspendre
          </MenuItem>
        ) : null}
        {can.suspendUser && selectedUser?.status !== 'active' ? (
          <MenuItem onClick={handleActivate} sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
            <CheckCircleIcon sx={{ mr: 1, fontSize: { xs: 18, sm: 20 } }} />
            Activer
          </MenuItem>
        ) : null}
        {can.deleteUser && (isAdmin || selectedUser?.role !== 'admin') ? (
          <MenuItem onClick={handleOpenDeleteDialog} sx={{ color: 'error.main', fontSize: { xs: '0.875rem', sm: '1rem' } }}>
            <DeleteIcon sx={{ mr: 1, fontSize: { xs: 18, sm: 20 } }} />
            Supprimer
          </MenuItem>
        ) : null}
      </Menu>

      {/* Create/Edit Modal */}
      <Dialog 
        open={openModal} 
        onClose={handleCloseModal} 
        maxWidth="md" 
        fullWidth
        fullScreen={isMobile}
      >
        <form onSubmit={handleSubmit}>
          <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
            {selectedUser ? 'Modifier l\'Utilisateur' : 'Nouvel Utilisateur'}
          </DialogTitle>
          <DialogContent sx={{ pt: { xs: 2, sm: 3 } }}>
            <Grid container spacing={{ xs: 2, sm: 2.5 }} sx={{ mt: 0.5 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Prénom"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  error={Boolean(formErrors.firstName)}
                  helperText={formErrors.firstName}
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
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Nom"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  error={Boolean(formErrors.lastName)}
                  helperText={formErrors.lastName}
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
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  error={Boolean(formErrors.email)}
                  helperText={formErrors.email}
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
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Téléphone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  error={Boolean(formErrors.phone)}
                  helperText={formErrors.phone}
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
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={selectedUser ? 'Nouveau Mot de Passe (optionnel)' : 'Mot de Passe'}
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  error={Boolean(formErrors.password)}
                  helperText={formErrors.password || (selectedUser ? 'Laissez vide pour ne pas changer' : '')}
                  required={!selectedUser}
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
                <FormControl fullWidth required size={isMobile ? 'small' : 'medium'}>
                  <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    Rôle
                  </InputLabel>
                  <Select 
                    name="role" 
                    value={formData.role} 
                    onChange={handleChange} 
                    label="Rôle"
                    sx={{
                      '& .MuiSelect-select': {
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      }
                    }}
                  >
                    <MenuItem value="admin" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Administrateur</MenuItem>
                    <MenuItem value="manager" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Gestionnaire</MenuItem>
                    <MenuItem value="landlord" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Propriétaire</MenuItem>
                    <MenuItem value="tenant" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Locataire</MenuItem>
                    <MenuItem value="accountant" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Comptable</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControl fullWidth required size={isMobile ? 'small' : 'medium'}>
                  <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    Statut
                  </InputLabel>
                  <Select 
                    name="status" 
                    value={formData.status} 
                    onChange={handleChange} 
                    label="Statut"
                    sx={{
                      '& .MuiSelect-select': {
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      }
                    }}
                  >
                    <MenuItem value="active" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Actif</MenuItem>
                    <MenuItem value="suspended" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Suspendu</MenuItem>
                    <MenuItem value="pending" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>En attente</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: { xs: 2, sm: 2.5 }, gap: 1 }}>
            <Button 
              onClick={handleCloseModal}
              size={isMobile ? 'small' : 'medium'}
              sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
            >
              Annuler
            </Button>
            <Button 
              type="submit" 
              variant="contained" 
              disabled={isLoading}
              size={isMobile ? 'small' : 'medium'}
              sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
            >
              {isLoading ? <CircularProgress size={20} /> : selectedUser ? 'Mettre à jour' : 'Créer'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={openDeleteDialog} 
        onClose={handleCloseDeleteDialog}
        fullScreen={isMobile}
      >
        <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
          Confirmer la Suppression
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
            Êtes-vous sûr de vouloir supprimer l'utilisateur{' '}
            <strong>
              {selectedUser?.firstName} {selectedUser?.lastName}
            </strong>
            ? Cette action est irréversible.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: { xs: 2, sm: 2.5 }, gap: 1 }}>
          <Button 
            onClick={handleCloseDeleteDialog}
            size={isMobile ? 'small' : 'medium'}
            sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
          >
            Annuler
          </Button>
          <Button 
            onClick={handleDelete} 
            color="error" 
            variant="contained" 
            disabled={isLoading}
            size={isMobile ? 'small' : 'medium'}
            sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
          >
            {isLoading ? <CircularProgress size={20} /> : 'Supprimer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Users;
