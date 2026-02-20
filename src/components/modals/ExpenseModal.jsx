import { useState, useEffect } from 'react';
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
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { fetchBuildings } from '../../redux/slices/buildingSlice';
import { fetchUnits } from '../../redux/slices/unitSlice';
import LoadingButton from '../common/LoadingButton';

const EXPENSE_TYPES = [
  { value: 'repair', label: 'Réparation' },
  { value: 'cleaning', label: 'Nettoyage' },
  { value: 'security', label: 'Sécurité' },
  { value: 'electricity', label: 'Électricité' },
  { value: 'water', label: 'Eau' },
  { value: 'insurance', label: 'Assurance' },
  { value: 'tax', label: 'Taxes' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'other', label: 'Autre' },
];

const ExpenseModal = ({ open, onClose, onSubmit, initialData = null }) => {
  const dispatch = useDispatch();
  const { buildings } = useSelector((state) => state.buildings);
  const { units } = useSelector((state) => state.units);

  const getInitialFormData = () => {
    if (initialData) {
      return {
        buildingId: initialData.buildingId?._id || initialData.buildingId || '',
        unitId: initialData.unitId?._id || initialData.unitId || '',
        type: initialData.type || 'other',
        amount: initialData.amount || '',
        currency: initialData.currency || 'USD',
        description: initialData.description || '',
        date: initialData.date ? initialData.date.split('T')[0] : new Date().toISOString().split('T')[0],
        vendorName: initialData.vendor?.name || '',
        vendorContact: initialData.vendor?.contact || '',
      };
    }
    return {
      buildingId: '',
      unitId: '',
      type: 'other',
      amount: '',
      currency: 'USD',
      description: '',
      date: new Date().toISOString().split('T')[0],
      vendorName: '',
      vendorContact: '',
    };
  };

  const [formData, setFormData] = useState(getInitialFormData());
  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setFormData(getInitialFormData());
      setFormErrors({});
      setServerError('');
      // Fetch buildings and units
      if (!buildings?.length) dispatch(fetchBuildings({ limit: 100 }));
      if (!units?.length) dispatch(fetchUnits({ limit: 500 }));
    }
  }, [initialData, open, dispatch]);

  // Filter units by selected building
  const filteredUnits = formData.buildingId
    ? units?.filter(
        (u) => (u.buildingId?._id || u.buildingId) === formData.buildingId
      ) || []
    : [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Reset unitId if building changes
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

  const validateForm = () => {
    const errors = {};

    if (!formData.buildingId) {
      errors.buildingId = 'Le bâtiment est requis';
    }

    if (!formData.amount || formData.amount <= 0) {
      errors.amount = 'Le montant doit être supérieur à 0';
    }

    if (!formData.description.trim()) {
      errors.description = 'La description est requise';
    } else if (formData.description.length > 500) {
      errors.description = 'La description ne peut pas dépasser 500 caractères';
    }

    if (!formData.date) {
      errors.date = 'La date est requise';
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

    setSubmitting(true);
    try {
      const payload = {
        buildingId: formData.buildingId,
        type: formData.type,
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        description: formData.description,
        date: formData.date,
        // Always include unitId - empty string means building-wide
        unitId: formData.unitId || null,
      };

      // Include vendor if provided
      if (formData.vendorName || formData.vendorContact) {
        payload.vendor = {
          name: formData.vendorName,
          contact: formData.vendorContact,
        };
      }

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
      buildingId: '',
      unitId: '',
      type: 'other',
      amount: '',
      currency: 'USD',
      description: '',
      date: new Date().toISOString().split('T')[0],
      vendorName: '',
      vendorContact: '',
    });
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
            {initialData ? 'Modifier la dépense' : 'Nouvelle dépense'}
          </Typography>
          <IconButton onClick={handleClose} size="small" sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent dividers sx={{ py: 3 }}>
          {serverError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {serverError}
            </Alert>
          )}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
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
                value={formData.unitId}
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
                Laisser vide pour une dépense globale du bâtiment
              </FormHelperText>
            </FormControl>

            {/* Expense Type */}
            <FormControl fullWidth>
              <InputLabel shrink>Type de dépense</InputLabel>
              <Select
                name="type"
                value={formData.type}
                onChange={handleChange}
                label="Type de dépense"
                notched
              >
                {EXPENSE_TYPES.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Amount and Currency */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                required
                type="number"
                label="Montant"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                error={!!formErrors.amount}
                helperText={formErrors.amount}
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

            {/* Date */}
            <TextField
              fullWidth
              required
              type="date"
              label="Date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              error={!!formErrors.date}
              helperText={formErrors.date}
              InputLabelProps={{ shrink: true }}
            />

            {/* Description */}
            <TextField
              fullWidth
              required
              multiline
              rows={3}
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              error={!!formErrors.description}
              helperText={formErrors.description || `${formData.description.length}/500`}
              inputProps={{ maxLength: 500 }}
              InputLabelProps={{ shrink: true }}
            />

            {/* Vendor Info */}
            <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 1 }}>
              Informations fournisseur (optionnel)
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Nom du fournisseur"
                name="vendorName"
                value={formData.vendorName}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                fullWidth
                label="Contact"
                name="vendorContact"
                value={formData.vendorContact}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
            </Box>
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
            loading={submitting}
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

export default ExpenseModal;
