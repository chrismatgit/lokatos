import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Box,
  IconButton,
  Alert,
  Typography,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import LoadingButton from '../common/LoadingButton';

const RenewLeaseModal = ({ open, onClose, lease, onSubmit, loading = false }) => {
  const [formData, setFormData] = useState({
    newEndDate: '',
    monthlyRentUSD: lease?.monthlyRentUSD || '',
    monthlyRentCDF: lease?.monthlyRentCDF || '',
    notes: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.newEndDate) {
      newErrors.newEndDate = 'La nouvelle date de fin est requise';
    }

    // Validate that new end date is after current end date
    if (formData.newEndDate && lease?.endDate) {
      const newEnd = new Date(formData.newEndDate);
      const currentEnd = new Date(lease.endDate);
      if (newEnd <= currentEnd) {
        newErrors.newEndDate = 'La nouvelle date de fin doit être après la date de fin actuelle';
      }
    }

    if (lease?.currency === 'USD') {
      if (!formData.monthlyRentUSD || formData.monthlyRentUSD <= 0) {
        newErrors.monthlyRentUSD = 'Le loyer mensuel est requis';
      }
    } else {
      if (!formData.monthlyRentCDF || formData.monthlyRentCDF <= 0) {
        newErrors.monthlyRentCDF = 'Le loyer mensuel est requis';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      onSubmit(formData);
    }
  };

  const calculateNewDuration = () => {
    if (formData.newEndDate && lease?.endDate) {
      const currentEnd = new Date(lease.endDate);
      const newEnd = new Date(formData.newEndDate);
      const diffTime = Math.abs(newEnd - currentEnd);
      const diffMonths = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30));
      return diffMonths;
    }
    return 0;
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="sm" 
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
            Renouveler le contrat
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
            type="date"
            label="Nouvelle date de fin"
            name="newEndDate"
            value={formData.newEndDate}
            onChange={handleChange}
            error={!!errors.newEndDate}
            helperText={errors.newEndDate}
            required
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            type="number"
            label={`Loyer mensuel (${lease?.currency || 'USD'})`}
            name={lease?.currency === 'USD' ? 'monthlyRentUSD' : 'monthlyRentCDF'}
            value={lease?.currency === 'USD' ? formData.monthlyRentUSD : formData.monthlyRentCDF}
            onChange={handleChange}
            error={!!errors.monthlyRentUSD || !!errors.monthlyRentCDF}
            helperText={errors.monthlyRentUSD || errors.monthlyRentCDF || 'Vous pouvez ajuster le loyer'}
            required
            inputProps={{ min: 0, step: 0.01 }}
          />

          {calculateNewDuration() > 0 && (
            <Alert severity="success">
              Extension: <strong>{calculateNewDuration()} mois</strong>
            </Alert>
          )}

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Raison du renouvellement, changements, etc..."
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
          color="primary"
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
          Renouveler
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

export default RenewLeaseModal;
