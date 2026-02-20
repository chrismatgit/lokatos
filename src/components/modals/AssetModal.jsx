import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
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
  FormHelperText,
  Avatar,
} from '@mui/material';
import {
  Close as CloseIcon,
  CloudUpload as UploadIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { fetchBuildings } from '../../redux/slices/buildingSlice';
import { fetchUnits } from '../../redux/slices/unitSlice';
import LoadingButton from '../common/LoadingButton';

const ASSET_CATEGORIES = [
  { value: 'furniture', label: 'Mobilier' },
  { value: 'appliance', label: 'Électroménager' },
  { value: 'electronics', label: 'Électronique' },
  { value: 'plumbing', label: 'Plomberie' },
  { value: 'electrical', label: 'Électricité' },
  { value: 'security', label: 'Sécurité' },
  { value: 'tools', label: 'Outils' },
  { value: 'other', label: 'Autre' },
];

const ASSET_STATUSES = [
  { value: 'good', label: 'Bon état' },
  { value: 'fair', label: 'État moyen' },
  { value: 'poor', label: 'Mauvais état' },
  { value: 'damaged', label: 'Endommagé' },
  { value: 'out_of_service', label: 'Hors service' },
];

const AssetModal = ({ open, onClose, onSubmit, initialData = null, loading = false }) => {
  const dispatch = useDispatch();
  const { buildings } = useSelector((state) => state.buildings);
  const { units } = useSelector((state) => state.units);

  const getInitialFormData = () => {
    if (initialData) {
      return {
        name: initialData.name || '',
        description: initialData.description || '',
        buildingId: initialData.buildingId?._id || initialData.buildingId || '',
        unitId: initialData.unitId?._id || initialData.unitId || '',
        category: initialData.category || 'other',
        status: initialData.status || 'good',
        purchaseDate: initialData.purchaseDate ? initialData.purchaseDate.split('T')[0] : '',
        purchasePrice: initialData.purchasePrice || '',
        currency: initialData.currency || 'USD',
        serialNumber: initialData.serialNumber || '',
        brand: initialData.brand || '',
        model: initialData.model || '',
        quantity: initialData.quantity || 1,
        notes: initialData.notes || '',
      };
    }
    return {
      name: '',
      description: '',
      buildingId: '',
      unitId: '',
      category: 'other',
      status: 'good',
      purchaseDate: '',
      purchasePrice: '',
      currency: 'USD',
      serialNumber: '',
      brand: '',
      model: '',
      quantity: 1,
      notes: '',
    };
  };

  const [formData, setFormData] = useState(getInitialFormData());
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(initialData?.image?.url || null);
  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState('');

  // Reset form when dialog enters (TransitionProps.onEnter avoids setState-in-effect lint)
  const handleDialogEnter = () => {
    setFormData(getInitialFormData());
    setImageFile(null);
    setImagePreview(initialData?.image?.url || null);
    setFormErrors({});
    setServerError('');
    if (!buildings?.length) dispatch(fetchBuildings({ limit: 100 }));
    if (!units?.length) dispatch(fetchUnits({ limit: 500 }));
  };

  const filteredUnits = formData.buildingId
    ? units?.filter(
        (u) => (u.buildingId?._id || u.buildingId) === formData.buildingId
      ) || []
    : [];

  // Ensure unitId is valid for the Select (prevent MUI out-of-range warning)
  const unitIdValue = formData.unitId && filteredUnits.some((u) => u._id === formData.unitId)
    ? formData.unitId
    : '';

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === 'buildingId' && value !== formData.buildingId) {
      setFormData((prev) => ({ ...prev, buildingId: value, unitId: '' }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setServerError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setFormErrors((prev) => ({ ...prev, image: 'Seules les images sont autorisées' }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setFormErrors((prev) => ({ ...prev, image: 'L\'image ne peut pas dépasser 5 Mo' }));
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setFormErrors((prev) => ({ ...prev, image: '' }));
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Le nom est requis';
    }
    if (!formData.buildingId) {
      errors.buildingId = 'Le bâtiment est requis';
    }
    if (formData.purchasePrice && formData.purchasePrice < 0) {
      errors.purchasePrice = 'Le prix doit être positif';
    }
    if (formData.quantity < 1) {
      errors.quantity = 'La quantité minimale est 1';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) return;

    try {
      const payload = new FormData();
      payload.append('name', formData.name);
      payload.append('buildingId', formData.buildingId);
      payload.append('category', formData.category);
      payload.append('status', formData.status);
      payload.append('currency', formData.currency);
      payload.append('quantity', formData.quantity);

      if (formData.description) payload.append('description', formData.description);
      if (formData.unitId) payload.append('unitId', formData.unitId);
      if (formData.purchaseDate) payload.append('purchaseDate', formData.purchaseDate);
      if (formData.purchasePrice) payload.append('purchasePrice', formData.purchasePrice);
      if (formData.serialNumber) payload.append('serialNumber', formData.serialNumber);
      if (formData.brand) payload.append('brand', formData.brand);
      if (formData.model) payload.append('model', formData.model);
      if (formData.notes) payload.append('notes', formData.notes);
      if (imageFile) payload.append('image', imageFile);

      await onSubmit(payload);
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
      name: '', description: '', buildingId: '', unitId: '',
      category: 'other', status: 'good', purchaseDate: '',
      purchasePrice: '', currency: 'USD', serialNumber: '',
      brand: '', model: '', quantity: 1, notes: '',
    });
    setImageFile(null);
    setImagePreview(null);
    setFormErrors({});
    setServerError('');
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      TransitionProps={{ onEnter: handleDialogEnter }}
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
            {initialData ? 'Modifier l\'actif' : 'Nouvel actif'}
          </Typography>
          <IconButton onClick={handleClose} size="small" sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent dividers sx={{ py: 3, maxHeight: '70vh', overflow: 'auto' }}>
          {serverError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {serverError}
            </Alert>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* Name */}
            <TextField
              fullWidth
              required
              label="Nom de l'actif"
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={!!formErrors.name}
              helperText={formErrors.name}
              InputLabelProps={{ shrink: true }}
              placeholder="Ex: Réfrigérateur Samsung, Canapé salon..."
            />

            {/* Building Selection */}
            <FormControl fullWidth required error={!!formErrors.buildingId}>
              <InputLabel shrink>Bâtiment</InputLabel>
              <Select
                name="buildingId"
                value={formData.buildingId}
                onChange={handleChange}
                label="Bâtiment"
                notched
                displayEmpty
              >
                <MenuItem value="" disabled>
                  Sélectionner un bâtiment
                </MenuItem>
                {buildings?.map((building) => (
                  <MenuItem key={building._id} value={building._id}>
                    {building.name} - {building.city}
                  </MenuItem>
                ))}
              </Select>
              {formErrors.buildingId && (
                <FormHelperText>{formErrors.buildingId}</FormHelperText>
              )}
            </FormControl>

            {/* Unit Selection (Optional) */}
            <FormControl fullWidth>
              <InputLabel shrink>Unité (optionnel)</InputLabel>
              <Select
                name="unitId"
                value={unitIdValue}
                onChange={handleChange}
                label="Unité (optionnel)"
                notched
                displayEmpty
                disabled={!formData.buildingId}
              >
                <MenuItem value="">
                  Tout le bâtiment
                </MenuItem>
                {filteredUnits.map((unit) => (
                  <MenuItem key={unit._id} value={unit._id}>
                    {unit.unitNumber} - {unit.type}
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>
                Laisser vide si l'actif appartient au bâtiment globalement
              </FormHelperText>
            </FormControl>

            {/* Category and Status */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel shrink>Catégorie</InputLabel>
                <Select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  label="Catégorie"
                  notched
                >
                  {ASSET_CATEGORIES.map((cat) => (
                    <MenuItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel shrink>État</InputLabel>
                <Select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  label="État"
                  notched
                >
                  {ASSET_STATUSES.map((s) => (
                    <MenuItem key={s.value} value={s.value}>
                      {s.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>

            {/* Brand and Model */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Marque"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                placeholder="Ex: Samsung, LG..."
              />
              <TextField
                fullWidth
                label="Modèle"
                name="model"
                value={formData.model}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Box>

            {/* Serial Number and Quantity */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Numéro de série"
                name="serialNumber"
                value={formData.serialNumber}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
                sx={{ flex: 2 }}
              />
              <TextField
                fullWidth
                type="number"
                label="Quantité"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                error={!!formErrors.quantity}
                helperText={formErrors.quantity}
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: 1 }}
                sx={{ flex: 1 }}
              />
            </Box>

            {/* Purchase Info */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                type="number"
                label="Prix d'achat"
                name="purchasePrice"
                value={formData.purchasePrice}
                onChange={handleChange}
                error={!!formErrors.purchasePrice}
                helperText={formErrors.purchasePrice}
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: 0, step: 0.01 }}
                sx={{ flex: 2 }}
              />
              <FormControl sx={{ flex: 1 }}>
                <InputLabel shrink>Devise</InputLabel>
                <Select
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  label="Devise"
                  notched
                >
                  <MenuItem value="USD">USD</MenuItem>
                  <MenuItem value="CDF">CDF</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <TextField
              fullWidth
              type="date"
              label="Date d'achat"
              name="purchaseDate"
              value={formData.purchaseDate}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />

            {/* Image Upload */}
            <Box>
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                Image de l'actif (optionnel)
              </Typography>
              {imagePreview ? (
                <Box sx={{ position: 'relative', display: 'inline-block' }}>
                  <Avatar
                    src={imagePreview}
                    variant="rounded"
                    sx={{ width: 120, height: 120 }}
                  />
                  <IconButton
                    size="small"
                    onClick={handleRemoveImage}
                    sx={{
                      position: 'absolute',
                      top: -8,
                      right: -8,
                      bgcolor: 'error.main',
                      color: 'white',
                      '&:hover': { bgcolor: 'error.dark' },
                      width: 24,
                      height: 24,
                    }}
                  >
                    <DeleteIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Box>
              ) : (
                <Button
                  component="label"
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  sx={{ borderRadius: 2 }}
                >
                  Choisir une image
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </Button>
              )}
              {formErrors.image && (
                <Typography variant="caption" color="error" sx={{ display: 'block', mt: 0.5 }}>
                  {formErrors.image}
                </Typography>
              )}
            </Box>

            {/* Description */}
            <TextField
              fullWidth
              multiline
              rows={2}
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              helperText={`${formData.description.length}/500`}
              inputProps={{ maxLength: 500 }}
              InputLabelProps={{ shrink: true }}
            />

            {/* Notes */}
            <TextField
              fullWidth
              multiline
              rows={2}
              label="Notes"
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              helperText={`${formData.notes.length}/1000`}
              inputProps={{ maxLength: 1000 }}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button
            onClick={handleClose}
            variant="outlined"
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
      </form>
    </Dialog>
  );
};

export default AssetModal;
