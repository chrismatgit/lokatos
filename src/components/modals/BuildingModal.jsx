import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  Box,
  IconButton,
  Chip,
  FormControl,
  InputLabel,
  Select,
  OutlinedInput,
  Typography,
  Paper,
  Autocomplete,
} from '@mui/material';
import { 
  Close as CloseIcon, 
  PhotoCamera as PhotoCameraIcon,
  CloudUpload as CloudUploadIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import api from '../../services/api';
import LoadingButton from '../common/LoadingButton';

const buildingTypes = [
  { value: 'apartment', label: 'Appartement' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'mixed', label: 'Mixte' },
  { value: 'warehouse', label: 'Entrepôt' },
];

const amenitiesList = [
  { value: 'parking', label: 'Parking' },
  { value: 'security', label: 'Sécurité 24/7' },
  { value: 'elevator', label: 'Ascenseur' },
  { value: 'generator', label: 'Générateur' },
  { value: 'water_tank', label: 'Citerne d\'eau' },
  { value: 'playground', label: 'Aire de jeux' },
  { value: 'gym', label: 'Salle de sport' },
  { value: 'swimming_pool', label: 'Piscine' },
  { value: 'conference_room', label: 'Salle de conférence' },
  { value: 'air_conditioning', label: 'Climatisation' },
];

const BuildingModal = ({ open, onClose, building, onSubmit, loading = false }) => {
  const user = useSelector((state) => state.auth.user);
  const [formData, setFormData] = useState({
    name: '',
    type: 'apartment',
    province: '',
    city: '',
    commune: '',
    quartier: '',
    street: '',
    numberOfUnits: '',
    yearBuilt: '',
    description: '',
    amenities: [],
    ownerId: '',
  });

  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [landlords, setLandlords] = useState([]);

  useEffect(() => {
    if (building) {
      setFormData({
        name: building.name || '',
        type: building.type || 'apartment',
        province: building.province || '',
        city: building.city || '',
        commune: building.commune || '',
        quartier: building.quartier || '',
        street: building.street || '',
        numberOfUnits: building.numberOfUnits || '',
        yearBuilt: building.yearBuilt || '',
        description: building.description || '',
        amenities: building.amenities || [],
        ownerId: building.ownerId?._id || building.ownerId || '',
      });
    } else {
      setFormData({
        name: '',
        type: 'apartment',
        province: '',
        city: '',
        commune: '',
        quartier: '',
        street: '',
        numberOfUnits: '',
        yearBuilt: '',
        description: '',
        amenities: [],
        ownerId: '',
      });
    }
    setErrors({});
  }, [building, open]);

  // Fetch landlords for admin/manager users
  useEffect(() => {
    const fetchLandlords = async () => {
      try {
        const response = await api.get('/buildings');
        // Extract unique landlords from buildings
        const uniqueLandlords = [];
        const landlordIds = new Set();
        
        response.data.data.forEach(building => {
          if (building.ownerId && !landlordIds.has(building.ownerId._id)) {
            landlordIds.add(building.ownerId._id);
            uniqueLandlords.push(building.ownerId);
          }
        });
        
        setLandlords(uniqueLandlords);
      } catch (error) {
        console.error('Error fetching landlords:', error);
      }
    };

    if (open && user && (user.role === 'admin' || user.role === 'manager')) {
      fetchLandlords();
    }
  }, [open, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleAmenitiesChange = (event) => {
    const { value } = event.target;
    setFormData((prev) => ({
      ...prev,
      amenities: typeof value === 'string' ? value.split(',') : value,
    }));
  };

  const handleImagesChange = (event) => {
    const selectedFiles = Array.from(event.target.files);
    setImages(selectedFiles);
  };

  const handleRemoveImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    }
    if (!formData.province.trim()) {
      newErrors.province = 'La province est requise';
    }
    if (!formData.city.trim()) {
      newErrors.city = 'La ville est requise';
    }
    if (!formData.commune.trim()) {
      newErrors.commune = 'La commune est requise';
    }
    if (!formData.street.trim()) {
      newErrors.street = 'La rue est requise';
    }
    if (!formData.numberOfUnits || formData.numberOfUnits <= 0) {
      newErrors.numberOfUnits = 'Le nombre d\'unités doit être supérieur à 0';
    }
    if (formData.yearBuilt && (formData.yearBuilt < 1900 || formData.yearBuilt > new Date().getFullYear())) {
      newErrors.yearBuilt = 'Année de construction invalide';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      // Create FormData to handle file uploads
      const submitData = new FormData();
      
      // Append all form fields
      Object.keys(formData).forEach(key => {
        if (key === 'amenities') {
          formData[key].forEach(amenity => {
            submitData.append('amenities[]', amenity);
          });
        } else if (formData[key]) {
          submitData.append(key, formData[key]);
        }
      });

      // Append images
      images.forEach(file => {
        submitData.append('images', file);
      });

      onSubmit(submitData);
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        }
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
            {building ? 'Modifier l\'immeuble' : 'Nouvel immeuble'}
          </Typography>
          <IconButton onClick={onClose} size="small" sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            fullWidth
            label="Nom de l'immeuble"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={!!errors.name}
            helperText={errors.name}
            required
            InputLabelProps={{ shrink: true }}
          />
          
          <TextField
            fullWidth
            select
            label="Type"
            name="type"
            value={formData.type}
            onChange={handleChange}
            required
            InputLabelProps={{ shrink: true }}
          >
            {buildingTypes.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          {/* Landlord Selector for Admin/Manager */}
          {user && (user.role === 'admin' || user.role === 'manager') && landlords.length > 0 && (
            <Autocomplete
              options={landlords}
              getOptionLabel={(option) => option.companyName || `ID: ${option._id}`}
              value={landlords.find(l => l._id === formData.ownerId) || null}
              onChange={(event, newValue) => {
                setFormData(prev => ({ ...prev, ownerId: newValue?._id || '' }));
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Propriétaire"
                  required={!building}
                  error={!!errors.ownerId}
                  helperText={errors.ownerId || 'Sélectionnez le propriétaire de ce bâtiment'}
                  InputLabelProps={{ shrink: true }}
                />
              )}
            />
          )}

          <Box sx={{ fontWeight: 600, mt: 1, mb: -1, color: 'text.secondary' }}>
            Adresse
          </Box>

          <TextField
            fullWidth
            label="Province"
            name="province"
            value={formData.province}
            onChange={handleChange}
            error={!!errors.province}
            helperText={errors.province}
            required
            InputLabelProps={{ shrink: true }}
          />
          
          <TextField
            fullWidth
            label="Ville"
            name="city"
            value={formData.city}
            onChange={handleChange}
            error={!!errors.city}
            helperText={errors.city}
            required
            InputLabelProps={{ shrink: true }}
          />
          
          <TextField
            fullWidth
            label="Commune"
            name="commune"
            value={formData.commune}
            onChange={handleChange}
            error={!!errors.commune}
            helperText={errors.commune}
            required
            InputLabelProps={{ shrink: true }}
          />
          
          <TextField
            fullWidth
            label="Quartier"
            name="quartier"
            value={formData.quartier}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
          />
          
          <TextField
            fullWidth
            label="Rue"
            name="street"
            value={formData.street}
            onChange={handleChange}
            error={!!errors.street}
            helperText={errors.street}
            required
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            type="number"
            label="Nombre d'unités"
            name="numberOfUnits"
            value={formData.numberOfUnits}
            onChange={handleChange}
            error={!!errors.numberOfUnits}
            helperText={errors.numberOfUnits}
            required
            inputProps={{ min: 1 }}
            InputLabelProps={{ shrink: true }}
          />
          
          <TextField
            fullWidth
            type="number"
            label="Année de construction"
            name="yearBuilt"
            value={formData.yearBuilt}
            onChange={handleChange}
            error={!!errors.yearBuilt}
            helperText={errors.yearBuilt}
            inputProps={{ min: 1900, max: new Date().getFullYear() }}
            InputLabelProps={{ shrink: true }}
          />

          <FormControl fullWidth>
            <InputLabel id="amenities-label" shrink>Commodités</InputLabel>
            <Select
              labelId="amenities-label"
              multiple
              value={formData.amenities}
              onChange={handleAmenitiesChange}
              input={<OutlinedInput notched label="Commodités" />}
              displayEmpty
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      Sélectionner les commodités
                    </Typography>
                  ) : (
                    selected.map((value) => {
                      const amenity = amenitiesList.find(a => a.value === value);
                      return <Chip key={value} label={amenity?.label || value} size="small" />;
                    })
                  )}
                </Box>
              )}
            >
              {amenitiesList.map((amenity) => (
                <MenuItem key={amenity.value} value={amenity.value}>
                  {amenity.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
          />

          <Box>
            <Box sx={{ mb: 1 }}>
              <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <PhotoCameraIcon fontSize="small" />
                Photos du bâtiment
              </Typography>
            </Box>
            <Paper
              variant="outlined"
              sx={{
                p: 3,
                textAlign: 'center',
                cursor: 'pointer',
                '&:hover': { bgcolor: 'action.hover' },
                border: '2px dashed',
                borderColor: 'divider'
              }}
              component="label"
            >
              <input
                type="file"
                hidden
                multiple
                accept="image/*"
                onChange={handleImagesChange}
              />
              <CloudUploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                Cliquez pour sélectionner des images
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                Maximum 10 images, 5 MB par image
              </Typography>
            </Paper>
            {images.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Typography variant="caption" color="text.secondary">
                  {images.length} image(s) sélectionnée(s)
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                  {images.map((file, index) => (
                    <Chip
                      key={index}
                      label={file.name}
                      size="small"
                      onDelete={() => handleRemoveImage(index)}
                      deleteIcon={<DeleteIcon />}
                    />
                  ))}
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button 
          onClick={onClose}
          variant="outlined"
          disabled={loading}
          sx={{ 
            borderRadius: 2,
            px: 3,
          }}
        >
          Annuler
        </Button>
        <LoadingButton 
          onClick={handleSubmit} 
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
          {building ? 'Mettre à jour' : 'Créer'}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

export default BuildingModal;
