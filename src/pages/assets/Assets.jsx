import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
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
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Menu,
  TablePagination,
  Card,
  CardContent,
  Snackbar,
  Alert,
  Avatar,
  alpha,
  useTheme,
  useMediaQuery,
  Divider,
  InputAdornment,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Inventory2 as AssetIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Home as HomeIcon,
  MeetingRoom as UnitIcon,
  Search as SearchIcon,
  Category as CategoryIcon,
  CheckCircle as GoodIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { toast } from 'react-hot-toast';
import {
  fetchAssets,
  createAsset,
  updateAsset,
  deleteAsset,
} from '../../redux/slices/assetSlice';
import { fetchBuildings } from '../../redux/slices/buildingSlice';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';
import AssetModal from '../../components/modals/AssetModal';
import { usePermissions } from '../../hooks/usePermissions';

const CATEGORY_LABELS = {
  furniture: 'Mobilier',
  appliance: 'Électroménager',
  electronics: 'Électronique',
  plumbing: 'Plomberie',
  electrical: 'Électricité',
  security: 'Sécurité',
  tools: 'Outils',
  other: 'Autre',
};

const CATEGORY_COLORS = {
  furniture: '#8b5cf6',
  appliance: '#3b82f6',
  electronics: '#6366f1',
  plumbing: '#14b8a6',
  electrical: '#f59e0b',
  security: '#ef4444',
  tools: '#10b981',
  other: '#6b7280',
};

const STATUS_LABELS = {
  good: 'Bon état',
  fair: 'Moyen',
  poor: 'Mauvais',
  damaged: 'Endommagé',
  out_of_service: 'Hors service',
};

const STATUS_COLORS = {
  good: 'success',
  fair: 'info',
  poor: 'warning',
  damaged: 'error',
  out_of_service: 'default',
};

const formatCurrency = (amount, currency = 'USD') => {
  if (amount == null) return '—';
  return currency === 'CDF'
    ? `${Number(amount).toLocaleString('fr-FR')} FC`
    : `$${Number(amount).toLocaleString('fr-FR')}`;
};

const Assets = () => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { assets, isLoading, pagination } = useSelector((state) => state.assets);
  const { buildings } = useSelector((state) => state.buildings);
  const { isAdmin, isManager } = usePermissions();

  const canManageAssets = isAdmin || isManager;

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [buildingFilter, setBuildingFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [saving, setSaving] = useState(false);

  // Delete state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [assetToDelete, setAssetToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Menu state
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState(null);

  // Snackbar
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const params = { page: page + 1, limit: rowsPerPage };
    if (categoryFilter !== 'all') params.category = categoryFilter;
    if (statusFilter !== 'all') params.status = statusFilter;
    if (buildingFilter !== 'all') params.buildingId = buildingFilter;
    if (searchQuery.trim()) params.search = searchQuery.trim();
    dispatch(fetchAssets(params));
  }, [dispatch, page, rowsPerPage, categoryFilter, statusFilter, buildingFilter, searchQuery]);

  useEffect(() => {
    if (!buildings?.length) dispatch(fetchBuildings({ limit: 100 }));
  }, [dispatch, buildings]);

  const handleMenuOpen = (event, asset) => {
    setMenuAnchor(event.currentTarget);
    setSelectedAsset(asset);
  };

  const handleMenuClose = () => {
    setMenuAnchor(null);
    setSelectedAsset(null);
  };

  const handleEdit = () => {
    setEditingAsset(selectedAsset);
    setModalOpen(true);
    handleMenuClose();
  };

  const handleDeleteClick = () => {
    setAssetToDelete(selectedAsset);
    setDeleteConfirmOpen(true);
    handleMenuClose();
  };

  const handleCreate = () => {
    setEditingAsset(null);
    setModalOpen(true);
  };

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      if (editingAsset) {
        await dispatch(updateAsset({ id: editingAsset._id, data: formData })).unwrap();
        toast.success('Actif mis à jour avec succès');
      } else {
        await dispatch(createAsset(formData)).unwrap();
        toast.success('Actif créé avec succès');
      }
      setModalOpen(false);
      setEditingAsset(null);
      // Refresh
      const params = { page: page + 1, limit: rowsPerPage };
      if (categoryFilter !== 'all') params.category = categoryFilter;
      if (statusFilter !== 'all') params.status = statusFilter;
      if (buildingFilter !== 'all') params.buildingId = buildingFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();
      dispatch(fetchAssets(params));
    } catch (error) {
      toast.error(error || 'Une erreur est survenue');
      throw error;
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!assetToDelete) return;
    setDeleting(true);
    try {
      await dispatch(deleteAsset(assetToDelete._id)).unwrap();
      toast.success('Actif supprimé avec succès');
      setDeleteConfirmOpen(false);
      setAssetToDelete(null);
    } catch (error) {
      toast.error(error || 'Erreur lors de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  const handlePageChange = (event, newPage) => setPage(newPage);
  const handleRowsPerPageChange = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleCategoryFilterChange = (e) => {
    setCategoryFilter(e.target.value);
    setPage(0);
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(0);
  };

  const handleBuildingFilterChange = (e) => {
    setBuildingFilter(e.target.value);
    setPage(0);
  };

  // Stats
  const totalAssets = pagination.total || assets?.length || 0;
  const goodAssets = assets?.filter(a => a.status === 'good').length || 0;
  const damagedAssets = assets?.filter(a => ['damaged', 'out_of_service'].includes(a.status)).length || 0;

  if (isLoading && !assets?.length) return <Loader />;

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AssetIcon sx={{ fontSize: { xs: 24, sm: 28 }, color: '#7B1FA2' }} />
            <Typography variant="h5" fontWeight={700} sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
              Gestion des Actifs
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            {totalAssets} actif{totalAssets !== 1 ? 's' : ''} enregistré{totalAssets !== 1 ? 's' : ''}
          </Typography>
        </Box>
        {canManageAssets && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
            sx={{
              borderRadius: 2,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              '&:hover': { background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4192 100%)' },
            }}
          >
            {isMobile ? 'Ajouter' : 'Nouvel actif'}
          </Button>
        )}
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 4, sm: 4 }}>
          <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <CardContent sx={{ textAlign: 'center', py: { xs: 1.5, sm: 2 } }}>
              <Avatar sx={{ bgcolor: alpha('#667eea', 0.1), mx: 'auto', mb: 1, width: { xs: 36, sm: 44 }, height: { xs: 36, sm: 44 } }}>
                <AssetIcon sx={{ color: '#667eea', fontSize: { xs: 18, sm: 22 } }} />
              </Avatar>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                Total
              </Typography>
              <Typography variant="h6" fontWeight={700} sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                {totalAssets}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 4, sm: 4 }}>
          <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <CardContent sx={{ textAlign: 'center', py: { xs: 1.5, sm: 2 } }}>
              <Avatar sx={{ bgcolor: alpha('#10b981', 0.1), mx: 'auto', mb: 1, width: { xs: 36, sm: 44 }, height: { xs: 36, sm: 44 } }}>
                <GoodIcon sx={{ color: '#10b981', fontSize: { xs: 18, sm: 22 } }} />
              </Avatar>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                Bon état
              </Typography>
              <Typography variant="h6" fontWeight={700} sx={{ fontSize: { xs: '1rem', sm: '1.25rem' }, color: '#10b981' }}>
                {goodAssets}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 4, sm: 4 }}>
          <Card elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <CardContent sx={{ textAlign: 'center', py: { xs: 1.5, sm: 2 } }}>
              <Avatar sx={{ bgcolor: alpha('#ef4444', 0.1), mx: 'auto', mb: 1, width: { xs: 36, sm: 44 }, height: { xs: 36, sm: 44 } }}>
                <ErrorIcon sx={{ color: '#ef4444', fontSize: { xs: 18, sm: 22 } }} />
              </Avatar>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                Endommagé / HS
              </Typography>
              <Typography variant="h6" fontWeight={700} sx={{ fontSize: { xs: '1rem', sm: '1.25rem' }, color: '#ef4444' }}>
                {damagedAssets}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            size="small"
            placeholder="Rechercher..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(0); }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 200 }}
          />
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Catégorie</InputLabel>
            <Select value={categoryFilter} onChange={handleCategoryFilterChange} label="Catégorie">
              <MenuItem value="all">Toutes</MenuItem>
              {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
                <MenuItem key={value} value={value}>{label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>État</InputLabel>
            <Select value={statusFilter} onChange={handleStatusFilterChange} label="État">
              <MenuItem value="all">Tous</MenuItem>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <MenuItem key={value} value={value}>{label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Bâtiment</InputLabel>
            <Select value={buildingFilter} onChange={handleBuildingFilterChange} label="Bâtiment">
              <MenuItem value="all">Tous</MenuItem>
              {buildings?.map((b) => (
                <MenuItem key={b._id} value={b._id}>{b.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* Content */}
      {assets?.length === 0 ? (
        <EmptyState
          icon={<AssetIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />}
          message="Aucun actif trouvé"
          action={canManageAssets ? handleCreate : null}
          actionLabel={canManageAssets ? 'Nouvel actif' : null}
        />
      ) : isMobile ? (
        /* Mobile Cards */
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {assets?.map((asset) => (
            <Card key={asset._id} elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box sx={{ display: 'flex', gap: 1.5, flex: 1 }}>
                    <Avatar
                      src={asset.image?.url}
                      variant="rounded"
                      sx={{ width: 48, height: 48, bgcolor: alpha(CATEGORY_COLORS[asset.category] || '#6b7280', 0.1) }}
                    >
                      <AssetIcon sx={{ color: CATEGORY_COLORS[asset.category] || '#6b7280' }} />
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="subtitle2" fontWeight={600} noWrap>
                        {asset.name}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                        <Chip
                          label={CATEGORY_LABELS[asset.category] || asset.category}
                          size="small"
                          sx={{
                            fontSize: '0.65rem',
                            bgcolor: alpha(CATEGORY_COLORS[asset.category] || '#6b7280', 0.1),
                            color: CATEGORY_COLORS[asset.category] || '#6b7280',
                            fontWeight: 600,
                          }}
                        />
                        <Chip
                          label={STATUS_LABELS[asset.status] || asset.status}
                          size="small"
                          color={STATUS_COLORS[asset.status] || 'default'}
                          sx={{ fontSize: '0.65rem' }}
                        />
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                        <HomeIcon sx={{ fontSize: 12 }} />
                        {asset.buildingId?.name || '—'}
                        {asset.unitId && (
                          <>
                            <UnitIcon sx={{ fontSize: 12, ml: 0.5 }} />
                            {asset.unitId.unitNumber}
                          </>
                        )}
                      </Typography>
                      {asset.purchasePrice != null && (
                        <Typography variant="caption" fontWeight={600} color="primary">
                          {formatCurrency(asset.purchasePrice, asset.currency)}
                          {asset.quantity > 1 && ` × ${asset.quantity}`}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                  {canManageAssets && (
                    <IconButton size="small" onClick={(e) => handleMenuOpen(e, asset)}>
                      <MoreVertIcon fontSize="small" />
                    </IconButton>
                  )}
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      ) : (
        /* Desktop Table */
        <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>Actif</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>Catégorie</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>État</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>Bâtiment</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>Unité</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>Marque</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>Qté</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>Prix</TableCell>
                  {canManageAssets && (
                    <TableCell align="center" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>Actions</TableCell>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {assets?.map((asset) => (
                  <TableRow key={asset._id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                          src={asset.image?.url}
                          variant="rounded"
                          sx={{
                            width: 40,
                            height: 40,
                            bgcolor: alpha(CATEGORY_COLORS[asset.category] || '#6b7280', 0.1),
                          }}
                        >
                          <AssetIcon sx={{ color: CATEGORY_COLORS[asset.category] || '#6b7280', fontSize: 20 }} />
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {asset.name}
                          </Typography>
                          {asset.serialNumber && (
                            <Typography variant="caption" color="text.secondary">
                              S/N: {asset.serialNumber}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={CATEGORY_LABELS[asset.category] || asset.category}
                        size="small"
                        sx={{
                          fontSize: '0.7rem',
                          bgcolor: alpha(CATEGORY_COLORS[asset.category] || '#6b7280', 0.1),
                          color: CATEGORY_COLORS[asset.category] || '#6b7280',
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={STATUS_LABELS[asset.status] || asset.status}
                        size="small"
                        color={STATUS_COLORS[asset.status] || 'default'}
                        sx={{ fontSize: '0.7rem' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                        {asset.buildingId?.name || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                        {asset.unitId?.unitNumber || 'Global'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                        {asset.brand || '—'}
                        {asset.model ? ` ${asset.model}` : ''}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={600}>
                        {asset.quantity}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={600} sx={{ fontSize: '0.8rem' }}>
                        {asset.purchasePrice != null ? formatCurrency(asset.purchasePrice, asset.currency) : '—'}
                      </Typography>
                    </TableCell>
                    {canManageAssets && (
                      <TableCell align="center">
                        <IconButton size="small" onClick={(e) => handleMenuOpen(e, asset)}>
                          <MoreVertIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={pagination.total || 0}
            page={page}
            onPageChange={handlePageChange}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleRowsPerPageChange}
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage="Lignes:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
          />
        </Paper>
      )}

      {/* Mobile Pagination */}
      {isMobile && assets?.length > 0 && (
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
          <TablePagination
            component="div"
            count={pagination.total || 0}
            page={page}
            onPageChange={handlePageChange}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleRowsPerPageChange}
            rowsPerPageOptions={[5, 10, 25]}
            labelRowsPerPage=""
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
            sx={{ '.MuiTablePagination-toolbar': { pl: 0 } }}
          />
        </Box>
      )}

      {/* Action Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem onClick={handleEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} /> Modifier
        </MenuItem>
        {isAdmin && (
          <MenuItem onClick={handleDeleteClick} sx={{ color: 'error.main' }}>
            <DeleteIcon fontSize="small" sx={{ mr: 1 }} /> Supprimer
          </MenuItem>
        )}
      </Menu>

      {/* Asset Modal */}
      <AssetModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditingAsset(null); }}
        onSubmit={handleSubmit}
        initialData={editingAsset}
        loading={saving}
      />

      {/* Delete Confirm */}
      <ConfirmModal
        open={deleteConfirmOpen}
        onClose={() => { setDeleteConfirmOpen(false); setAssetToDelete(null); }}
        onConfirm={handleDelete}
        title="Supprimer l'actif"
        message={`Voulez-vous vraiment supprimer "${assetToDelete?.name}" ? Cette action est irréversible.`}
        confirmText="Supprimer"
        loading={deleting}
      />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Assets;
