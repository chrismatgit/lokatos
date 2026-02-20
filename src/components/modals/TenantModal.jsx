import { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  IconButton,
  Typography,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { fetchAllUnits } from '../../redux/slices/unitSlice';

const idTypes = [
  { value: 'national_id', label: 'Carte d\'identité nationale' },
  { value: 'passport', label: 'Passeport' },
  { value: 'driving_license', label: 'Permis de conduire' },
];

const TenantModal = ({ open, onClose, tenant, onSubmit }) => {
  const dispatch = useDispatch();
  const { buildings } = useSelector((state) => state.buildings);
  const { allUnits } = useSelector((state) => state.units);
  const { isLoading } = useSelector((state) => state.tenants);

  const [formData, setFormData] = useState({
    // User information
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    
    // Tenant specific
    buildingId: '',
    unitId: '',
    idType: 'national_id',
    idNumber: '',
    dateOfBirth: '',
    occupation: '',
    employer: '',
    monthlyIncome: '',
    rentDueDay: 1,
    
    // Emergency contact
    emergencyContactName: '',
    emergencyContactRelationship: '',
    emergencyContactPhone: '',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  // Compute available units based on selected building
  const availableUnits = useMemo(() => {
    if (formData.buildingId && allUnits.length > 0) {
      const filtered = allUnits.filter(
        (unit) => 
          (unit.buildingId?._id || unit.buildingId) === formData.buildingId &&
          (unit.status === 'vacant' || unit._id === formData.unitId)
      );
      return filtered;
    }
    return [];
  }, [formData.buildingId, allUnits, formData.unitId]);

  useEffect(() => {
    if (tenant) {
      setFormData({
        firstName: tenant.userId?.firstName || '',
        lastName: tenant.userId?.lastName || '',
        email: tenant.userId?.email || '',
        phone: tenant.userId?.phone || '',
        password: '', // Don't populate password for edit
        buildingId: tenant.buildingId?._id || tenant.buildingId || '',
        unitId: tenant.unitId?._id || tenant.unitId || '',
        idType: tenant.idType || 'national_id',
        idNumber: tenant.idNumber || '',
        dateOfBirth: tenant.dateOfBirth ? new Date(tenant.dateOfBirth).toISOString().split('T')[0] : '',
        occupation: tenant.occupation || '',
        employer: tenant.employer || '',
        monthlyIncome: tenant.monthlyIncome || '',
        rentDueDay: tenant.rentDueDay || 1,
        emergencyContactName: tenant.emergencyContact?.name || '',
        emergencyContactRelationship: tenant.emergencyContact?.relationship || '',
        emergencyContactPhone: tenant.emergencyContact?.phone || '',
      });
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: '',
        buildingId: '',
        unitId: '',
        idType: 'national_id',
        idNumber: '',
        dateOfBirth: '',
        occupation: '',
        employer: '',
        monthlyIncome: '',
        rentDueDay: 1,
        emergencyContactName: '',
        emergencyContactRelationship: '',
        emergencyContactPhone: '',
      });
    }
    setErrors({});
    setServerError('');
  }, [tenant, open]);

  // Fetch all units when modal opens
  useEffect(() => {
    if (open) {
      dispatch(fetchAllUnits());
    }
  }, [dispatch, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    // Reset unitId when building changes
    if (name === 'buildingId') {
      setFormData((prev) => ({
        ...prev,
        unitId: '',
      }));
    }
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    // User validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Le prénom est requis';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Le nom est requis';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'L\'email est requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Le téléphone est requis';
    }
    if (!tenant && !formData.password) {
      newErrors.password = 'Le mot de passe est requis';
    } else if (!tenant && formData.password.length < 6) {
      newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères';
    }

    // Tenant validation
    if (!formData.buildingId) {
      newErrors.buildingId = 'L\'immeuble est requis';
    }
    if (!formData.unitId) {
      newErrors.unitId = 'L\'unité est requise';
    }
    if (!formData.idNumber.trim()) {
      newErrors.idNumber = 'Le numéro d\'identification est requis';
    }
    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = 'La date de naissance est requise';
    }
    if (formData.monthlyIncome && formData.monthlyIncome < 0) {
      newErrors.monthlyIncome = 'Le revenu mensuel doit être positif';
    }
    if (formData.rentDueDay < 1 || formData.rentDueDay > 28) {
      newErrors.rentDueDay = 'Le jour de paiement doit être entre 1 et 28';
    }

    // Emergency contact validation
    if (formData.emergencyContactName && !formData.emergencyContactPhone) {
      newErrors.emergencyContactPhone = 'Le téléphone du contact d\'urgence est requis';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (validate()) {
      setServerError('');
      const submitData = {
        ...formData,
        emergencyContact: formData.emergencyContactName ? {
          name: formData.emergencyContactName,
          relationship: formData.emergencyContactRelationship,
          phone: formData.emergencyContactPhone,
        } : undefined,
      };
      
      // Remove the individual emergency contact fields
      delete submitData.emergencyContactName;
      delete submitData.emergencyContactRelationship;
      delete submitData.emergencyContactPhone;
      
      try {
        await onSubmit(submitData);
      } catch (error) {
        // Handle server validation errors
        if (error?.errors && Array.isArray(error.errors)) {
          const fieldErrors = {};
          error.errors.forEach(err => {
            if (err.path) {
              fieldErrors[err.path] = err.msg;
            }
          });
          setErrors(prev => ({ ...prev, ...fieldErrors }));
        }
        setServerError(error?.message || 'Une erreur est survenue');
      }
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
            {tenant ? 'Modifier le locataire' : 'Nouveau locataire'}
          </Typography>
          <IconButton onClick={onClose} size="small" sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* User Information */}
          <Box>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              Informations personnelles
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Box>

          <TextField
            fullWidth
            label="Prénom"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            error={!!errors.firstName}
            helperText={errors.firstName}
            required
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            label="Nom"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            error={!!errors.lastName}
            helperText={errors.lastName}
            required
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            error={!!errors.email}
            helperText={errors.email}
            required
            disabled={!!tenant}
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            label="Téléphone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            error={!!errors.phone}
            helperText={errors.phone}
            placeholder="+243 XXX XXX XXX"
            required
            InputLabelProps={{ shrink: true }}
          />

          {!tenant && (
            <TextField
              fullWidth
              label="Mot de passe"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              error={!!errors.password}
              helperText={errors.password || 'Minimum 6 caractères'}
              required
              InputLabelProps={{ shrink: true }}
            />
          )}

          {/* Location & Identification */}
          <Box>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              Logement & Identification
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Box>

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
            select
            label="Unité"
            name="unitId"
            value={formData.unitId}
            onChange={handleChange}
            error={!!errors.unitId}
            helperText={errors.unitId}
            required
            disabled={!formData.buildingId}
            InputLabelProps={{ shrink: true }}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="" disabled>Sélectionner une unité</MenuItem>
            {availableUnits.map((unit) => (
              <MenuItem key={unit._id} value={unit._id}>
                {unit.unitNumber} - {unit.type}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            select
            label="Type d'identification"
            name="idType"
            value={formData.idType}
            onChange={handleChange}
            required
            InputLabelProps={{ shrink: true }}
          >
            {idTypes.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            label="Numéro d'identification"
            name="idNumber"
            value={formData.idNumber}
            onChange={handleChange}
            error={!!errors.idNumber}
            helperText={errors.idNumber}
            required
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            type="date"
            label="Date de naissance"
            name="dateOfBirth"
            value={formData.dateOfBirth}
            onChange={handleChange}
            error={!!errors.dateOfBirth}
            helperText={errors.dateOfBirth}
            InputLabelProps={{ shrink: true }}
            required
          />

          {/* Employment Information */}
          <Box>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              Informations professionnelles
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Box>

          <TextField
            fullWidth
            label="Profession"
            name="occupation"
            value={formData.occupation}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            label="Employeur"
            name="employer"
            value={formData.employer}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            type="number"
            label="Revenu mensuel (USD)"
            name="monthlyIncome"
            value={formData.monthlyIncome}
            onChange={handleChange}
            error={!!errors.monthlyIncome}
            helperText={errors.monthlyIncome}
            inputProps={{ min: 0 }}
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            type="number"
            label="Jour de paiement du loyer"
            name="rentDueDay"
            value={formData.rentDueDay}
            onChange={handleChange}
            error={!!errors.rentDueDay}
            helperText={errors.rentDueDay || 'Entre 1 et 28'}
            inputProps={{ min: 1, max: 28 }}
            required
            InputLabelProps={{ shrink: true }}
          />

          {/* Emergency Contact */}
          <Box>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              Contact d'urgence
            </Typography>
            <Divider sx={{ mb: 2 }} />
          </Box>

          <TextField
            fullWidth
            label="Nom complet"
            name="emergencyContactName"
            value={formData.emergencyContactName}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            label="Relation"
            name="emergencyContactRelationship"
            value={formData.emergencyContactRelationship}
            onChange={handleChange}
            placeholder="Ex: Père, Mère, Conjoint"
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            label="Téléphone"
            name="emergencyContactPhone"
            value={formData.emergencyContactPhone}
            onChange={handleChange}
            error={!!errors.emergencyContactPhone}
            helperText={errors.emergencyContactPhone}
            placeholder="+243 XXX XXX XXX"
            InputLabelProps={{ shrink: true }}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        {serverError && (
          <Alert severity="error" sx={{ flex: 1, mr: 2, borderRadius: 2 }}>
            {serverError}
          </Alert>
        )}
        <Button 
          onClick={onClose} 
          disabled={isLoading}
          variant="outlined"
          sx={{ borderRadius: 2, px: 3 }}
        >
          Annuler
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained"
          disabled={isLoading}
          startIcon={isLoading ? <CircularProgress size={20} /> : null}
          sx={{
            borderRadius: 2,
            px: 3,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4192 100%)',
            },
          }}
        >
          {isLoading ? 'Chargement...' : (tenant ? 'Mettre à jour' : 'Créer')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TenantModal;
