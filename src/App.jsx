import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { ToastContainer } from 'react-toastify';
import { Toaster } from 'react-hot-toast';
import 'react-toastify/dist/ReactToastify.css';

// RBAC - Role Based Access Control
import { PERMISSIONS, hasAnyPermission } from './constants/permissions';

// Layout
import MainLayout from './components/layout/MainLayout';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Dashboard
import Dashboard from './pages/dashboard/Dashboard';

// Buildings
import Buildings from './pages/buildings/Buildings';
import BuildingDetails from './pages/buildings/BuildingDetails';

// Units
import Units from './pages/units/Units';
import UnitDetails from './pages/units/UnitDetails';

// Tenants
import Tenants from './pages/tenants/Tenants';
import TenantDetails from './pages/tenants/TenantDetails';

// Leases
import Leases from './pages/leases/Leases';
import LeaseDetails from './pages/leases/LeaseDetails';

// Payments
import Payments from './pages/payments/Payments';
import PaymentDetails from './pages/payments/PaymentDetails';

// Expenses
import Expenses from './pages/expenses/Expenses';

// Assets
import Assets from './pages/assets/Assets';

// Maintenance
import Maintenance from './pages/maintenance/Maintenance';
import MaintenanceDetails from './pages/maintenance/MaintenanceDetails';

// Reports
import Reports from './pages/reports/Reports';

// Users
import Users from './pages/users/Users';

// Settings
import Settings from './pages/settings/Settings';

// Profile
import Profile from './pages/profile/Profile';

// Documents
import Documents from './pages/documents/Documents';

// Notifications
import Notifications from './pages/notifications/Notifications';

// Activity Logs
import ActivityLogs from './pages/logs/ActivityLogs';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#667eea',
      light: '#8b9ff0',
      dark: '#4a5dc4',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#764ba2',
      light: '#9a6fc4',
      dark: '#5a3580',
      contrastText: '#ffffff',
    },
    success: {
      main: '#10b981',
      light: '#34d399',
      dark: '#059669',
    },
    warning: {
      main: '#f59e0b',
      light: '#fbbf24',
      dark: '#d97706',
    },
    error: {
      main: '#ef4444',
      light: '#f87171',
      dark: '#dc2626',
    },
    info: {
      main: '#3b82f6',
      light: '#60a5fa',
      dark: '#2563eb',
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
    text: {
      primary: '#1e293b',
      secondary: '#64748b',
    },
    divider: '#e2e8f0',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 600 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    '0 25px 50px -12px rgb(0 0 0 / 0.25)',
    ...Array(18).fill('0 25px 50px -12px rgb(0 0 0 / 0.25)'),
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          padding: '10px 20px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
          },
        },
        contained: {
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4192 100%)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: '#667eea',
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#667eea',
              borderWidth: 2,
            },
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          padding: 8,
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontSize: '1.25rem',
          fontWeight: 600,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          backgroundColor: '#f8fafc',
        },
      },
    },
  },
});

// Protected Route Component with Permission Support
const ProtectedRoute = ({ children, allowedRoles, requiredPermissions }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role-based access (legacy support)
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  // Check permission-based access
  if (requiredPermissions && requiredPermissions.length > 0) {
    if (!hasAnyPermission(user?.role, requiredPermissions)) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};

// Public Route Component (redirect if already authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />

          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route
              path="buildings"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'landlord']}>
                  <Buildings />
                </ProtectedRoute>
              }
            />
            <Route
              path="buildings/:id"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'landlord']}>
                  <BuildingDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="units"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'landlord']}>
                  <Units />
                </ProtectedRoute>
              }
            />
            <Route
              path="units/:id"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'landlord']}>
                  <UnitDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="tenants"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'landlord']}>
                  <Tenants />
                </ProtectedRoute>
              }
            />
            <Route
              path="tenants/:id"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'landlord']}>
                  <TenantDetails />
                </ProtectedRoute>
              }
            />
            <Route path="leases" element={<Leases />} />
            <Route
              path="leases/:id"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'landlord']}>
                  <LeaseDetails />
                </ProtectedRoute>
              }
            />
            <Route path="payments" element={<Payments />} />
            <Route
              path="payments/:id"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'landlord', 'accountant']}>
                  <PaymentDetails />
                </ProtectedRoute>
              }
            />
            <Route
              path="expenses"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'landlord', 'accountant']}>
                  <Expenses />
                </ProtectedRoute>
              }
            />
            <Route
              path="assets"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'landlord']}>
                  <Assets />
                </ProtectedRoute>
              }
            />
            <Route path="maintenance" element={<Maintenance />} />
            <Route
              path="maintenance/:id"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'maintenance', 'tenant']}>
                  <MaintenanceDetails />
                </ProtectedRoute>
              }
            />
            <Route path="documents" element={<Documents />} />
            <Route path="notifications" element={<Notifications />} />
            <Route
              path="reports"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager', 'landlord', 'accountant']}>
                  <Reports />
                </ProtectedRoute>
              }
            />
            <Route
              path="users"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager']}>
                  <Users />
                </ProtectedRoute>
              }
            />
            <Route
              path="settings"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager']}>
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route
              path="activity-logs"
              element={
                <ProtectedRoute allowedRoles={['admin', 'manager']}>
                  <ActivityLogs />
                </ProtectedRoute>
              }
            />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#4caf50',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#f44336',
              secondary: '#fff',
            },
          },
        }}
      />
    </ThemeProvider>
  );
}

export default App;
