import { Alert, AlertTitle, Box } from '@mui/material';

const ErrorAlert = ({ error, title = 'Erreur', onRetry }) => {
  if (!error) return null;

  const errorMessage = typeof error === 'string' 
    ? error 
    : error.message || 'Une erreur est survenue';

  return (
    <Box sx={{ my: 2 }}>
      <Alert 
        severity="error"
        action={onRetry && (
          <button onClick={onRetry}>Réessayer</button>
        )}
      >
        <AlertTitle>{title}</AlertTitle>
        {errorMessage}
      </Alert>
    </Box>
  );
};

export default ErrorAlert;
