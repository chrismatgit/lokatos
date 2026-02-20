import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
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
  Grid,
  Card,
  CardContent,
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
  Apartment as ApartmentIcon,
  AttachMoney as MoneyIcon,
  Person as PersonIcon,
  Home as HomeIcon,
} from '@mui/icons-material';
import { fetchUnits, createUnit, updateUnit, deleteUnit } from '../../redux/slices/unitSlice';
import { fetchBuildings } from '../../redux/slices/buildingSlice';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';
import UnitModal from '../../components/modals/UnitModal';
import { usePermissions } from '../../hooks/usePermissions';

const Units = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { units, isLoading, pagination } = useSelector((state) => state.units);
  const { can } = usePermissions();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState(null);

  // Auto-open edit modal when navigated from UnitDetails
  useEffect(() => {
    if (location.state?.editUnit) {
      setEditingUnit(location.state.editUnit);
      setModalOpen(true);
      // Clear the state so refreshing doesn't re-open
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  // Fetch units when page, rowsPerPage, or filters change
  useEffect(() => {
    const params = {
      page: page + 1, // Backend uses 1-based pages
      limit: rowsPerPage,
    };
    if (searchTerm) params.search = searchTerm;
    if (statusFilter !== 'all') params.status = statusFilter;
    
    dispatch(fetchUnits(params));
  }, [dispatch, page, rowsPerPage, searchTerm, statusFilter]);

  // Fetch buildings once on mount
  useEffect(() => {
    dispatch(fetchBuildings());
  }, [dispatch]);

  // Handle search change with page reset
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPage(0);
  };

  // Handle status filter change with page reset
  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(0);
  };

  // Total count for pagination (use backend total or fallback to units length)
  const totalCount = pagination?.total || units.length;

  // Use units directly from backend (already filtered and paginated)
  const displayUnits = units;

  const handleMenuOpen = (event, unit) => {
    setAnchorEl(event.currentTarget);
    setSelectedUnit(unit);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDelete = () => {
    setDeleteModalOpen(true);
    handleMenuClose();
  };

  const confirmDelete = async () => {
    if (selectedUnit) {
      setDeleting(true);
      try {
        await dispatch(deleteUnit(selectedUnit._id));
        setDeleteModalOpen(false);
        setSelectedUnit(null);
      } finally {
        setDeleting(false);
      }
    }
  };

  const handleOpenModal = (unit = null) => {
    setEditingUnit(unit);
    setModalOpen(true);
    handleMenuClose();
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingUnit(null);
  };

  const handleSubmitUnit = async (unitData) => {
    if (editingUnit) {
      await dispatch(updateUnit({ id: editingUnit._id, data: unitData }));
    } else {
      await dispatch(createUnit(unitData));
    }
    handleCloseModal();
  };

  const handleViewDetails = (unitId) => {
    navigate(`/units/${unitId}`);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'occupied':
        return 'success';
      case 'vacant':
        return 'primary';
      case 'maintenance':
        return 'warning';
      case 'reserved':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'occupied':
        return 'Occupé';
      case 'vacant':
        return 'Vacant';
      case 'maintenance':
        return 'Maintenance';
      case 'reserved':
        return 'Réservé';
      default:
        return status;
    }
  };

  // No client-side filtering needed - backend handles search and filter
  // displayUnits already contains the filtered/paginated results from backend

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: { xs: 'flex-start', sm: 'center' },
        flexDirection: { xs: 'column', sm: 'row' },
        gap: { xs: 2, sm: 0 },
        mb: { xs: 2, md: 3 } 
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
          🏠 Unités
        </Typography>
        {can.createUnit && (
          <Button
            variant="contained"
            startIcon={!isMobile && <AddIcon />}
            onClick={() => handleOpenModal()}
            fullWidth={isMobile}
            sx={{
              borderRadius: 2,
              py: { xs: 1.2, sm: 1 },
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)',
                boxShadow: '0 6px 20px rgba(102, 126, 234, 0.5)',
              },
            }}
          >
            {isMobile ? <><AddIcon sx={{ mr: 1 }} /> Ajouter une unité</> : 'Ajouter une unité'}
          </Button>
        )}
      </Box>

      <Paper sx={{ 
        p: { xs: 1.5, sm: 2 }, 
        mb: { xs: 2, md: 3 }, 
        borderRadius: { xs: 2, md: 3 } 
      }}>
        <Box sx={{ 
          display: 'flex', 
          gap: { xs: 1.5, sm: 2 }, 
          flexDirection: { xs: 'column', sm: 'row' },
          flexWrap: 'wrap' 
        }}>
          <TextField
            sx={{ flex: 1, minWidth: { xs: '100%', sm: 250 } }}
            size={isMobile ? 'small' : 'medium'}
            placeholder="Rechercher..."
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
          <FormControl sx={{ minWidth: { xs: '100%', sm: 150 } }} size={isMobile ? 'small' : 'medium'}>
            <InputLabel>Statut</InputLabel>
            <Select
              value={statusFilter}
              label="Statut"
              onChange={handleStatusFilterChange}
            >
              <MenuItem value="all">Tous</MenuItem>
              <MenuItem value="occupied">Occupé</MenuItem>
              <MenuItem value="vacant">Vacant</MenuItem>
              <MenuItem value="maintenance">Maintenance</MenuItem>
              <MenuItem value="reserved">Réservé</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {isLoading ? (
        <Loader message="Chargement des unités..." />
      ) : displayUnits.length === 0 ? (
        <EmptyState
          message={searchTerm || statusFilter !== 'all' ? "Aucune unité trouvée" : "Aucune unité disponible"}
          icon={<ApartmentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />}
          action={() => {/* TODO: Open create modal */}}
          actionLabel="Ajouter une unité"
        />
      ) : isMobile ? (
        <>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {displayUnits.map((unit) => (
                  <Card 
                    key={unit._id}
                    onClick={() => handleViewDetails(unit._id)}
                    sx={{ 
                      cursor: 'pointer',
                      borderRadius: 2,
                      transition: 'all 0.2s ease',
                      border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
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
                              bgcolor: alpha(theme.palette.primary.main, 0.1),
                              color: theme.palette.primary.main,
                              width: 40,
                              height: 40,
                              flexShrink: 0,
                            }}
                          >
                            <HomeIcon sx={{ fontSize: 20 }} />
                          </Avatar>
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography 
                              variant="h6" 
                              fontWeight="bold"
                              sx={{ 
                                fontSize: '0.95rem',
                                lineHeight: 1.2,
                                mb: 0.25,
                              }}
                            >
                              {unit.unitNumber}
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
                              {unit.buildingId?.name}
                            </Typography>
                          </Box>
                        </Box>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMenuOpen(e, unit);
                          }}
                          sx={{ ml: 0.75, p: 0.5, flexShrink: 0 }}
                        >
                          <MoreVertIcon sx={{ fontSize: 20 }} />
                        </IconButton>
                      </Box>

                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6, mb: 1 }}>
                        <Chip
                          label={getStatusLabel(unit.status)}
                          color={getStatusColor(unit.status)}
                          size="small"
                          sx={{ 
                            fontWeight: 500,
                            height: 20,
                            fontSize: '0.65rem',
                            '& .MuiChip-label': { px: 0.75 }
                          }}
                        />
                        <Chip
                          label={unit.type}
                          variant="outlined"
                          size="small"
                          sx={{ 
                            height: 20,
                            fontSize: '0.65rem',
                            '& .MuiChip-label': { px: 0.75 }
                          }}
                        />
                      </Box>

                      <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        gap: 1,
                      }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
                          <MoneyIcon sx={{ fontSize: 16 }} color="success" />
                          <Typography 
                            variant="body1" 
                            fontWeight="bold" 
                            color="success.main"
                            sx={{ fontSize: '0.9rem' }}
                          >
                            ${unit.rentAmountUSD}
                          </Typography>
                          <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ fontSize: '0.7rem' }}
                          >
                            /mois
                          </Typography>
                        </Box>
                        {unit.currentTenant ? (
                          <Box sx={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: 0.4,
                            minWidth: 0,
                            flex: 1,
                          }}>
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
                              {unit.currentTenant.userId?.firstName} {unit.currentTenant.userId?.lastName}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ fontSize: '0.7rem' }}
                          >
                            Aucun locataire
                          </Typography>
                        )}
                      </Box>
                    </CardContent>
                  </Card>
              ))}
          </Box>
          <Paper sx={{ mt: { xs: 1.5, sm: 2 }, borderRadius: 2 }}>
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
              sx={{
                '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                  fontSize: { xs: '0.8rem', sm: '0.875rem' },
                },
              }}
            />
          </Paper>
        </>
      ) : (
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                  <TableCell><strong>Numéro</strong></TableCell>
                  <TableCell><strong>Bâtiment</strong></TableCell>
                  <TableCell><strong>Type</strong></TableCell>
                  <TableCell><strong>Loyer (USD)</strong></TableCell>
                  <TableCell><strong>Statut</strong></TableCell>
                  <TableCell><strong>Locataire</strong></TableCell>
                  <TableCell align="right"><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {displayUnits.map((unit) => (
                    <TableRow 
                      key={unit._id} 
                      hover
                      onClick={() => handleViewDetails(unit._id)}
                      sx={{ 
                        cursor: 'pointer',
                        '&:hover': {
                          bgcolor: alpha(theme.palette.primary.main, 0.04),
                        },
                      }}
                    >
                      <TableCell>
                        <Typography fontWeight="medium">{unit.unitNumber}</Typography>
                      </TableCell>
                      <TableCell>{unit.buildingId?.name}</TableCell>
                      <TableCell>
                        <Chip label={unit.type} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        <Typography fontWeight="bold" color="success.main">
                          ${unit.rentAmountUSD}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusLabel(unit.status)}
                          color={getStatusColor(unit.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {unit.currentTenant ? (
                          `${unit.currentTenant.userId?.firstName} ${unit.currentTenant.userId?.lastName}`
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            -
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMenuOpen(e, unit);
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

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => {/* TODO: View details */ handleMenuClose();}}>
          Voir détails
        </MenuItem>
        {can.editUnit ? (
          <MenuItem onClick={() => handleOpenModal(selectedUnit)}>
            <EditIcon sx={{ mr: 1, fontSize: 20 }} />
            Modifier
          </MenuItem>
        ) : null}
        {can.deleteUnit ? (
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
        title="Supprimer l'unité"
        message={`Êtes-vous sûr de vouloir supprimer l'unité "${selectedUnit?.unitNumber}"? Cette action est irréversible.`}
        confirmText="Supprimer"
        confirmColor="error"
        loading={deleting}
      />

      <UnitModal
        open={modalOpen}
        onClose={handleCloseModal}
        unit={editingUnit}
        onSubmit={handleSubmitUnit}
      />
    </Box>
  );
};

export default Units;
