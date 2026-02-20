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
  InputAdornment,
  Typography,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import LoadingButton from '../common/LoadingButton';

const unitTypes = [
  { value: 'studio', label: 'Studio' },
  { value: '1BR', label: '1 Chambre' },
  { value: '2BR', label: '2 Chambres' },
  { value: '3BR', label: '3 Chambres' },
  { value: '4BR', label: '4 Chambres' },
  { value: 'penthouse', label: 'Penthouse' },
  { value: 'shop', label: 'Boutique' },
  { value: 'office', label: 'Bureau' },
  { value: 'warehouse', label: 'Entrepôt' },
];

const unitStatuses = [
  { value: 'vacant', label: 'Vacant' },
  { value: 'occupied', label: 'Occupé' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'reserved', label: 'Réservé' },
];

const unitAmenities = [
  { value: 'air_conditioning', label: 'Climatisation' },
  { value: 'hot_water', label: 'Eau chaude' },
  { value: 'balcony', label: 'Balcon' },
  { value: 'terrace', label: 'Terrasse' },
  { value: 'parking', label: 'Parking' },
  { value: 'storage', label: 'Débarras' },
  { value: 'garden', label: 'Jardin' },
  { value: 'furnished', label: 'Meublé' },
  { value: 'kitchen_equipped', label: 'Cuisine équipée' },
];

const UnitModal = ({ open, onClose, unit, onSubmit, loading = false }) => {
  const { buildings } = useSelector((state) => state.buildings);

  const [formData, setFormData] = useState({
    buildingId: '',
    unitNumber: '',
    floor: '',
    type: 'studio',
    size: '',
    rentAmountUSD: '',
    currentCurrency: 'USD',
    status: 'vacant',
    amenities: [],
    description: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (unit) {
      setFormData({
        buildingId: unit.buildingId?._id || unit.buildingId || '',
        unitNumber: unit.unitNumber || '',
        floor: unit.floor || '',
        type: unit.type || 'studio',
        size: unit.size || '',
        rentAmountUSD: unit.rentAmountUSD || '',
        currentCurrency: unit.currentCurrency || 'USD',
        status: unit.status || 'vacant',
        amenities: unit.amenities || [],
        description: unit.description || '',
      });
    } else {
      setFormData({
        buildingId: '',
        unitNumber: '',
        floor: '',
        type: 'studio',
        size: '',
        rentAmountUSD: '',
        currentCurrency: 'USD',
        status: 'vacant',
        amenities: [],
        description: '',
      });
    }
    setErrors({});
  }, [unit, open]);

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

  const validate = () => {
    const newErrors = {};

    if (!formData.buildingId) {
      newErrors.buildingId = 'L\'immeuble est requis';
    }
    if (!formData.unitNumber.trim()) {
      newErrors.unitNumber = 'Le numéro d\'unité est requis';
    }
    if (formData.floor === '' || formData.floor < 0) {
      newErrors.floor = 'L\'étage doit être supérieur ou égal à 0';
    }
    if (!formData.size.trim()) {
      newErrors.size = 'La superficie est requise';
    }
    if (!formData.rentAmountUSD || formData.rentAmountUSD <= 0) {
      newErrors.rentAmountUSD = 'Le loyer doit être supérieur à 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      onSubmit(formData);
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
            {unit ? 'Modifier l\'unité' : 'Nouvelle unité'}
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
            select
            label="Immeuble"
            name="buildingId"
            value={formData.buildingId}
            onChange={handleChange}
            error={!!errors.buildingId}
            helperText={errors.buildingId}
            required
            disabled={!!unit}
            InputLabelProps={{ shrink: true }}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="" disabled>Sélectionner un immeuble</MenuItem>
            {buildings.map((building) => (
              <MenuItem key={building._id} value={building._id}>
                {building.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            label="Numéro d'unité"
            name="unitNumber"
            value={formData.unitNumber}
            onChange={handleChange}
            error={!!errors.unitNumber}
            helperText={errors.unitNumber}
            placeholder="Ex: A101, B-205"
            required
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            type="number"
            label="Étage"
            name="floor"
            value={formData.floor}
            onChange={handleChange}
            error={!!errors.floor}
            helperText={errors.floor}
            required
            inputProps={{ min: 0 }}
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
            {unitTypes.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            label="Superficie"
            name="size"
            value={formData.size}
            onChange={handleChange}
            error={!!errors.size}
            helperText={errors.size}
            placeholder="Ex: 75 m², 100 m²"
            required
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            type="number"
            label="Loyer mensuel"
            name="rentAmountUSD"
            value={formData.rentAmountUSD}
            onChange={handleChange}
            error={!!errors.rentAmountUSD}
            helperText={errors.rentAmountUSD}
            required
            InputLabelProps={{ shrink: true }}
            InputProps={{
              startAdornment: <InputAdornment position="start">$</InputAdornment>,
              inputProps: { min: 0, step: 0.01 }
            }}
          />

          <TextField
            fullWidth
            select
            label="Devise"
            name="currentCurrency"
            value={formData.currentCurrency}
            onChange={handleChange}
            required
            InputLabelProps={{ shrink: true }}
          >
            <MenuItem value="USD">USD</MenuItem>
            <MenuItem value="CDF">CDF</MenuItem>
          </TextField>

          <TextField
            fullWidth
            select
            label="Statut"
            name="status"
            value={formData.status}
            onChange={handleChange}
            required
            InputLabelProps={{ shrink: true }}
          >
            {unitStatuses.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <FormControl fullWidth>
            <InputLabel id="unit-amenities-label" shrink>Commodités</InputLabel>
            <Select
              labelId="unit-amenities-label"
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
                      const amenity = unitAmenities.find(a => a.value === value);
                      return <Chip key={value} label={amenity?.label || value} size="small" />;
                    })
                  )}
                </Box>
              )}
            >
              {unitAmenities.map((amenity) => (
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
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button 
          onClick={onClose}
          variant="outlined"
          disabled={loading}
          sx={{ borderRadius: 2, px: 3 }}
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
          {unit ? 'Mettre à jour' : 'Créer'}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

export default UnitModal;
