import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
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
  InputAdornment,
  Card,
  CardContent,
  Avatar,
  alpha,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Build as BuildIcon,
  FilterList as FilterIcon,
  Person as PersonIcon,
  CheckCircle as CheckCircleIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import MaintenanceModal from '../../components/modals/MaintenanceModal';
import {
  fetchMaintenanceRequests,
  createMaintenanceRequest,
  updateMaintenanceRequest,
  deleteMaintenanceRequest,
  updateMaintenanceStatus,
  assignMaintenance,
  completeMaintenance,
  clearSuccessMessage,
} from '../../redux/slices/maintenanceSlice';
import { usePermissions } from '../../hooks/usePermissions';

const Maintenance = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { requests, isLoading, error, successMessage, pagination } = useSelector(
    (state) => state.maintenance
  );
  const { users } = useSelector((state) => state.users);
  const { settings } = useSelector((state) => state.settings);
  const { can } = usePermissions();

  // State
  const [openModal, setOpenModal] = useState(false);
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [openAssignModal, setOpenAssignModal] = useState(false);
  const [openCompleteModal, setOpenCompleteModal] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [statusData, setStatusData] = useState({
    status: '',
    notes: '',
  });

  const [assignData, setAssignData] = useState({
    assignedTo: '',
  });

  const [completeData, setCompleteData] = useState({
    cost: '',
    costCurrency: 'USD',
    completionNotes: '',
  });

  const loadRequests = useCallback(() => {
    const params = {
      page: page + 1,
      limit: rowsPerPage,
      search: searchTerm,
      status: statusFilter,
      priority: priorityFilter,
      category: categoryFilter,
    };
    dispatch(fetchMaintenanceRequests(params));
  }, [dispatch, page, rowsPerPage, searchTerm, statusFilter, priorityFilter, categoryFilter]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        dispatch(clearSuccessMessage());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, dispatch]);

  const handleOpenModal = (request = null) => {
    setSelectedRequest(request);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedRequest(null);
  };

  const handleSubmit = async (data) => {
    try {
      if (selectedRequest) {
        await dispatch(updateMaintenanceRequest({ id: selectedRequest._id, data })).unwrap();
        toast.success('Demande mise à jour avec succès');
      } else {
        await dispatch(createMaintenanceRequest(data)).unwrap();
        toast.success('Demande créée avec succès');
      }
      handleCloseModal();
      loadRequests();
    } catch (error) {
      toast.error(error?.message || 'Une erreur est survenue');
    }
  };

  const handleOpenMenu = (event, request) => {
    setAnchorEl(event.currentTarget);
    setSelectedRequest(request);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleEdit = () => {
    handleOpenModal(selectedRequest);
    handleCloseMenu();
  };

  const handleViewDetails = (id) => {
    if (id && id.length === 24) {
      navigate(`/maintenance/${id}`);
    } else {
      toast.info('Fonctionnalité disponible pour données réelles uniquement');
    }
  };

  const handleOpenStatusModal = () => {
    setStatusData({ status: selectedRequest.status, notes: '' });
    setOpenStatusModal(true);
    handleCloseMenu();
  };

  const handleCloseStatusModal = () => {
    setOpenStatusModal(false);
    setStatusData({ status: '', notes: '' });
  };

  const handleStatusSubmit = async () => {
    if (selectedRequest) {
      try {
        await dispatch(
          updateMaintenanceStatus({
            id: selectedRequest._id,
            status: statusData.status,
            notes: statusData.notes,
          })
        ).unwrap();
        toast.success('Statut mis à jour avec succès');
        handleCloseStatusModal();
        loadRequests();
      } catch (error) {
        toast.error(error?.message || 'Erreur lors de la mise à jour');
      }
    }
  };

  const handleOpenAssignModal = () => {
    setAssignData({ assignedTo: selectedRequest.assignedTo?._id || '' });
    setOpenAssignModal(true);
    handleCloseMenu();
  };

  const handleCloseAssignModal = () => {
    setOpenAssignModal(false);
    setAssignData({ assignedTo: '' });
  };

  const handleAssignSubmit = async () => {
    if (selectedRequest && assignData.assignedTo) {
      try {
        await dispatch(
          assignMaintenance({
            id: selectedRequest._id,
            assignedTo: assignData.assignedTo,
          })
        ).unwrap();
        toast.success('Assignation effectuée avec succès');
        handleCloseAssignModal();
        loadRequests();
      } catch (error) {
        toast.error(error?.message || 'Erreur lors de l\'assignation');
      }
    }
  };

  const handleOpenCompleteModal = () => {
    setCompleteData({ cost: '', costCurrency: 'USD', completionNotes: '' });
    setOpenCompleteModal(true);
    handleCloseMenu();
  };

  const handleCloseCompleteModal = () => {
    setOpenCompleteModal(false);
    setCompleteData({ cost: '', costCurrency: 'USD', completionNotes: '' });
  };

  const handleCompleteSubmit = async () => {
    if (selectedRequest) {
      try {
        await dispatch(
          completeMaintenance({
            id: selectedRequest._id,
            data: completeData,
          })
        ).unwrap();
        toast.success('Maintenance terminée avec succès');
        handleCloseCompleteModal();
        loadRequests();
      } catch (error) {
        toast.error(error?.message || 'Erreur lors de la finalisation');
      }
    }
  };

  const handleOpenDeleteDialog = () => {
    setOpenDeleteDialog(true);
    handleCloseMenu();
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
  };

  const handleDelete = async () => {
    if (selectedRequest) {
      try {
        await dispatch(deleteMaintenanceRequest(selectedRequest._id)).unwrap();
        toast.success('Demande supprimée avec succès');
        handleCloseDeleteDialog();
        loadRequests();
      } catch (error) {
        toast.error(error?.message || 'Erreur lors de la suppression');
      }
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getCategoryLabel = (category) => {
    const categories = {
      plumbing: 'Plomberie',
      electrical: 'Électricité',
      hvac: 'Climatisation',
      appliance: 'Électroménager',
      structural: 'Structure',
      pest: 'Nuisibles',
      cleaning: 'Nettoyage',
      other: 'Autre',
    };
    return categories[category] || category;
  };

  const getPriorityLabel = (priority) => {
    const priorities = {
      low: 'Faible',
      medium: 'Moyenne',
      high: 'Haute',
      urgent: 'Urgente',
    };
    return priorities[priority] || priority;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'default',
      medium: 'info',
      high: 'warning',
      urgent: 'error',
    };
    return colors[priority] || 'default';
  };

  const getStatusLabel = (status) => {
    const statuses = {
      submitted: 'Soumise',
      'in-progress': 'En cours',
      completed: 'Terminée',
      cancelled: 'Annulée',
      'on-hold': 'En attente',
    };
    return statuses[status] || status;
  };

  const getStatusColor = (status) => {
    const colors = {
      submitted: 'warning',
      'in-progress': 'info',
      completed: 'success',
      cancelled: 'error',
      'on-hold': 'default',
    };
    return colors[status] || 'default';
  };

  // Get maintenance categories from settings
  const maintenanceCategories = settings?.maintenanceCategories || [
    'plumbing',
    'electrical',
    'hvac',
    'appliance',
    'structural',
    'pest',
    'cleaning',
    'other',
  ];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main', width: 48, height: 48 }}>
            <BuildIcon sx={{ fontSize: 28 }} />
          </Avatar>
          <Typography 
            variant="h4" 
            fontWeight="bold"
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Demandes de Maintenance
          </Typography>
        </Box>
        {can.createMaintenance && (
          <Button 
            variant="contained" 
            startIcon={<AddIcon />} 
            onClick={() => handleOpenModal()}
            sx={{
              borderRadius: 2,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)',
                boxShadow: '0 6px 20px rgba(102, 126, 234, 0.5)',
              },
            }}
          >
            Nouvelle Demande
          </Button>
        )}
      </Box>

      {/* Alerts */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => {}}>
          {error}
        </Alert>
      )}
      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {successMessage}
        </Alert>
      )}

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Rechercher..."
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
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Statut</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Statut"
                startAdornment={<FilterIcon sx={{ mr: 1, color: 'action.active' }} />}
              >
                <MenuItem value="">Tous</MenuItem>
                <MenuItem value="submitted">Soumise</MenuItem>
                <MenuItem value="in-progress">En cours</MenuItem>
                <MenuItem value="completed">Terminée</MenuItem>
                <MenuItem value="on-hold">En attente</MenuItem>
                <MenuItem value="cancelled">Annulée</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Priorité</InputLabel>
              <Select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                label="Priorité"
                startAdornment={<FilterIcon sx={{ mr: 1, color: 'action.active' }} />}
              >
                <MenuItem value="">Toutes</MenuItem>
                <MenuItem value="low">Faible</MenuItem>
                <MenuItem value="medium">Moyenne</MenuItem>
                <MenuItem value="high">Haute</MenuItem>
                <MenuItem value="urgent">Urgente</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Catégorie</InputLabel>
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                label="Catégorie"
                startAdornment={<FilterIcon sx={{ mr: 1, color: 'action.active' }} />}
              >
                <MenuItem value="">Toutes</MenuItem>
                {maintenanceCategories.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {getCategoryLabel(cat)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('');
                setPriorityFilter('');
                setCategoryFilter('');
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
        <>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
              <CircularProgress />
            </Box>
          ) : requests.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
              <Typography color="text.secondary">Aucune demande trouvée</Typography>
            </Paper>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {requests.map((request) => (
                  <Card 
                    key={request._id}
                    onClick={() => handleViewDetails(request._id)}
                    sx={{ 
                      cursor: 'pointer',
                      borderRadius: 2,
                      transition: 'all 0.2s ease',
                      border: request.priority === 'urgent' 
                        ? `2px solid ${theme.palette.error.main}`
                        : `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                      bgcolor: request.priority === 'urgent' 
                        ? alpha(theme.palette.error.main, 0.03)
                        : 'background.paper',
                      '&:hover': {
                        transform: 'translateY(-1px)',
                        boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.12)}`,
                        borderColor: theme.palette.primary.main,
                      },
                    }}
                  >
                    <CardContent sx={{ p: 1.5, pb: 1.5, '&:last-child': { pb: 1.5 } }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flex: 1, minWidth: 0 }}>
                          <Avatar 
                            sx={{ 
                              bgcolor: alpha(theme.palette.warning.main, 0.1),
                              color: theme.palette.warning.main,
                              width: 40,
                              height: 40,
                              flexShrink: 0,
                            }}
                          >
                            <BuildIcon sx={{ fontSize: 20 }} />
                          </Avatar>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography 
                              variant="h6" 
                              fontWeight="bold" 
                              sx={{ 
                                lineHeight: 1.2,
                                fontSize: '0.95rem',
                                mb: 0.25,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {request.title}
                            </Typography>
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
                              {request.buildingId?.name} - {request.unitId?.unitNumber}
                            </Typography>
                          </Box>
                        </Box>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenMenu(e, request);
                          }}
                          sx={{ p: 0.5, ml: 0.75, flexShrink: 0 }}
                        >
                          <MoreVertIcon sx={{ fontSize: 20 }} />
                        </IconButton>
                      </Box>

                      <Typography 
                        variant="body2" 
                        color="text.secondary" 
                        sx={{ 
                          mb: 1,
                          fontSize: '0.75rem',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          lineHeight: 1.4,
                        }}
                      >
                        {request.description}
                      </Typography>

                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6, mb: 1 }}>
                        <Chip
                          label={getStatusLabel(request.status)}
                          color={getStatusColor(request.status)}
                          size="small"
                          sx={{ 
                            fontWeight: 500,
                            height: 20,
                            fontSize: '0.65rem',
                            '& .MuiChip-label': { px: 0.75 }
                          }}
                        />
                        <Chip
                          label={getPriorityLabel(request.priority)}
                          color={getPriorityColor(request.priority)}
                          size="small"
                          sx={{ 
                            height: 20,
                            fontSize: '0.65rem',
                            '& .MuiChip-label': { px: 0.75 }
                          }}
                        />
                        <Chip
                          label={getCategoryLabel(request.category)}
                          variant="outlined"
                          size="small"
                          sx={{ 
                            height: 20,
                            fontSize: '0.65rem',
                            '& .MuiChip-label': { px: 0.75 }
                          }}
                        />
                      </Box>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4, minWidth: 0, flex: 1 }}>
                          <PersonIcon sx={{ fontSize: 14, flexShrink: 0 }} color="action" />
                          <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ 
                              fontSize: '0.7rem',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {request.assignedTo 
                              ? `${request.assignedTo.firstName} ${request.assignedTo.lastName}`
                              : 'Non assigné'}
                          </Typography>
                        </Box>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ fontSize: '0.7rem', flexShrink: 0, ml: 1 }}
                        >
                          {new Date(request.requestedAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
              ))}
            </Box>
          )}
          <Paper sx={{ mt: 2, borderRadius: 2 }}>
            <TablePagination
              component="div"
              count={pagination.total}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              labelRowsPerPage="Par page:"
              labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
            />
          </Paper>
        </>
      ) : (
        // Desktop Table Layout
        <TableContainer component={Paper} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                <TableCell><strong>Titre</strong></TableCell>
                <TableCell><strong>Locataire</strong></TableCell>
                <TableCell><strong>Unité</strong></TableCell>
                <TableCell><strong>Catégorie</strong></TableCell>
                <TableCell><strong>Priorité</strong></TableCell>
                <TableCell><strong>Statut</strong></TableCell>
                <TableCell><strong>Assigné à</strong></TableCell>
                <TableCell><strong>Date</strong></TableCell>
                <TableCell align="right"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : requests.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 5 }}>
                    <Typography color="text.secondary">Aucune demande trouvée</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                requests.map((request) => (
                  <TableRow 
                    key={request._id} 
                    hover
                    onClick={() => handleViewDetails(request._id)}
                    sx={{ 
                      cursor: 'pointer',
                      bgcolor: request.priority === 'urgent' 
                        ? alpha(theme.palette.error.main, 0.05) 
                        : 'inherit',
                      '&:hover': {
                        bgcolor: alpha(theme.palette.primary.main, 0.04),
                      },
                    }}
                  >
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {request.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {request.description?.substring(0, 50)}...
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {request.tenantId?.userId?.firstName} {request.tenantId?.userId?.lastName}
                    </TableCell>
                    <TableCell>
                      {request.buildingId?.name} - {request.unitId?.unitNumber}
                    </TableCell>
                    <TableCell>
                      <Chip label={getCategoryLabel(request.category)} size="small" variant="outlined" />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getPriorityLabel(request.priority)}
                        size="small"
                        color={getPriorityColor(request.priority)}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getStatusLabel(request.status)}
                        size="small"
                        color={getStatusColor(request.status)}
                      />
                    </TableCell>
                    <TableCell>
                      {request.assignedTo ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <PersonIcon fontSize="small" />
                          <Typography variant="caption">
                            {request.assignedTo.firstName} {request.assignedTo.lastName}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          Non assigné
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {new Date(request.requestedAt).toLocaleDateString('fr-FR')}
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <IconButton size="small" onClick={(e) => handleOpenMenu(e, request)}>
                        <MoreVertIcon />
                      </IconButton>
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
        {can.editMaintenance ? (
          <MenuItem onClick={handleEdit}>
            <EditIcon sx={{ mr: 1 }} fontSize="small" />
            Modifier
          </MenuItem>
        ) : null}
        {can.editMaintenance ? (
          <MenuItem onClick={handleOpenStatusModal}>
            <PlayIcon sx={{ mr: 1 }} fontSize="small" />
            Changer Statut
          </MenuItem>
        ) : null}
        {can.assignMaintenance ? (
          <MenuItem onClick={handleOpenAssignModal}>
            <PersonIcon sx={{ mr: 1 }} fontSize="small" />
            Assigner
          </MenuItem>
        ) : null}
        {selectedRequest?.status === 'in-progress' && can.completeMaintenance ? (
          <MenuItem onClick={handleOpenCompleteModal}>
            <CheckCircleIcon sx={{ mr: 1 }} fontSize="small" />
            Terminer
          </MenuItem>
        ) : null}
        <MenuItem onClick={() => handleViewDetails(selectedRequest?._id)}>
          <SearchIcon sx={{ mr: 1 }} fontSize="small" />
          Voir Détails
        </MenuItem>
        {can.deleteMaintenance ? (
          <MenuItem onClick={handleOpenDeleteDialog} sx={{ color: 'error.main' }}>
            <DeleteIcon sx={{ mr: 1 }} fontSize="small" />
            Supprimer
          </MenuItem>
        ) : null}
      </Menu>

      {/* Create/Edit Modal */}
      <MaintenanceModal
        open={openModal}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
        initialData={selectedRequest}
      />

      {/* Status Update Modal */}
      <Dialog open={openStatusModal} onClose={handleCloseStatusModal} maxWidth="sm" fullWidth>
        <DialogTitle>Changer le Statut</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel>Nouveau Statut</InputLabel>
                <Select
                  value={statusData.status}
                  onChange={(e) => setStatusData({ ...statusData, status: e.target.value })}
                  label="Nouveau Statut"
                >
                  <MenuItem value="submitted">Soumise</MenuItem>
                  <MenuItem value="in-progress">En cours</MenuItem>
                  <MenuItem value="on-hold">En attente</MenuItem>
                  <MenuItem value="completed">Terminée</MenuItem>
                  <MenuItem value="cancelled">Annulée</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Notes"
                value={statusData.notes}
                onChange={(e) => setStatusData({ ...statusData, notes: e.target.value })}
                multiline
                rows={3}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseStatusModal}>Annuler</Button>
          <Button onClick={handleStatusSubmit} variant="contained" disabled={isLoading}>
            Mettre à jour
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign Modal */}
      <Dialog open={openAssignModal} onClose={handleCloseAssignModal} maxWidth="sm" fullWidth>
        <DialogTitle>Assigner la Maintenance</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12 }}>
              <FormControl fullWidth>
                <InputLabel>Assigner à</InputLabel>
                <Select
                  value={assignData.assignedTo}
                  onChange={(e) => setAssignData({ assignedTo: e.target.value })}
                  label="Assigner à"
                >
                  {users
                    .filter((user) => ['admin', 'manager'].includes(user.role))
                    .map((user) => (
                      <MenuItem key={user._id} value={user._id}>
                        {user.firstName} {user.lastName} ({user.role})
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseAssignModal}>Annuler</Button>
          <Button onClick={handleAssignSubmit} variant="contained" disabled={isLoading}>
            Assigner
          </Button>
        </DialogActions>
      </Dialog>

      {/* Complete Modal */}
      <Dialog open={openCompleteModal} onClose={handleCloseCompleteModal} maxWidth="sm" fullWidth>
        <DialogTitle>Terminer la Maintenance</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Coût"
                type="number"
                value={completeData.cost}
                onChange={(e) => setCompleteData({ ...completeData, cost: e.target.value })}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Devise</InputLabel>
                <Select
                  value={completeData.costCurrency}
                  onChange={(e) => setCompleteData({ ...completeData, costCurrency: e.target.value })}
                  label="Devise"
                >
                  <MenuItem value="USD">USD</MenuItem>
                  <MenuItem value="CDF">CDF</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Notes de finalisation"
                value={completeData.completionNotes}
                onChange={(e) =>
                  setCompleteData({ ...completeData, completionNotes: e.target.value })
                }
                multiline
                rows={3}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseCompleteModal}>Annuler</Button>
          <Button onClick={handleCompleteSubmit} variant="contained" disabled={isLoading}>
            Terminer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={handleCloseDeleteDialog}>
        <DialogTitle>Confirmer la Suppression</DialogTitle>
        <DialogContent>
          <Typography>
            Êtes-vous sûr de vouloir supprimer la demande <strong>{selectedRequest?.title}</strong>? Cette action est irréversible.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog}>Annuler</Button>
          <Button onClick={handleDelete} color="error" variant="contained" disabled={isLoading}>
            {isLoading ? <CircularProgress size={24} /> : 'Supprimer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Maintenance;
