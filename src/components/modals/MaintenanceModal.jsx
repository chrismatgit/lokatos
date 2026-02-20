import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Box,
  Typography,
  IconButton,
  ImageList,
  ImageListItem,
  ImageListItemBar,
} from '@mui/material';
import {
  Close as CloseIcon,
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import LoadingButton from '../common/LoadingButton';

const MaintenanceModal = ({ open, onClose, onSubmit, initialData = null, loading = false }) => {
  const { buildings } = useSelector((state) => state.buildings);
  const { units } = useSelector((state) => state.units);
  const { tenants } = useSelector((state) => state.tenants);
  const { user } = useSelector((state) => state.auth);

  const getInitialFormData = () => {
    if (initialData) {
      return {
        title: initialData.title || '',
        description: initialData.description || '',
        category: initialData.category || 'other',
        priority: initialData.priority || 'medium',
        tenantId: initialData.tenantId?._id || '',
        unitId: initialData.unitId?._id || '',
        buildingId: initialData.buildingId?._id || '',
      };
    }

    if (user?.role === 'tenant') {
      const tenantProfile = tenants?.find((t) => t.userId?._id === user._id);
      if (tenantProfile) {
        return {
          title: '',
          description: '',
          category: 'other',
          priority: 'medium',
          tenantId: tenantProfile._id,
          unitId: tenantProfile.unitId?._id || '',
          buildingId: tenantProfile.buildingId?._id || '',
        };
      }
    }

    return {
      title: '',
      description: '',
      category: 'other',
      priority: 'medium',
      tenantId: '',
      unitId: '',
      buildingId: '',
    };
  };

  const [formData, setFormData] = useState(getInitialFormData());
  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    setFormData(getInitialFormData());
  }, [initialData, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setServerError('');
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    const newImages = [...selectedImages, ...files];
    setSelectedImages(newImages);

    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setImagePreview((prev) => [...prev, ...newPreviews]);
  };

  const handleRemoveImage = (index) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreview((prev) => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.title.trim()) {
      errors.title = 'Le titre est requis';
    } else if (formData.title.length > 100) {
      errors.title = 'Le titre ne peut pas dépasser 100 caractères';
    }

    if (!formData.description.trim()) {
      errors.description = 'La description est requise';
    } else if (formData.description.length > 1000) {
      errors.description = 'La description ne peut pas dépasser 1000 caractères';
    }

    if (!formData.tenantId) {
      errors.tenantId = 'Le locataire est requis';
    }

    if (!formData.unitId) {
      errors.unitId = 'L\'unité est requise';
    }

    if (!formData.buildingId) {
      errors.buildingId = 'Le bâtiment est requis';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) {
      return;
    }

    try {
      if (!initialData && selectedImages.length > 0) {
        const formDataObj = new FormData();

        Object.keys(formData).forEach((key) => {
          formDataObj.append(key, formData[key]);
        });

        selectedImages.forEach((image) => {
          formDataObj.append('images', image);
        });

        await onSubmit(formDataObj);
      } else {
        await onSubmit(formData);
      }

      handleClose();
    } catch (error) {
      if (error.response?.data?.errors) {
        const backendErrors = {};
        error.response.data.errors.forEach((err) => {
          backendErrors[err.path] = err.msg;
        });
        setFormErrors(backendErrors);
      } else {
        setServerError(error.response?.data?.message || 'Une erreur est survenue');
      }
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      category: 'other',
      priority: 'medium',
      tenantId: '',
      unitId: '',
      buildingId: '',
    });
    setSelectedImages([]);
    setImagePreview([]);
    setFormErrors({});
    setServerError('');
    onClose();
  };

  const availableUnits = formData.buildingId
    ? units?.filter(
        (unit) =>
          (unit.buildingId?._id || unit.buildingId) === formData.buildingId
      ) || []
    : [];

  const isTenant = user?.role === 'tenant';

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        },
      }}
    >
      <DialogTitle
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          py: 2,
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" fontWeight={600}>
            {initialData ? 'Modifier la demande' : 'Nouvelle demande de maintenance'}
          </Typography>
          <IconButton onClick={handleClose} size="small" sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            fullWidth
            select
            label="Unité"
            name="unitId"
            value={formData.unitId}
            onChange={handleChange}
            error={!!formErrors.unitId}
            helperText={formErrors.unitId}
            required
            InputLabelProps={{ shrink: true }}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="" disabled>Sélectionner une unité</MenuItem>
            {availableUnits.map((unit) => (
              <MenuItem key={unit._id} value={unit._id}>
                {unit.unitNumber}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            label="Titre"
            name="title"
            value={formData.title}
            onChange={handleChange}
            error={!!formErrors.title}
            helperText={formErrors.title || `${formData.title.length}/100`}
            required
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            required
            multiline
            rows={4}
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            error={!!formErrors.description}
            helperText={formErrors.description || `${formData.description.length}/1000`}
            inputProps={{ maxLength: 1000 }}
            InputLabelProps={{ shrink: true }}
          />

          <FormControl fullWidth required error={!!formErrors.category}>
            <InputLabel shrink>Catégorie</InputLabel>
            <Select
              name="category"
              value={formData.category}
              onChange={handleChange}
              label="Catégorie"
              notched
            >
              <MenuItem value="plumbing">Plomberie</MenuItem>
              <MenuItem value="electrical">Électricité</MenuItem>
              <MenuItem value="hvac">Climatisation</MenuItem>
              <MenuItem value="appliance">Électroménager</MenuItem>
              <MenuItem value="structural">Structure</MenuItem>
              <MenuItem value="pest">Nuisibles</MenuItem>
              <MenuItem value="cleaning">Nettoyage</MenuItem>
              <MenuItem value="other">Autre</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth required error={!!formErrors.priority}>
            <InputLabel shrink>Priorité</InputLabel>
            <Select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              label="Priorité"
              notched
            >
              <MenuItem value="low">Basse</MenuItem>
              <MenuItem value="medium">Moyenne</MenuItem>
              <MenuItem value="high">Haute</MenuItem>
              <MenuItem value="urgent">Urgente</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button
          onClick={handleClose}
          variant="outlined"
          disabled={loading}
          sx={{ borderRadius: 2, px: 3 }}
        >
          Annuler
        </Button>
        <LoadingButton
          type="submit"
          variant="contained"
          loading={loading}
          sx={{
            borderRadius: 2,
            px: 3,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4192 100%)',
            },
          }}
        >
          {initialData ? 'Mettre à jour' : 'Créer'}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

export default MaintenanceModal;
