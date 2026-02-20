import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Chip,
  Button,
  Card,
  CardContent,
  CardMedia,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  IconButton,
  Tooltip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Rating,
  ImageList,
  ImageListItem,
  InputAdornment,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Assignment as AssignmentIcon,
  CheckCircle as CheckCircleIcon,
  Upload as UploadIcon,
  Image as ImageIcon,
  Person as PersonIcon,
  AttachMoney as MoneyIcon,
  CalendarToday as CalendarIcon,
  LocationOn as LocationIcon,
  Build as BuildIcon,
  Warning as WarningIcon,
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Cancel as CancelIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import { toast } from 'react-hot-toast';
import LoadingButton from '../../components/common/LoadingButton';
import {
  fetchMaintenanceRequest,
  updateMaintenanceRequest,
  deleteMaintenanceRequest,
  assignMaintenance,
  updateMaintenanceStatus,
  completeMaintenance,
  uploadMaintenanceImages,
} from '../../redux/slices/maintenanceSlice';

const MaintenanceDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // Mobile detection
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const { currentRequest, isLoading } = useSelector((state) => state.maintenance);
  const { users } = useSelector((state) => state.users);
  const { user: currentUser } = useSelector((state) => state.auth);

  // Dialogs state
  const [openAssignDialog, setOpenAssignDialog] = useState(false);
  const [openStatusDialog, setOpenStatusDialog] = useState(false);
  const [openCompleteDialog, setOpenCompleteDialog] = useState(false);
  const [openImageDialog, setOpenImageDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [openRatingDialog, setOpenRatingDialog] = useState(false);

  // Form state
  const [assignedTo, setAssignedTo] = useState(currentRequest?.assignedTo?._id || '');
  const [status, setStatus] = useState(currentRequest?.status || '');
  const [statusNotes, setStatusNotes] = useState('');
  const [completeData, setCompleteData] = useState({
    cost: '',
    costCurrency: 'USD',
    completionNotes: '',
  });
  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);
  const [rating, setRating] = useState(currentRequest?.rating || 0);
  const [feedback, setFeedback] = useState(currentRequest?.feedback || '');

  // Staff users (admin, manager, maintenance)
  const staffUsers = users?.filter(
    (u) => ['admin', 'manager', 'maintenance'].includes(u.role)
  ) || [];

  useEffect(() => {
    if (id) {
      dispatch(fetchMaintenanceRequest(id));
    }
  }, [dispatch, id]);

  const handleBack = () => {
    navigate('/maintenance');
  };

  // Assignment Dialog
  const handleOpenAssignDialog = () => {
    setOpenAssignDialog(true);
  };

  const handleCloseAssignDialog = () => {
    setOpenAssignDialog(false);
  };

  const handleAssign = async () => {
    if (!assignedTo) {
      toast.error('Veuillez sélectionner un membre du personnel');
      return;
    }

    try {
      await dispatch(assignMaintenance({ id, assignedTo })).unwrap();
      toast.success('Demande assignée avec succès');
      handleCloseAssignDialog();
      dispatch(fetchMaintenanceRequest(id));
    } catch (error) {
      toast.error(error?.message || 'Erreur lors de l\'assignation');
    }
  };

  // Status Dialog
  const handleOpenStatusDialog = () => {
    setOpenStatusDialog(true);
  };

  const handleCloseStatusDialog = () => {
    setOpenStatusDialog(false);
    setStatusNotes('');
  };

  const handleUpdateStatus = async () => {
    if (!status) {
      toast.error('Veuillez sélectionner un statut');
      return;
    }

    try {
      await dispatch(updateMaintenanceStatus({ id, status, notes: statusNotes })).unwrap();
      toast.success('Statut mis à jour avec succès');
      handleCloseStatusDialog();
      dispatch(fetchMaintenanceRequest(id));
    } catch (error) {
      toast.error(error?.message || 'Erreur lors de la mise à jour du statut');
    }
  };

  // Complete Dialog
  const handleOpenCompleteDialog = () => {
    setOpenCompleteDialog(true);
  };

  const handleCloseCompleteDialog = () => {
    setOpenCompleteDialog(false);
    setCompleteData({ cost: '', costCurrency: 'USD', completionNotes: '' });
  };

  const handleComplete = async () => {
    try {
      await dispatch(completeMaintenance({ id, data: completeData })).unwrap();
      toast.success('Maintenance terminée avec succès');
      handleCloseCompleteDialog();
      dispatch(fetchMaintenanceRequest(id));
    } catch (error) {
      toast.error(error?.message || 'Erreur lors de la finalisation');
    }
  };

  // Image Upload Dialog
  const handleOpenImageDialog = () => {
    setOpenImageDialog(true);
  };

  const handleCloseImageDialog = () => {
    setOpenImageDialog(false);
    setSelectedImages([]);
    setImagePreview([]);
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedImages(files);

    // Create previews
    const previews = files.map((file) => URL.createObjectURL(file));
    setImagePreview(previews);
  };

  const handleUploadImages = async () => {
    if (selectedImages.length === 0) {
      toast.error('Veuillez sélectionner au moins une image');
      return;
    }

    const formData = new FormData();
    selectedImages.forEach((image) => {
      formData.append('images', image);
    });

    try {
      await dispatch(uploadMaintenanceImages({ id, formData })).unwrap();
      toast.success('Images téléchargées avec succès');
      handleCloseImageDialog();
      dispatch(fetchMaintenanceRequest(id));
    } catch (error) {
      toast.error(error?.message || 'Erreur lors du téléchargement');
    }
  };

  // Rating Dialog
  const handleOpenRatingDialog = () => {
    setOpenRatingDialog(true);
  };

  const handleCloseRatingDialog = () => {
    setOpenRatingDialog(false);
  };

  const handleSubmitRating = async () => {
    if (rating === 0) {
      toast.error('Veuillez donner une note');
      return;
    }

    try {
      await dispatch(
        updateMaintenanceRequest({
          id,
          data: { rating, feedback },
        })
      ).unwrap();
      toast.success('Évaluation soumise avec succès');
      handleCloseRatingDialog();
      dispatch(fetchMaintenanceRequest(id));
    } catch (error) {
      toast.error(error?.message || 'Erreur lors de la soumission');
    }
  };

  // Delete
  const handleOpenDeleteDialog = () => {
    setOpenDeleteDialog(true);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await dispatch(deleteMaintenanceRequest(id)).unwrap();
      toast.success('Demande supprimée avec succès');
      navigate('/maintenance');
    } catch (error) {
      toast.error(error?.message || 'Erreur lors de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  // Helper functions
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

  const getStatusLabel = (status) => {
    const labels = {
      submitted: 'Soumise',
      'in-progress': 'En cours',
      completed: 'Terminée',
      cancelled: 'Annulée',
      'on-hold': 'En attente',
    };
    return labels[status] || status;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'success',
      medium: 'info',
      high: 'warning',
      urgent: 'error',
    };
    return colors[priority] || 'default';
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      low: 'Basse',
      medium: 'Moyenne',
      high: 'Haute',
      urgent: 'Urgente',
    };
    return labels[priority] || priority;
  };

  const getCategoryLabel = (category) => {
    const labels = {
      plumbing: 'Plomberie',
      electrical: 'Électricité',
      hvac: 'Climatisation',
      appliance: 'Électroménager',
      structural: 'Structure',
      pest: 'Nuisibles',
      cleaning: 'Nettoyage',
      other: 'Autre',
    };
    return labels[category] || category;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!currentRequest) {
    return (
      <Box>
        <Alert severity="error">Demande de maintenance non trouvée</Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={handleBack} sx={{ mt: 2 }}>
          Retour
        </Button>
      </Box>
    );
  }

  const canEdit = ['admin', 'manager'].includes(currentUser?.role);
  const canComplete = ['admin', 'manager', 'maintenance'].includes(currentUser?.role);
  const canRate =
    currentUser?.role === 'tenant' &&
    currentRequest.status === 'completed' &&
    !currentRequest.rating;

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      {/* Header */}
      <Box 
        sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between', 
          alignItems: { xs: 'stretch', sm: 'center' }, 
          mb: 3,
          gap: { xs: 2, sm: 0 }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
          <IconButton onClick={handleBack} sx={{ p: { xs: 0.5, sm: 1 } }}>
            <ArrowBackIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
          </IconButton>
          <Typography 
            variant="h4"
            sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}
          >
            Détails de la Maintenance
          </Typography>
        </Box>
        <Box sx={{ 
          display: 'flex', 
          gap: 1,
          flexWrap: 'wrap',
          justifyContent: { xs: 'flex-start', sm: 'flex-end' }
        }}>
          {canEdit && currentRequest.status !== 'completed' && (
            <>
              <Button
                variant="outlined"
                startIcon={!isMobile && <AssignmentIcon />}
                onClick={handleOpenAssignDialog}
                size={isMobile ? 'small' : 'medium'}
                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
              >
                Assigner
              </Button>
              <Button
                variant="outlined"
                startIcon={!isMobile && <PlayIcon />}
                onClick={handleOpenStatusDialog}
                size={isMobile ? 'small' : 'medium'}
                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
              >
                Changer statut
              </Button>
            </>
          )}
          {canComplete && currentRequest.status === 'in-progress' && (
            <Button
              variant="contained"
              color="success"
              startIcon={!isMobile && <CheckCircleIcon />}
              onClick={handleOpenCompleteDialog}
              size={isMobile ? 'small' : 'medium'}
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              Terminer
            </Button>
          )}
          {canRate && (
            <Button
              variant="outlined"
              color="warning"
              startIcon={!isMobile && <StarIcon />}
              onClick={handleOpenRatingDialog}
              size={isMobile ? 'small' : 'medium'}
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              Évaluer
            </Button>
          )}
          {canEdit && (
            <IconButton 
              color="error" 
              onClick={handleOpenDeleteDialog}
              size={isMobile ? 'small' : 'medium'}
            >
              <DeleteIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
            </IconButton>
          )}
        </Box>
      </Box>

      <Grid container spacing={{ xs: 2, sm: 3 }}>
        {/* Main Info */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: { xs: 1.5, sm: 2, md: 3 }, mb: { xs: 2, sm: 3 } }}>
            <Box 
              sx={{ 
                display: 'flex', 
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between', 
                alignItems: { xs: 'flex-start', sm: 'start' }, 
                mb: 2,
                gap: { xs: 1.5, sm: 0 }
              }}
            >
              <Box>
                <Typography 
                  variant="h5" 
                  gutterBottom
                  sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}
                >
                  {currentRequest.title}
                </Typography>
                <Box sx={{ display: 'flex', gap: { xs: 0.6, sm: 1 }, flexWrap: 'wrap' }}>
                  <Chip
                    label={getStatusLabel(currentRequest.status)}
                    color={getStatusColor(currentRequest.status)}
                    size="small"
                    sx={{ 
                      fontSize: { xs: '0.65rem', sm: '0.8125rem' },
                      height: { xs: 20, sm: 24 }
                    }}
                  />
                  <Chip
                    label={getPriorityLabel(currentRequest.priority)}
                    color={getPriorityColor(currentRequest.priority)}
                    size="small"
                    sx={{ 
                      fontSize: { xs: '0.65rem', sm: '0.8125rem' },
                      height: { xs: 20, sm: 24 }
                    }}
                  />
                  <Chip 
                    label={getCategoryLabel(currentRequest.category)} 
                    size="small"
                    sx={{ 
                      fontSize: { xs: '0.65rem', sm: '0.8125rem' },
                      height: { xs: 20, sm: 24 }
                    }}
                  />
                </Box>
              </Box>
            </Box>

            <Divider sx={{ my: { xs: 1.5, sm: 2 } }} />

            <Typography 
              variant="subtitle2" 
              color="text.secondary" 
              gutterBottom
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              Description
            </Typography>
            <Typography 
              variant="body1" 
              paragraph
              sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
            >
              {currentRequest.description}
            </Typography>

            {currentRequest.completionNotes && (
              <>
                <Divider sx={{ my: { xs: 1.5, sm: 2 } }} />
                <Typography 
                  variant="subtitle2" 
                  color="text.secondary" 
                  gutterBottom
                  sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                >
                  Notes de complétion
                </Typography>
                <Typography 
                  variant="body1" 
                  paragraph
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                  {currentRequest.completionNotes}
                </Typography>
              </>
            )}

            {currentRequest.rating && (
              <>
                <Divider sx={{ my: { xs: 1.5, sm: 2 } }} />
                <Typography 
                  variant="subtitle2" 
                  color="text.secondary" 
                  gutterBottom
                  sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                >
                  Évaluation
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, mb: 1 }}>
                  <Rating 
                    value={currentRequest.rating} 
                    readOnly 
                    size={isMobile ? 'small' : 'medium'}
                  />
                  <Typography 
                    variant="body2" 
                    color="text.secondary"
                    sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                  >
                    {currentRequest.rating}/5
                  </Typography>
                </Box>
                {currentRequest.feedback && (
                  <Typography 
                    variant="body2" 
                    color="text.secondary"
                    sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                  >
                    {currentRequest.feedback}
                  </Typography>
                )}
              </>
            )}
          </Paper>

          {/* Images */}
          {currentRequest.images && currentRequest.images.length > 0 && (
            <Paper sx={{ p: { xs: 1.5, sm: 2, md: 3 }, mb: { xs: 2, sm: 3 } }}>
              <Box 
                sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  mb: { xs: 1.5, sm: 2 },
                  flexDirection: { xs: 'column', sm: 'row' },
                  gap: { xs: 1, sm: 0 }
                }}
              >
                <Typography 
                  variant="h6"
                  sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
                >
                  Images
                </Typography>
                <Button
                  startIcon={!isMobile && <UploadIcon />}
                  onClick={handleOpenImageDialog}
                  size="small"
                  sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                >
                  Ajouter
                </Button>
              </Box>
              <ImageList 
                cols={isMobile ? 2 : 3} 
                gap={isMobile ? 8 : 8}
              >
                {currentRequest.images.map((image, index) => (
                  <ImageListItem key={index}>
                    <img
                      src={image}
                      alt={`Maintenance ${index + 1}`}
                      loading="lazy"
                      style={{ height: isMobile ? 120 : 200, objectFit: 'cover' }}
                    />
                  </ImageListItem>
                ))}
              </ImageList>
            </Paper>
          )}

          {(!currentRequest.images || currentRequest.images.length === 0) && (
            <Paper sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
              <Box sx={{ textAlign: 'center', py: { xs: 2, sm: 3 } }}>
                <ImageIcon sx={{ fontSize: { xs: 48, sm: 60 }, color: 'text.secondary', mb: { xs: 1, sm: 2 } }} />
                <Typography 
                  variant="body1" 
                  color="text.secondary" 
                  gutterBottom
                  sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                >
                  Aucune image disponible
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={!isMobile && <UploadIcon />}
                  onClick={handleOpenImageDialog}
                  sx={{ mt: { xs: 1, sm: 2 }, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                  size={isMobile ? 'small' : 'medium'}
                >
                  Télécharger des images
                </Button>
              </Box>
            </Paper>
          )}
        </Grid>

        {/* Sidebar */}
        <Grid size={{ xs: 12, md: 4 }}>
          {/* Location Info */}
          <Card sx={{ mb: { xs: 1.5, sm: 2 } }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Typography 
                variant="h6" 
                gutterBottom
                sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
              >
                <LocationIcon sx={{ mr: 1, verticalAlign: 'middle', fontSize: { xs: 20, sm: 24 } }} />
                Localisation
              </Typography>
              <List dense>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary={<Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Bâtiment</Typography>}
                    secondary={<Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{currentRequest.buildingId?.name || 'N/A'}</Typography>}
                  />
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary={<Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Unité</Typography>}
                    secondary={<Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{currentRequest.unitId?.unitNumber || 'N/A'}</Typography>}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>

          {/* Tenant Info */}
          <Card sx={{ mb: { xs: 1.5, sm: 2 } }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Typography 
                variant="h6" 
                gutterBottom
                sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
              >
                <PersonIcon sx={{ mr: 1, verticalAlign: 'middle', fontSize: { xs: 20, sm: 24 } }} />
                Locataire
              </Typography>
              <List dense>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary={<Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Nom</Typography>}
                    secondary={
                      <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        {currentRequest.tenantId?.userId
                          ? `${currentRequest.tenantId.userId.firstName} ${currentRequest.tenantId.userId.lastName}`
                          : 'N/A'}
                      </Typography>
                    }
                  />
                </ListItem>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary={<Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Téléphone</Typography>}
                    secondary={<Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{currentRequest.tenantId?.userId?.phone || 'N/A'}</Typography>}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>

          {/* Assignment Info */}
          {currentRequest.assignedTo && (
            <Card sx={{ mb: { xs: 1.5, sm: 2 } }}>
              <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                <Typography 
                  variant="h6" 
                  gutterBottom
                  sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
                >
                  <BuildIcon sx={{ mr: 1, verticalAlign: 'middle', fontSize: { xs: 20, sm: 24 } }} />
                  Personnel Assigné
                </Typography>
                <List dense>
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText
                      primary={<Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Nom</Typography>}
                      secondary={<Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{`${currentRequest.assignedTo.firstName} ${currentRequest.assignedTo.lastName}`}</Typography>}
                    />
                  </ListItem>
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText
                      primary={<Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Téléphone</Typography>}
                      secondary={<Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{currentRequest.assignedTo.phone || 'N/A'}</Typography>}
                    />
                  </ListItem>
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText
                      primary={<Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Assigné le</Typography>}
                      secondary={
                        <Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                          {currentRequest.assignedAt ? formatDate(currentRequest.assignedAt) : 'N/A'}
                        </Typography>
                      }
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          )}

          {/* Cost Info */}
          {currentRequest.cost > 0 && (
            <Card sx={{ mb: { xs: 1.5, sm: 2 } }}>
              <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                <Typography 
                  variant="h6" 
                  gutterBottom
                  sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
                >
                  <MoneyIcon sx={{ mr: 1, verticalAlign: 'middle', fontSize: { xs: 20, sm: 24 } }} />
                  Coût
                </Typography>
                <Typography 
                  variant="h5" 
                  color="primary"
                  sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}
                >
                  {currentRequest.cost} {currentRequest.costCurrency}
                </Typography>
              </CardContent>
            </Card>
          )}

          {/* Timeline */}
          <Card>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Typography 
                variant="h6" 
                gutterBottom
                sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
              >
                <CalendarIcon sx={{ mr: 1, verticalAlign: 'middle', fontSize: { xs: 20, sm: 24 } }} />
                Chronologie
              </Typography>
              <List dense>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary={<Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Demandé le</Typography>}
                    secondary={<Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{formatDate(currentRequest.requestedAt)}</Typography>}
                  />
                </ListItem>
                {currentRequest.assignedAt && (
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText
                      primary={<Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Assigné le</Typography>}
                      secondary={<Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{formatDate(currentRequest.assignedAt)}</Typography>}
                    />
                  </ListItem>
                )}
                {currentRequest.completionDate && (
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText
                      primary={<Typography sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>Terminé le</Typography>}
                      secondary={<Typography sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{formatDate(currentRequest.completionDate)}</Typography>}
                    />
                  </ListItem>
                )}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Assign Dialog */}
      <Dialog open={openAssignDialog} onClose={handleCloseAssignDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Assigner la maintenance</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Personnel</InputLabel>
            <Select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              label="Personnel"
            >
              {staffUsers.map((user) => (
                <MenuItem key={user._id} value={user._id}>
                  {user.firstName} {user.lastName} ({user.role})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseAssignDialog}>Annuler</Button>
          <Button onClick={handleAssign} variant="contained">
            Assigner
          </Button>
        </DialogActions>
      </Dialog>

      {/* Status Dialog */}
      <Dialog open={openStatusDialog} onClose={handleCloseStatusDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Changer le statut</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2, mb: 2 }}>
            <InputLabel>Statut</InputLabel>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} label="Statut">
              <MenuItem value="submitted">Soumise</MenuItem>
              <MenuItem value="in-progress">En cours</MenuItem>
              <MenuItem value="on-hold">En attente</MenuItem>
              <MenuItem value="cancelled">Annulée</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Notes"
            value={statusNotes}
            onChange={(e) => setStatusNotes(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseStatusDialog}>Annuler</Button>
          <Button onClick={handleUpdateStatus} variant="contained">
            Mettre à jour
          </Button>
        </DialogActions>
      </Dialog>

      {/* Complete Dialog */}
      <Dialog
        open={openCompleteDialog}
        onClose={handleCloseCompleteDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Terminer la maintenance</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 8 }}>
              <TextField
                fullWidth
                type="number"
                label="Coût"
                value={completeData.cost}
                onChange={(e) => setCompleteData({ ...completeData, cost: e.target.value })}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                }}
              />
            </Grid>
            <Grid size={{ xs: 4 }}>
              <FormControl fullWidth>
                <InputLabel>Devise</InputLabel>
                <Select
                  value={completeData.costCurrency}
                  onChange={(e) =>
                    setCompleteData({ ...completeData, costCurrency: e.target.value })
                  }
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
                multiline
                rows={4}
                label="Notes de complétion"
                value={completeData.completionNotes}
                onChange={(e) =>
                  setCompleteData({ ...completeData, completionNotes: e.target.value })
                }
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseCompleteDialog}>Annuler</Button>
          <Button onClick={handleComplete} variant="contained" color="success">
            Terminer
          </Button>
        </DialogActions>
      </Dialog>

      {/* Image Upload Dialog */}
      <Dialog open={openImageDialog} onClose={handleCloseImageDialog} maxWidth="md" fullWidth>
        <DialogTitle>Télécharger des images</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <input
              accept="image/*"
              style={{ display: 'none' }}
              id="image-upload"
              multiple
              type="file"
              onChange={handleImageSelect}
            />
            <label htmlFor="image-upload">
              <Button variant="outlined" component="span" fullWidth startIcon={<UploadIcon />}>
                Sélectionner des images
              </Button>
            </label>

            {imagePreview.length > 0 && (
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Aperçu ({imagePreview.length} image{imagePreview.length > 1 ? 's' : ''})
                </Typography>
                <ImageList cols={3} gap={8}>
                  {imagePreview.map((preview, index) => (
                    <ImageListItem key={index}>
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        style={{ height: 150, objectFit: 'cover' }}
                      />
                    </ImageListItem>
                  ))}
                </ImageList>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseImageDialog}>Annuler</Button>
          <Button
            onClick={handleUploadImages}
            variant="contained"
            disabled={selectedImages.length === 0}
          >
            Télécharger
          </Button>
        </DialogActions>
      </Dialog>

      {/* Rating Dialog */}
      <Dialog open={openRatingDialog} onClose={handleCloseRatingDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Évaluer la maintenance</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Typography variant="subtitle1" gutterBottom>
              Comment évaluez-vous ce service ?
            </Typography>
            <Rating
              value={rating}
              onChange={(e, newValue) => setRating(newValue)}
              size="large"
              sx={{ my: 2 }}
            />
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Commentaires (optionnel)"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              sx={{ mt: 2 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseRatingDialog}>Annuler</Button>
          <Button onClick={handleSubmitRating} variant="contained" color="warning">
            Soumettre
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={openDeleteDialog} onClose={deleting ? undefined : handleCloseDeleteDialog}>
        <DialogTitle>Confirmer la suppression</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Cette action est irréversible !
          </Alert>
          <Typography>
            Êtes-vous sûr de vouloir supprimer cette demande de maintenance ?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog} disabled={deleting}>Annuler</Button>
          <LoadingButton onClick={handleDelete} color="error" variant="contained" loading={deleting}>
            Supprimer
          </LoadingButton>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MaintenanceDetails;
