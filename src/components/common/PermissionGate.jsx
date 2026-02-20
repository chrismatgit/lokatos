import { usePermissions } from '../../hooks/usePermissions';
import { Box, Typography, Paper, Button } from '@mui/material';
import { Lock as LockIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

/**
 * Component to conditionally render children based on permissions
 * @param {Object} props
 * @param {string|string[]} props.permission - Required permission(s)
 * @param {boolean} props.requireAll - If true, requires all permissions (default: false, any permission)
 * @param {React.ReactNode} props.children - Content to render if permitted
 * @param {React.ReactNode} props.fallback - Content to render if not permitted (optional)
 * @param {boolean} props.showAccessDenied - Show access denied message instead of nothing (default: false)
 */
export const PermissionGate = ({ 
  permission, 
  requireAll = false, 
  children, 
  fallback = null,
  showAccessDenied = false,
}) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();
  const navigate = useNavigate();

  // Convert single permission to array
  const permissions = Array.isArray(permission) ? permission : [permission];

  // Check permissions
  const hasAccess = requireAll 
    ? hasAllPermissions(permissions) 
    : hasAnyPermission(permissions);

  if (hasAccess) {
    return children;
  }

  // If showAccessDenied is true, show a message
  if (showAccessDenied) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 4,
          textAlign: 'center',
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'grey.50',
        }}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            bgcolor: 'error.light',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <LockIcon sx={{ fontSize: 40, color: 'error.main' }} />
        </Box>
        <Typography variant="h5" fontWeight="bold" gutterBottom>
          Accès Refusé
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Vous n'avez pas les permissions nécessaires pour accéder à cette section.
        </Typography>
        <Button
          variant="contained"
          onClick={() => navigate('/dashboard')}
          sx={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
        >
          Retour au tableau de bord
        </Button>
      </Paper>
    );
  }

  return fallback;
};

/**
 * Higher-order component for permission-based rendering
 * @param {React.Component} Component - Component to wrap
 * @param {string|string[]} permission - Required permission(s)
 * @param {boolean} requireAll - If true, requires all permissions
 */
export const withPermission = (Component, permission, requireAll = false) => {
  return function PermissionWrappedComponent(props) {
    return (
      <PermissionGate permission={permission} requireAll={requireAll} showAccessDenied>
        <Component {...props} />
      </PermissionGate>
    );
  };
};

export default PermissionGate;
