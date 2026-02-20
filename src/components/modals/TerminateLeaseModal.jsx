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
import { Close as CloseIcon, Warning as WarningIcon } from '@mui/icons-material';
import LoadingButton from '../common/LoadingButton';

const TerminateLeaseModal = ({ open, onClose, onSubmit, loading = false }) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setReason(e.target.value);
    if (error) setError('');
  };

  const handleSubmit = () => {
    if (!reason.trim()) {
      setError('La raison de la résiliation est requise');
      return;
    }
    onSubmit(reason);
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
          background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
          color: 'white',
          py: 2,
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box display="flex" alignItems="center" gap={1}>
            <WarningIcon />
            <Typography variant="h6" fontWeight={600}>
              Résilier le contrat
            </Typography>
          </Box>
          <IconButton onClick={onClose} size="small" sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ py: 3 }}>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Cette action est irréversible. Veuillez fournir une raison pour la résiliation du contrat.
        </Alert>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <TextField
          fullWidth
          multiline
          rows={4}
          label="Raison de la résiliation"
          value={reason}
          onChange={handleChange}
          error={!!error}
          placeholder="Expliquez la raison de la résiliation du contrat..."
        />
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
          color="error"
          loading={loading}
          sx={{ borderRadius: 2, px: 3 }}
        >
          Confirmer la résiliation
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

export default TerminateLeaseModal;
