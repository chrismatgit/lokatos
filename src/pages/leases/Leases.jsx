import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Menu,
  TablePagination,
  Card,
  CardContent,
  Grid,
  Tooltip,
  Snackbar,
  Alert,
  Avatar,
  alpha,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  Description as DescriptionIcon,
  Refresh as RefreshIcon,
  Close as CloseIcon,
  Assignment as AssignmentIcon,
  CalendarMonth as CalendarIcon,
  Person as PersonIcon,
  Home as HomeIcon,
  AttachMoney as MoneyIcon,
  Warning as WarningIcon,
} from '@mui/icons-material';
import { fetchLeases, createLease, updateLease, terminateLease, renewLease } from '../../redux/slices/leaseSlice';
import { fetchBuildings } from '../../redux/slices/buildingSlice';
import { fetchAllUnits } from '../../redux/slices/unitSlice';
import { fetchAllTenants } from '../../redux/slices/tenantSlice';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';
import LeaseModal from '../../components/modals/LeaseModal';
import RenewLeaseModal from '../../components/modals/RenewLeaseModal';
import TerminateLeaseModal from '../../components/modals/TerminateLeaseModal';
import { usePermissions } from '../../hooks/usePermissions';

const Leases = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { leases, isLoading, pagination } = useSelector((state) => state.leases);
  const { can } = usePermissions();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedLease, setSelectedLease] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [renewModalOpen, setRenewModalOpen] = useState(false);
  const [terminateModalOpen, setTerminateModalOpen] = useState(false);
  const [editingLease, setEditingLease] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Fetch leases when page, rowsPerPage, or filters change
  useEffect(() => {
    const params = {
      page: page + 1,
      limit: rowsPerPage,
    };
    if (statusFilter !== 'all') params.status = statusFilter;
    dispatch(fetchLeases(params));
  }, [dispatch, page, rowsPerPage, statusFilter]);

  // Fetch related data once on mount
  useEffect(() => {
    dispatch(fetchBuildings());
    dispatch(fetchAllUnits());
    dispatch(fetchAllTenants());
  }, [dispatch]);

  // Handle status filter change with page reset
  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(0);
  };

  // Total count for pagination
  const totalCount = pagination?.total || leases.length;

  // Use real leases data from the API
  const displayLeases = leases;

  const handleMenuOpen = (event, lease) => {
    setAnchorEl(event.currentTarget);
    setSelectedLease(lease);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDelete = () => {
    setDeleteModalOpen(true);
    handleMenuClose();
  };

  const confirmDelete = async () => {
    if (selectedLease) {
      setDeleting(true);
      try {
        // TODO: Implement delete lease endpoint
        // await dispatch(deleteLease(selectedLease._id));
        setDeleteModalOpen(false);
        setSelectedLease(null);
      } finally {
        setDeleting(false);
      }
    }
  };

  const handleOpenModal = (lease = null) => {
    setEditingLease(lease);
    setModalOpen(true);
    handleMenuClose();
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingLease(null);
  };

  const handleSubmitLease = async (leaseData) => {
    try {
      if (editingLease) {
        await dispatch(updateLease({ id: editingLease._id, data: leaseData })).unwrap();
        setSnackbar({ open: true, message: 'Contrat modifié avec succès', severity: 'success' });
      } else {
        await dispatch(createLease(leaseData)).unwrap();
        setSnackbar({ open: true, message: 'Contrat créé avec succès', severity: 'success' });
      }
      handleCloseModal();
      dispatch(fetchLeases());
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error?.message || error || 'Une erreur est survenue', 
        severity: 'error' 
      });
      // Re-throw to let modal handle field-specific errors
      throw error;
    }
  };

  const handleViewDetails = (leaseId) => {
    // Only navigate if it's a real MongoDB ID (24 characters)
    if (leaseId && leaseId.length === 24) {
      navigate(`/leases/${leaseId}`);
    } else {
      // For mock data, show an alert
      alert('Cette fonctionnalité n\'est disponible que pour les contrats réels. Les données affichées sont des exemples.');
    }
  };

  const handleOpenRenewModal = () => {
    setRenewModalOpen(true);
    handleMenuClose();
  };

  const handleCloseRenewModal = () => {
    setRenewModalOpen(false);
  };

  const handleSubmitRenew = async (renewData) => {
    try {
      if (selectedLease) {
        await dispatch(renewLease({ id: selectedLease._id, data: renewData })).unwrap();
        setSnackbar({ open: true, message: 'Contrat renouvelé avec succès', severity: 'success' });
        handleCloseRenewModal();
        setSelectedLease(null);
        dispatch(fetchLeases());
      }
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error?.message || error || 'Erreur lors du renouvellement', 
        severity: 'error' 
      });
    }
  };

  const handleOpenTerminateModal = () => {
    setTerminateModalOpen(true);
    handleMenuClose();
  };

  const handleCloseTerminateModal = () => {
    setTerminateModalOpen(false);
  };

  const handleSubmitTerminate = async (reason) => {
    try {
      if (selectedLease) {
        await dispatch(terminateLease({ id: selectedLease._id, reason })).unwrap();
        setSnackbar({ open: true, message: 'Contrat résilié avec succès', severity: 'success' });
        handleCloseTerminateModal();
        setSelectedLease(null);
        dispatch(fetchLeases());
      }
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error?.message || error || 'Erreur lors de la résiliation', 
        severity: 'error' 
      });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'pending':
        return 'warning';
      case 'ended':
        return 'default';
      case 'terminated':
        return 'error';
      case 'renewed':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active':
        return 'Actif';
      case 'pending':
        return 'En attente';
      case 'ended':
        return 'Terminé';
      case 'terminated':
        return 'Résilié';
      case 'renewed':
        return 'Renouvelé';
      default:
        return status;
    }
  };

  const getDepositStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'partially_paid':
        return 'info';
      case 'refunded':
        return 'default';
      default:
        return 'default';
    }
  };

  const getDepositStatusLabel = (status) => {
    switch (status) {
      case 'paid':
        return 'Payé';
      case 'pending':
        return 'En attente';
            case 'partially_paid':
        return 'Partiellement payé';
      case 'refunded':
        return 'Remboursé';
      default:
        return status;
    }
  };

  // No client-side filtering - backend handles status filter
  // displayLeases already contains filtered/paginated results

  // Statistics
  const stats = {
    total: displayLeases.length,
    active: displayLeases.filter((l) => l.status === 'active').length,
    expiring: displayLeases.filter((l) => l.isExpiringSoon && l.status === 'active').length,
    pending: displayLeases.filter((l) => l.status === 'pending').length,
  };

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: { xs: 'flex-start', sm: 'center' },
        flexDirection: { xs: 'column', sm: 'row' },
        gap: { xs: 2, sm: 0 },
        mb: { xs: 2, md: 3 },
      }}>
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
          📋 Contrats de location
        </Typography>
        {can.createLease && (
          <Button
            variant="contained"
            startIcon={!isMobile && <AddIcon />}
            onClick={() => handleOpenModal()}
            fullWidth={isMobile}
            sx={{
              py: { xs: 1.2, sm: 1 },
              borderRadius: 2,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)',
                boxShadow: '0 6px 20px rgba(102, 126, 234, 0.5)',
              },
            }}
          >
            {isMobile ? <><AddIcon sx={{ mr: 1 }} /> Nouveau contrat</> : 'Nouveau contrat'}
          </Button>
        )}
      </Box>

      {/* Statistics Cards */}
      <Box 
        sx={{ 
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(4, 1fr)'
          },
          gap: { xs: 1.5, sm: 2 },
          mb: { xs: 2, md: 3 }
        }}
      >
        <Card sx={{ 
          borderRadius: { xs: 2, md: 3 },
          transition: 'all 0.3s ease',
          '&:hover': { 
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 25px rgba(102, 126, 234, 0.2)',
          }
        }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography 
                    color="text.secondary" 
                    variant="body2"
                    sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                  >
                    Total des contrats
                  </Typography>
                  <Typography 
                    variant="h4" 
                    fontWeight="bold"
                    sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}
                  >
                    {stats.total}
                  </Typography>
                </Box>
                <Avatar sx={{ 
                  bgcolor: alpha(theme.palette.primary.main, 0.1), 
                  color: 'primary.main', 
                  width: { xs: 36, sm: 48 }, 
                  height: { xs: 36, sm: 48 },
                  flexShrink: 0,
                }}>
                  <AssignmentIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>

        <Card sx={{ 
          borderRadius: { xs: 2, md: 3 },
          transition: 'all 0.3s ease',
          '&:hover': { 
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 25px rgba(76, 175, 80, 0.2)',
          }
        }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography 
                    color="text.secondary" 
                    variant="body2"
                    sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                  >
                    Contrats actifs
                  </Typography>
                  <Typography 
                    variant="h4" 
                    fontWeight="bold" 
                    color="success.main"
                    sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}
                  >
                    {stats.active}
                  </Typography>
                </Box>
                <Avatar sx={{ 
                  bgcolor: alpha(theme.palette.success.main, 0.1), 
                  color: 'success.main', 
                  width: { xs: 36, sm: 48 }, 
                  height: { xs: 36, sm: 48 },
                  flexShrink: 0,
                }}>
                  <DescriptionIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>

        <Card sx={{ 
          borderRadius: { xs: 2, md: 3 },
          transition: 'all 0.3s ease',
          '&:hover': { 
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 25px rgba(255, 152, 0, 0.2)',
          }
        }}>
          <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography 
                  color="text.secondary" 
                  variant="body2"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Expirent bientôt
                </Typography>
                <Typography 
                  variant="h4" 
                  fontWeight="bold" 
                  color="warning.main"
                  sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}
                >
                  {stats.expiring}
                </Typography>
              </Box>
              <Avatar sx={{ 
                bgcolor: alpha(theme.palette.warning.main, 0.1), 
                color: 'warning.main', 
                width: { xs: 36, sm: 48 }, 
                height: { xs: 36, sm: 48 },
                flexShrink: 0,
              }}>
                <WarningIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
              </Avatar>
            </Box>
          </CardContent>
        </Card>

        <Card sx={{ 
          borderRadius: { xs: 2, md: 3 },
          transition: 'all 0.3s ease',
          '&:hover': { 
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 25px rgba(158, 158, 158, 0.2)',
          }
        }}>
          <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography 
                  color="text.secondary" 
                  variant="body2"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  En attente
                </Typography>
                <Typography 
                  variant="h4" 
                  fontWeight="bold"
                  sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}
                >
                  {stats.pending}
                </Typography>
              </Box>
              <Avatar sx={{ 
                bgcolor: alpha(theme.palette.grey[500], 0.1), 
                color: 'text.secondary', 
                width: { xs: 36, sm: 48 }, 
                height: { xs: 36, sm: 48 },
                flexShrink: 0,
              }}>
                <CalendarIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
              </Avatar>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: { xs: 2, md: 3 }, borderRadius: { xs: 2, md: 3 } }}>
        <Box sx={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: { xs: 1.5, sm: 2 },
          alignItems: 'center' 
        }}>
          <Box sx={{ flex: { xs: '1 1 100%', md: '1 1 calc(50% - 8px)' } }}>
            <TextField
              fullWidth
              size={isMobile ? 'small' : 'medium'}
              placeholder={isMobile ? "Rechercher..." : "Rechercher par locataire, unité ou immeuble..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
          <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 calc(58.33% - 8px)', md: '1 1 calc(33.33% - 10.67px)' } }}>
            <FormControl fullWidth size={isMobile ? 'small' : 'medium'}>
              <InputLabel>Statut</InputLabel>
              <Select
                value={statusFilter}
                onChange={handleStatusFilterChange}
                label="Statut"
              >
                <MenuItem value="all">Tous les statuts</MenuItem>
                <MenuItem value="active">Actif</MenuItem>
                <MenuItem value="pending">En attente</MenuItem>
                <MenuItem value="ended">Terminé</MenuItem>
                <MenuItem value="terminated">Résilié</MenuItem>
                <MenuItem value="renewed">Renouvelé</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box sx={{ flex: { xs: '1 1 100%', sm: '1 1 calc(41.67% - 8px)', md: '1 1 calc(16.67% - 10.67px)' } }}>
            <Button
              fullWidth
              variant="outlined"
              size={isMobile ? 'small' : 'medium'}
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
              }}
            >
              {isMobile ? 'Réinit.' : 'Réinitialiser'}
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Leases Table */}
      {isLoading ? (
        <Loader message="Chargement des contrats..." />
      ) : displayLeases.length === 0 ? (
        <EmptyState
          message={searchTerm || statusFilter !== 'all' ? "Aucun contrat trouvé" : "Aucun contrat disponible"}
          icon={<AssignmentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />}
          action={() => handleOpenModal()}
          actionLabel="Créer un contrat"
        />
      ) : isMobile ? (
        // Mobile Card Layout
        <>
          <Grid container spacing={2}>
            {displayLeases.map((lease) => (
                <Grid size={{ xs: 12 }} key={lease._id}>
                  <Card 
                    onClick={() => handleViewDetails(lease._id)}
                    sx={{ 
                      cursor: 'pointer',
                      borderRadius: 3,
                      transition: 'all 0.3s ease',
                      border: lease.isExpiringSoon && lease.status === 'active' 
                        ? `2px solid ${theme.palette.warning.main}`
                        : `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                      bgcolor: lease.isExpiringSoon && lease.status === 'active' 
                        ? alpha(theme.palette.warning.main, 0.05)
                        : 'background.paper',
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.15)}`,
                        borderColor: theme.palette.primary.main,
                      },
                    }}
                  >
                    <CardContent sx={{ p: 2.5 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar 
                            sx={{ 
                              bgcolor: alpha(theme.palette.primary.main, 0.1),
                              color: theme.palette.primary.main,
                              width: 48,
                              height: 48,
                            }}
                          >
                            <PersonIcon />
                          </Avatar>
                          <Box>
                            <Typography variant="h6" fontWeight="bold">
                              {lease.tenantId?.userId?.firstName} {lease.tenantId?.userId?.lastName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {lease.buildingId?.name} - {lease.unitId?.unitNumber}
                            </Typography>
                          </Box>
                        </Box>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMenuOpen(e, lease);
                          }}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </Box>

                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                        <Chip
                          label={getStatusLabel(lease.status)}
                          color={getStatusColor(lease.status)}
                          size="small"
                          sx={{ fontWeight: 500 }}
                        />
                        <Chip
                          label={getDepositStatusLabel(lease.depositStatus)}
                          color={getDepositStatusColor(lease.depositStatus)}
                          variant="outlined"
                          size="small"
                        />
                        {lease.isExpiringSoon && lease.status === 'active' && (
                          <Chip 
                            label="Expire bientôt" 
                            size="small" 
                            color="warning" 
                            icon={<WarningIcon />}
                          />
                        )}
                      </Box>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <MoneyIcon fontSize="small" color="success" />
                          <Typography variant="body1" fontWeight="bold" color="success.main">
                            ${lease.monthlyRentUSD || 0}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            /mois
                          </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          Dépôt: ${lease.depositAmount || 0}
                        </Typography>
                      </Box>

                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <CalendarIcon fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          {new Date(lease.startDate).toLocaleDateString('fr-FR')} → {new Date(lease.endDate).toLocaleDateString('fr-FR')} ({lease.durationMonths} mois)
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
          </Grid>
          <Paper sx={{ mt: 2, borderRadius: 2 }}>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={totalCount}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(e, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              labelRowsPerPage="Par page:"
              labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
            />
          </Paper>
        </>
      ) : (
        // Desktop Table Layout
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                  <TableCell><strong>Locataire</strong></TableCell>
                  <TableCell><strong>Propriété</strong></TableCell>
                  <TableCell><strong>Période</strong></TableCell>
                  <TableCell><strong>Loyer</strong></TableCell>
                  <TableCell><strong>Dépôt</strong></TableCell>
                  <TableCell><strong>Statut</strong></TableCell>
                  <TableCell align="right"><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {displayLeases.map((lease) => (
                    <TableRow 
                      key={lease._id}
                      onClick={() => handleViewDetails(lease._id)}
                      sx={{ 
                        backgroundColor: lease.isExpiringSoon && lease.status === 'active' 
                          ? alpha(theme.palette.warning.main, 0.08) 
                          : 'inherit',
                        cursor: 'pointer',
                        '&:hover': { 
                          backgroundColor: alpha(theme.palette.primary.main, 0.04),
                        }
                      }}
                    >
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          <PersonIcon fontSize="small" color="action" />
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {lease.tenantId?.userId?.firstName} {lease.tenantId?.userId?.lastName}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Box display="flex" alignItems="center" gap={0.5}>
                            <HomeIcon fontSize="small" color="action" />
                            <Typography variant="body2">
                              {lease.buildingId?.name}
                            </Typography>
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            Unité: {lease.unitId?.unitNumber}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            {new Date(lease.startDate).toLocaleDateString('fr-FR')}
                          </Typography>
                          <Typography variant="body2">
                            → {new Date(lease.endDate).toLocaleDateString('fr-FR')}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {lease.durationMonths} mois
                          </Typography>
                          {lease.isExpiringSoon && lease.status === 'active' && (
                            <Chip 
                              label="Expire bientôt" 
                              size="small" 
                              color="warning" 
                              icon={<WarningIcon />}
                              sx={{ mt: 0.5, display: 'block' }}
                            />
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <Typography variant="body2" fontWeight="bold" color="success.main">
                            ${lease.monthlyRentUSD || 0}
                          </Typography>
                        </Box>
                        <Typography variant="caption" color="text.secondary">
                          {lease.currency}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">
                            ${lease.depositAmount || 0}
                          </Typography>
                          <Chip
                            label={getDepositStatusLabel(lease.depositStatus)}
                            size="small"
                            color={getDepositStatusColor(lease.depositStatus)}
                            variant="outlined"
                          />
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusLabel(lease.status)}
                          color={getStatusColor(lease.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMenuOpen(e, lease);
                          }}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={totalCount}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            labelRowsPerPage="Lignes par page:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
          />
        </Paper>
      )}

      {/* Actions Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => { handleViewDetails(selectedLease?._id); handleMenuClose(); }}>
          <DescriptionIcon sx={{ mr: 1, fontSize: 20 }} />
          Voir détails
        </MenuItem>
        {selectedLease?.status === 'active' && can.editLease ? (
          <MenuItem onClick={() => handleOpenModal(selectedLease)}>
            <EditIcon sx={{ mr: 1, fontSize: 20 }} />
            Modifier
          </MenuItem>
        ) : null}
        {selectedLease?.status === 'active' && can.renewLease ? (
          <MenuItem onClick={handleOpenRenewModal}>
            <RefreshIcon sx={{ mr: 1, fontSize: 20 }} />
            Renouveler
          </MenuItem>
        ) : null}
        {selectedLease?.status === 'active' && can.terminateLease ? (
          <MenuItem onClick={handleOpenTerminateModal} sx={{ color: 'error.main' }}>
            <CloseIcon sx={{ mr: 1, fontSize: 20 }} />
            Résilier
          </MenuItem>
        ) : null}
        {(selectedLease?.status === 'pending' || selectedLease?.status === 'ended') && can.editLease ? (
          <MenuItem onClick={() => handleOpenModal(selectedLease)}>
            <EditIcon sx={{ mr: 1, fontSize: 20 }} />
            Modifier
          </MenuItem>
        ) : null}
        {(selectedLease?.status === 'pending' || selectedLease?.status === 'ended') && can.deleteLease ? (
          <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
            <DeleteIcon sx={{ mr: 1, fontSize: 20 }} />
            Supprimer
          </MenuItem>
        ) : null}
      </Menu>

      {/* Modals */}
      <ConfirmModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Supprimer le contrat"
        message={`Êtes-vous sûr de vouloir supprimer ce contrat? Cette action est irréversible.`}
        confirmText="Supprimer"
        confirmColor="error"
        loading={deleting}
      />

      <LeaseModal
        open={modalOpen}
        onClose={handleCloseModal}
        lease={editingLease}
        onSubmit={handleSubmitLease}
      />

      <RenewLeaseModal
        open={renewModalOpen}
        onClose={handleCloseRenewModal}
        lease={selectedLease}
        onSubmit={handleSubmitRenew}
      />

      <TerminateLeaseModal
        open={terminateModalOpen}
        onClose={handleCloseTerminateModal}
        lease={selectedLease}
        onSubmit={handleSubmitTerminate}
      />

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

export default Leases;
