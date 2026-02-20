import { Box, Typography, Button } from '@mui/material';
import { HourglassEmpty } from '@mui/icons-material';

const EmptyState = ({ 
  message = 'Aucune donnée disponible', 
  icon = <HourglassEmpty sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />,
  action,
  actionLabel
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '300px',
        py: 4
      }}
    >
      {icon}
      <Typography variant="h6" color="text.secondary" gutterBottom>
        {message}
      </Typography>
      {action && actionLabel && (
        <Button 
          variant="contained" 
          onClick={action}
          sx={{ mt: 2 }}
        >
          {actionLabel}
        </Button>
      )}
    </Box>
  );
};

export default EmptyState;
