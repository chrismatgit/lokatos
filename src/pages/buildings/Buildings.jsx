import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  CardMedia,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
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
  Business as BusinessIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';
import { fetchBuildings, deleteBuilding, createBuilding, updateBuilding } from '../../redux/slices/buildingSlice';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ConfirmModal from '../../components/common/ConfirmModal';
import BuildingModal from '../../components/modals/BuildingModal';
import { usePermissions } from '../../hooks/usePermissions';

const Buildings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { buildings, isLoading } = useSelector((state) => state.buildings);
  const { can } = usePermissions();
  const [searchTerm, setSearchTerm] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBuilding, setEditingBuilding] = useState(null);

  useEffect(() => {
    dispatch(fetchBuildings());
  }, [dispatch]);

  // Handle editBuilding state from BuildingDetails navigation
  useEffect(() => {
    if (location.state?.editBuilding) {
      setEditingBuilding(location.state.editBuilding);
      setModalOpen(true);
      // Clear navigation state to prevent reopening on refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  const handleMenuOpen = (event, building) => {
    setAnchorEl(event.currentTarget);
    setSelectedBuilding(building);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDelete = () => {
    setDeleteModalOpen(true);
    handleMenuClose();
  };

  const confirmDelete = async () => {
    if (selectedBuilding) {
      setDeleting(true);
      try {
        await dispatch(deleteBuilding(selectedBuilding._id));
        setDeleteModalOpen(false);
        setSelectedBuilding(null);
      } finally {
        setDeleting(false);
      }
    }
  };

  const handleOpenModal = (building = null) => {
    setEditingBuilding(building);
    setModalOpen(true);
    handleMenuClose();
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingBuilding(null);
  };

  const handleSubmitBuilding = async (buildingData) => {
    if (editingBuilding) {
      await dispatch(updateBuilding({ id: editingBuilding._id, data: buildingData }));
    } else {
      await dispatch(createBuilding(buildingData));
    }
    handleCloseModal();
  };

  const handleViewDetails = (buildingId) => {
    navigate(`/buildings/${buildingId}`);
  };

  const filteredBuildings = buildings.filter((building) =>
    building.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    building.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    building.province?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between', 
        alignItems: { xs: 'stretch', sm: 'center' }, 
        mb: 3,
        gap: { xs: 2, sm: 0 }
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
          🏢 Bâtiments
        </Typography>
        {can.createBuilding && (
          <Button
            variant="contained"
            startIcon={!isMobile && <AddIcon />}
            onClick={() => handleOpenModal()}
            fullWidth={isMobile}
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
            Ajouter un bâtiment
          </Button>
        )}
      </Box>

      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: 3, borderRadius: 3 }}>
        <TextField
          fullWidth
          placeholder={isMobile ? "Rechercher..." : "Rechercher par nom, ville ou province..."}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          size={isMobile ? "small" : "medium"}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiInputBase-input': {
              fontSize: { xs: '0.875rem', sm: '1rem' }
            }
          }}
        />
      </Paper>

      {isLoading ? (
        <Loader message="Chargement des bâtiments..." />
      ) : filteredBuildings.length === 0 ? (
        <EmptyState
          message={searchTerm ? "Aucun bâtiment trouvé" : "Aucun bâtiment disponible"}
          icon={<BusinessIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />}
          action={() => handleOpenModal()}
          actionLabel="Ajouter un bâtiment"
        />
      ) : (
        <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }}>
          {filteredBuildings.map((building) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={building._id}>
              <Card 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  borderRadius: 3,
                  transition: 'all 0.3s ease',
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 12px 30px ${alpha(theme.palette.primary.main, 0.15)}`,
                    borderColor: theme.palette.primary.main,
                  },
                }}
              >
                <CardMedia
                  component="div"
                  sx={{
                    height: { xs: 140, sm: 200 },
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {building.images && building.images.length > 0 ? (
                    <img
                      src={building.images[0]}
                      alt={building.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <Avatar 
                      sx={{ 
                        width: { xs: 60, sm: 80 }, 
                        height: { xs: 60, sm: 80 }, 
                        bgcolor: alpha(theme.palette.primary.main, 0.2),
                        color: theme.palette.primary.main,
                      }}
                    >
                      <BusinessIcon sx={{ fontSize: { xs: 32, sm: 48 } }} />
                    </Avatar>
                  )}
                </CardMedia>
                <CardContent sx={{ flexGrow: 1, p: { xs: 1.5, sm: 2 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                    <Typography 
                      variant="h6" 
                      component="div" 
                      fontWeight="bold"
                      sx={{ 
                        fontSize: { xs: '0.95rem', sm: '1.25rem' },
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        flex: 1,
                        mr: 1
                      }}
                    >
                      {building.name}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, building)}
                      sx={{ p: { xs: 0.5, sm: 1 } }}
                    >
                      <MoreVertIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                    </IconButton>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, color: 'text.secondary' }}>
                    <LocationIcon sx={{ fontSize: { xs: 16, sm: 18 }, mr: 0.5 }} />
                    <Typography 
                      variant="body2"
                      sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                    >
                      {building.city}, {building.province}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', gap: { xs: 0.5, sm: 1 }, flexWrap: 'wrap', mt: 2 }}>
                    <Chip
                      label={`${building.numberOfUnits || 0} unités`}
                      size="small"
                      color="primary"
                      variant="outlined"
                      sx={{ 
                        height: { xs: 22, sm: 24 },
                        fontSize: { xs: '0.7rem', sm: '0.75rem' }
                      }}
                    />
                    <Chip
                      label={building.type === 'apartment' ? 'Appart.' : building.type === 'commercial' ? 'Comm.' : 'Mixte'}
                      size="small"
                      color="secondary"
                      variant="outlined"
                      sx={{ 
                        height: { xs: 22, sm: 24 },
                        fontSize: { xs: '0.7rem', sm: '0.75rem' }
                      }}
                    />
                  </Box>
                </CardContent>
                <CardActions sx={{ justifyContent: 'space-between', px: { xs: 1.5, sm: 2 }, pb: { xs: 1.5, sm: 2 } }}>
                  <Button 
                    size={isMobile ? "small" : "medium"}
                    onClick={() => handleViewDetails(building._id)}
                    sx={{
                      borderRadius: 2,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      px: { xs: 1.5, sm: 2 },
                      fontSize: { xs: '0.75rem', sm: '0.875rem' },
                      '&:hover': {
                        background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)',
                      },
                    }}
                  >
                    {isMobile ? 'Détails' : 'Voir détails'}
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        {can.editBuilding ? (
          <MenuItem onClick={() => handleOpenModal(selectedBuilding)}>
            <EditIcon sx={{ mr: 1, fontSize: 20 }} />
            Modifier
          </MenuItem>
        ) : null}
        {can.deleteBuilding ? (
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
        title="Supprimer le bâtiment"
        message={`Êtes-vous sûr de vouloir supprimer "${selectedBuilding?.name}"? Cette action est irréversible.`}
        confirmText="Supprimer"
        confirmColor="error"
        loading={deleting}
      />

      <BuildingModal
        open={modalOpen}
        onClose={handleCloseModal}
        building={editingBuilding}
        onSubmit={handleSubmitBuilding}
      />
    </Box>
  );
};

export default Buildings;
