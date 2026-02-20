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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Avatar,
  Menu,
  MenuItem,
  Pagination,
  Snackbar,
  Alert,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  People as PeopleIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Home as HomeIcon,
  Business as BusinessIcon,
  CalendarMonth as CalendarIcon,
  AttachMoney as AttachMoneyIcon,
} from '@mui/icons-material';
import { fetchTenants, createTenant, updateTenant, deleteTenant } from '../../redux/slices/tenantSlice';
import { fetchBuildings } from '../../redux/slices/buildingSlice';
import { fetchAllUnits } from '../../redux/slices/unitSlice';
import { createPayment } from '../../redux/slices/paymentSlice';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';
import TenantModal from '../../components/modals/TenantModal';
import PaymentModal from '../../components/modals/PaymentModal';
import { usePermissions } from '../../hooks/usePermissions';

const Tenants = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { tenants, isLoading, pagination } = useSelector((state) => state.tenants);
  const { can } = usePermissions();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Fetch tenants when page, rowsPerPage, or search changes
  useEffect(() => {
    const params = {
      page: page + 1,
      limit: rowsPerPage,
    };
    if (searchTerm) params.search = searchTerm;
    dispatch(fetchTenants(params));
  }, [dispatch, page, rowsPerPage, searchTerm]);

  // Fetch buildings and units once on mount
  useEffect(() => {
    dispatch(fetchBuildings());
    dispatch(fetchAllUnits());
  }, [dispatch]);

  // Handle search change with page reset
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(0);
  };

  // Total count for pagination
  const totalCount = pagination?.total || tenants.length;

  // Use real tenants data from the API
  const displayTenants = tenants;

  const handleMenuOpen = (event, tenant) => {
    setAnchorEl(event.currentTarget);
    setSelectedTenant(tenant);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDelete = () => {
    setDeleteModalOpen(true);
    handleMenuClose();
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await dispatch(deleteTenant(selectedTenant._id)).unwrap();
      setSnackbar({ open: true, message: 'Locataire supprimé avec succès', severity: 'success' });
      setDeleteModalOpen(false);
      setSelectedTenant(null);
      dispatch(fetchTenants());
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error || 'Erreur lors de la suppression', 
        severity: 'error' 
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleOpenModal = (tenant = null) => {
    setEditingTenant(tenant);
    setModalOpen(true);
    handleMenuClose();
  };

  const handleViewDetails = (id) => {
    // Only navigate if it's a real MongoDB ID (24 characters)
    if (id && id.length === 24) {
      navigate(`/tenants/${id}`);
    } else {
      // For mock data, show an alert
      alert('Cette fonctionnalité n\'est disponible que pour les locataires réels. Les données affichées sont des exemples.');
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingTenant(null);
  };

  const handleOpenPaymentModal = (tenant) => {
    setSelectedTenant(tenant);
    setPaymentModalOpen(true);
    handleMenuClose();
  };

  const handleClosePaymentModal = () => {
    setPaymentModalOpen(false);
    setSelectedTenant(null);
  };

  const handleSubmitPayment = async (paymentData) => {
    try {
      await dispatch(createPayment(paymentData)).unwrap();
      setSnackbar({ open: true, message: 'Paiement enregistré avec succès', severity: 'success' });
      handleClosePaymentModal();
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error?.message || 'Erreur lors de l\'enregistrement du paiement', 
        severity: 'error' 
      });
      throw error;
    }
  };

  const handleSubmitTenant = async (tenantData) => {
    try {
      if (editingTenant) {
        await dispatch(updateTenant({ id: editingTenant._id, data: tenantData })).unwrap();
        setSnackbar({ open: true, message: 'Locataire modifié avec succès', severity: 'success' });
      } else {
        await dispatch(createTenant(tenantData)).unwrap();
        setSnackbar({ open: true, message: 'Locataire créé avec succès', severity: 'success' });
      }
      handleCloseModal();
      dispatch(fetchTenants());
    } catch (error) {
      const message = error?.message || error || 'Une erreur est survenue';
      setSnackbar({ 
        open: true, 
        message, 
        severity: 'error' 
      });
      // Re-throw to let modal handle field-specific errors
      throw error;
    }
  };

  // No client-side filtering - backend handles search
  // displayTenants already contains filtered/paginated results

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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PeopleIcon sx={{ fontSize: { xs: 28, md: 32 }, color: 'primary.main' }} />
          <Typography 
            variant="h4" 
            fontWeight="bold"
            sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}
          >
            Locataires
          </Typography>
        </Box>
        {can.createTenant && (
          <Button
            variant="contained"
            startIcon={!isMobile && <AddIcon />}
            onClick={() => handleOpenModal()}
            fullWidth={isMobile}
            sx={{ py: { xs: 1.2, sm: 1 } }}
          >
            {isMobile ? <><AddIcon sx={{ mr: 1 }} /> Ajouter un locataire</> : 'Ajouter un locataire'}
          </Button>
        )}
      </Box>

      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: { xs: 2, md: 3 }, borderRadius: { xs: 2, md: 3 } }}>
        <TextField
          fullWidth
          size={isMobile ? 'small' : 'medium'}
          placeholder={isMobile ? "Rechercher..." : "Rechercher par nom, email, téléphone ou unité..."}
          value={searchTerm}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      {isLoading ? (
        <Loader message="Chargement des locataires..." />
      ) : displayTenants.length === 0 ? (
        <EmptyState
          message={searchTerm ? "Aucun locataire trouvé" : "Aucun locataire disponible"}
          icon={<PeopleIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />}
          action={() => {/* TODO: Open create modal */}}
          actionLabel="Ajouter un locataire"
        />
      ) : (
        <>
          {/* Mobile Card View */}
          {isMobile ? (
            <>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {displayTenants.map((tenant) => (
                      <Card
                        key={tenant._id}
                        elevation={0}
                        sx={{
                          borderRadius: 2,
                          border: '1px solid',
                          borderColor: 'divider',
                          transition: 'all 0.2s ease',
                          cursor: 'pointer',
                          '&:hover': {
                            borderColor: 'primary.main',
                            boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.12)}`,
                          },
                        }}
                        onClick={() => handleViewDetails(tenant._id)}
                      >
                        <CardContent sx={{ p: 1.5, pb: 1.5, '&:last-child': { pb: 1.5 } }}>
                          {/* Header with Avatar and Name */}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 1 }}>
                            <Avatar
                              src={tenant.userId?.avatar}
                              alt={`${tenant.userId?.firstName} ${tenant.userId?.lastName}`}
                              sx={{
                                width: 40,
                                height: 40,
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                color: 'primary.main',
                                fontWeight: 700,
                                flexShrink: 0,
                                fontSize: '0.95rem'
                              }}
                            >
                              {tenant.userId?.firstName?.[0]}{tenant.userId?.lastName?.[0]}
                            </Avatar>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                              <Typography 
                                variant="subtitle1" 
                                fontWeight={600} 
                                sx={{ 
                                  fontSize: '0.9rem',
                                  lineHeight: 1.3,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {tenant.userId?.firstName} {tenant.userId?.lastName}
                              </Typography>
                              <Box sx={{ display: 'flex', gap: 0.6, mt: 0.4, flexWrap: 'wrap' }}>
                                <Chip 
                                  label={tenant.unitId?.unitNumber || 'Non assigné'} 
                                  size="small" 
                                  color="primary" 
                                  variant="outlined"
                                  sx={{ 
                                    height: 20,
                                    fontSize: '0.65rem',
                                    '& .MuiChip-label': { px: 0.75 }
                                  }}
                                />
                                <Chip 
                                  label={tenant.buildingId?.name || 'N/A'} 
                                  size="small" 
                                  variant="outlined"
                                  sx={{ 
                                    height: 20,
                                    fontSize: '0.65rem',
                                    '& .MuiChip-label': { px: 0.75 }
                                  }}
                                />
                              </Box>
                            </Box>
                            <IconButton
                              size="small"
                              onClick={(e) => { e.stopPropagation(); handleMenuOpen(e, tenant); }}
                              sx={{ flexShrink: 0, p: 0.5 }}
                            >
                              <MoreVertIcon sx={{ fontSize: 20 }} />
                            </IconButton>
                          </Box>

                          {/* Contact Info */}
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.6 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                              <EmailIcon sx={{ fontSize: 14, color: 'text.secondary', flexShrink: 0 }} />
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
                                {tenant.userId?.email}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                              <PhoneIcon sx={{ fontSize: 14, color: 'text.secondary', flexShrink: 0 }} />
                              <Typography 
                                variant="body2" 
                                color="text.secondary"
                                sx={{ fontSize: '0.75rem' }}
                              >
                                {tenant.userId?.phone}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                              <CalendarIcon sx={{ fontSize: 14, color: 'text.secondary', flexShrink: 0 }} />
                              <Typography 
                                variant="body2" 
                                color="text.secondary"
                                sx={{ fontSize: '0.75rem' }}
                              >
                                Paiement le {tenant.rentDueDay} du mois
                              </Typography>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                  ))}
              </Box>
              
              {/* Mobile Pagination */}
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                <Pagination
                  count={Math.ceil(totalCount / rowsPerPage)}
                  page={page + 1}
                  onChange={(e, newPage) => setPage(newPage - 1)}
                  color="primary"
                  size="small"
                />
              </Box>
            </>
          ) : (
            /* Desktop Table View */
            <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell sx={{ fontWeight: 600 }}>Locataire</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Contact</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Unité</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Bâtiment</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Jour de paiement</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {displayTenants.map((tenant) => (
                        <TableRow 
                          key={tenant._id} 
                          hover
                          onClick={() => handleViewDetails(tenant._id)}
                          sx={{ 
                            cursor: 'pointer',
                            '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.04) },
                          }}
                        >
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Avatar
                                src={tenant.userId?.avatar}
                                alt={`${tenant.userId?.firstName} ${tenant.userId?.lastName}`}
                                sx={{
                                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                                  color: 'primary.main',
                                  fontWeight: 600,
                                }}
                              >
                                {tenant.userId?.firstName?.[0]}{tenant.userId?.lastName?.[0]}
                              </Avatar>
                              <Typography variant="body2" fontWeight={500}>
                                {tenant.userId?.firstName} {tenant.userId?.lastName}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                <EmailIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                                <Typography variant="body2" color="text.secondary">{tenant.userId?.email}</Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <PhoneIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                                <Typography variant="body2" color="text.secondary">{tenant.userId?.phone}</Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={tenant.unitId?.unitNumber || 'N/A'} 
                              size="small" 
                              color="primary" 
                              variant="outlined"
                              sx={{ fontWeight: 500 }}
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{tenant.buildingId?.name || 'N/A'}</Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">Le {tenant.rentDueDay} du mois</Typography>
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              onClick={(e) => { e.stopPropagation(); handleMenuOpen(e, tenant); }}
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
        </>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => { handleViewDetails(selectedTenant?._id); handleMenuClose(); }}>
          Voir détails
        </MenuItem>
        <MenuItem onClick={() => { handleViewDetails(selectedTenant?._id); handleMenuClose(); }}>
          Voir paiements
        </MenuItem>
        <MenuItem onClick={() => handleOpenPaymentModal(selectedTenant)}>
          <AttachMoneyIcon sx={{ mr: 1, fontSize: 20 }} />
          Ajouter paiement
        </MenuItem>
        {can.editTenant ? (
          <MenuItem onClick={() => handleOpenModal(selectedTenant)}>
            <EditIcon sx={{ mr: 1, fontSize: 20 }} />
            Modifier
          </MenuItem>
        ) : null}
        {can.deleteTenant ? (
          <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
            <DeleteIcon sx={{ mr: 1, fontSize: 20 }} />
            Supprimer
          </MenuItem>
        ) : null}
      </Menu>

      <ConfirmModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Supprimer le locataire"
        message={`Êtes-vous sûr de vouloir supprimer "${selectedTenant?.userId?.firstName} ${selectedTenant?.userId?.lastName}"? Cette action est irréversible.`}
        confirmText="Supprimer"
        confirmColor="error"
        loading={deleting}
      />

      <TenantModal
        open={modalOpen}
        onClose={handleCloseModal}
        tenant={editingTenant}
        onSubmit={handleSubmitTenant}
      />

      <PaymentModal
        open={paymentModalOpen}
        onClose={handleClosePaymentModal}
        onSubmit={handleSubmitPayment}
        tenant={selectedTenant}
      />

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

export default Tenants;
