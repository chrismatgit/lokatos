import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, Box } from '@mui/material';
import { Warning } from '@mui/icons-material';
import LoadingButton from './LoadingButton';

const ConfirmModal = ({ 
  open, 
  onClose, 
  onConfirm, 
  title = 'Confirmation', 
  message = 'Êtes-vous sûr de vouloir continuer?',
  confirmText = 'Confirmer',
  cancelText = 'Annuler',
  confirmColor = 'primary',
  icon = <Warning color="warning" sx={{ fontSize: 48, mb: 2 }} />,
  loading = false,
}) => {
  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden',
        }
      }}
    >
      <DialogTitle sx={{ textAlign: 'center', pt: 4, pb: 1 }}>
        <Box 
          sx={{ 
            display: 'inline-flex',
            p: 2,
            borderRadius: '50%',
            backgroundColor: confirmColor === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
            mb: 2,
          }}
        >
          {icon}
        </Box>
        <Typography variant="h6" component="div" fontWeight={600}>
          {title}
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body1" color="text.secondary" align="center" sx={{ px: 2 }}>
          {message}
        </Typography>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: 3, px: 3, gap: 1.5 }}>
        <Button 
          onClick={onClose} 
          variant="outlined" 
          color="inherit"
          disabled={loading}
          sx={{ 
            borderRadius: 2, 
            px: 3,
            minWidth: 100,
          }}
        >
          {cancelText}
        </Button>
        <LoadingButton 
          onClick={onConfirm} 
          variant="contained" 
          color={confirmColor}
          loading={loading}
          autoFocus
          sx={{ 
            borderRadius: 2, 
            px: 3,
            minWidth: 100,
            ...(confirmColor === 'primary' && {
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4192 100%)',
              },
            }),
          }}
        >
          {confirmText}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmModal;
