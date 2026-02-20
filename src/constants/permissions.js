
/**
 * Role-based permissions configuration for LOKATOS
 * 
 * Roles:
 * - admin: Full system access
 * - manager: Property management, can manage users (except admins)
 * - landlord: Can view/manage their own properties
 * - accountant: Financial reports and payments only
 * - tenant: Limited access to their own data
 */

// Define all possible permissions
export const PERMISSIONS = {
  // Dashboard
  VIEW_DASHBOARD: 'view_dashboard',
  VIEW_FULL_STATS: 'view_full_stats',

  // Buildings
  VIEW_BUILDINGS: 'view_buildings',
  CREATE_BUILDING: 'create_building',
  EDIT_BUILDING: 'edit_building',
  DELETE_BUILDING: 'delete_building',

  // Units
  VIEW_UNITS: 'view_units',
  CREATE_UNIT: 'create_unit',
  EDIT_UNIT: 'edit_unit',
  DELETE_UNIT: 'delete_unit',

  // Tenants
  VIEW_TENANTS: 'view_tenants',
  CREATE_TENANT: 'create_tenant',
  EDIT_TENANT: 'edit_tenant',
  DELETE_TENANT: 'delete_tenant',

  // Leases
  VIEW_LEASES: 'view_leases',
  VIEW_OWN_LEASE: 'view_own_lease',
  CREATE_LEASE: 'create_lease',
  EDIT_LEASE: 'edit_lease',
  DELETE_LEASE: 'delete_lease',
  TERMINATE_LEASE: 'terminate_lease',
  RENEW_LEASE: 'renew_lease',

  // Payments
  VIEW_PAYMENTS: 'view_payments',
  VIEW_OWN_PAYMENTS: 'view_own_payments',
  CREATE_PAYMENT: 'create_payment',
  EDIT_PAYMENT: 'edit_payment',
  DELETE_PAYMENT: 'delete_payment',
  EXPORT_PAYMENTS: 'export_payments',

  // Maintenance
  VIEW_MAINTENANCE: 'view_maintenance',
  VIEW_OWN_MAINTENANCE: 'view_own_maintenance',
  CREATE_MAINTENANCE: 'create_maintenance',
  EDIT_MAINTENANCE: 'edit_maintenance',
  DELETE_MAINTENANCE: 'delete_maintenance',
  ASSIGN_MAINTENANCE: 'assign_maintenance',
  COMPLETE_MAINTENANCE: 'complete_maintenance',

  // Documents
  VIEW_DOCUMENTS: 'view_documents',
  VIEW_OWN_DOCUMENTS: 'view_own_documents',
  UPLOAD_DOCUMENTS: 'upload_documents',
  DELETE_DOCUMENTS: 'delete_documents',

  // Reports
  VIEW_REPORTS: 'view_reports',
  EXPORT_REPORTS: 'export_reports',
  VIEW_FINANCIAL_REPORTS: 'view_financial_reports',

  // Users
  VIEW_USERS: 'view_users',
  CREATE_USER: 'create_user',
  EDIT_USER: 'edit_user',
  DELETE_USER: 'delete_user',
  SUSPEND_USER: 'suspend_user',

  // Settings
  VIEW_SETTINGS: 'view_settings',
  EDIT_SETTINGS: 'edit_settings',

  // Assets
  VIEW_ASSETS: 'view_assets',
  CREATE_ASSET: 'create_asset',
  EDIT_ASSET: 'edit_asset',
  DELETE_ASSET: 'delete_asset',

  // Activity Logs
  VIEW_ACTIVITY_LOGS: 'view_activity_logs',

  // Profile (all users)
  VIEW_PROFILE: 'view_profile',
  EDIT_PROFILE: 'edit_profile',
};

// Role-based permission mapping
export const ROLE_PERMISSIONS = {
  admin: [
    // Dashboard
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_FULL_STATS,
    // Buildings
    PERMISSIONS.VIEW_BUILDINGS,
    PERMISSIONS.CREATE_BUILDING,
    PERMISSIONS.EDIT_BUILDING,
    PERMISSIONS.DELETE_BUILDING,
    // Units
    PERMISSIONS.VIEW_UNITS,
    PERMISSIONS.CREATE_UNIT,
    PERMISSIONS.EDIT_UNIT,
    PERMISSIONS.DELETE_UNIT,
    // Tenants
    PERMISSIONS.VIEW_TENANTS,
    PERMISSIONS.CREATE_TENANT,
    PERMISSIONS.EDIT_TENANT,
    PERMISSIONS.DELETE_TENANT,
    // Leases
    PERMISSIONS.VIEW_LEASES,
    PERMISSIONS.CREATE_LEASE,
    PERMISSIONS.EDIT_LEASE,
    PERMISSIONS.DELETE_LEASE,
    PERMISSIONS.TERMINATE_LEASE,
    PERMISSIONS.RENEW_LEASE,
    // Payments
    PERMISSIONS.VIEW_PAYMENTS,
    PERMISSIONS.CREATE_PAYMENT,
    PERMISSIONS.EDIT_PAYMENT,
    PERMISSIONS.DELETE_PAYMENT,
    PERMISSIONS.EXPORT_PAYMENTS,
    // Maintenance
    PERMISSIONS.VIEW_MAINTENANCE,
    PERMISSIONS.CREATE_MAINTENANCE,
    PERMISSIONS.EDIT_MAINTENANCE,
    PERMISSIONS.DELETE_MAINTENANCE,
    PERMISSIONS.ASSIGN_MAINTENANCE,
    PERMISSIONS.COMPLETE_MAINTENANCE,
    // Documents
    PERMISSIONS.VIEW_DOCUMENTS,
    PERMISSIONS.UPLOAD_DOCUMENTS,
    PERMISSIONS.DELETE_DOCUMENTS,
    // Assets
    PERMISSIONS.VIEW_ASSETS,
    PERMISSIONS.CREATE_ASSET,
    PERMISSIONS.EDIT_ASSET,
    PERMISSIONS.DELETE_ASSET,
    // Reports
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.EXPORT_REPORTS,
    PERMISSIONS.VIEW_FINANCIAL_REPORTS,
    // Users
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.CREATE_USER,
    PERMISSIONS.EDIT_USER,
    PERMISSIONS.DELETE_USER,
    PERMISSIONS.SUSPEND_USER,
    // Settings
    PERMISSIONS.VIEW_SETTINGS,
    PERMISSIONS.EDIT_SETTINGS,
    // Activity Logs
    PERMISSIONS.VIEW_ACTIVITY_LOGS,
    // Profile
    PERMISSIONS.VIEW_PROFILE,
    PERMISSIONS.EDIT_PROFILE,
  ],

  manager: [
    // Dashboard
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_FULL_STATS,
    // Buildings
    PERMISSIONS.VIEW_BUILDINGS,
    PERMISSIONS.CREATE_BUILDING,
    PERMISSIONS.EDIT_BUILDING,
    // Units
    PERMISSIONS.VIEW_UNITS,
    PERMISSIONS.CREATE_UNIT,
    PERMISSIONS.EDIT_UNIT,
    // Tenants
    PERMISSIONS.VIEW_TENANTS,
    PERMISSIONS.CREATE_TENANT,
    PERMISSIONS.EDIT_TENANT,
    // Leases
    PERMISSIONS.VIEW_LEASES,
    PERMISSIONS.CREATE_LEASE,
    PERMISSIONS.EDIT_LEASE,
    PERMISSIONS.TERMINATE_LEASE,
    PERMISSIONS.RENEW_LEASE,
    // Payments
    PERMISSIONS.VIEW_PAYMENTS,
    PERMISSIONS.CREATE_PAYMENT,
    PERMISSIONS.EDIT_PAYMENT,
    PERMISSIONS.EXPORT_PAYMENTS,
    // Maintenance
    PERMISSIONS.VIEW_MAINTENANCE,
    PERMISSIONS.CREATE_MAINTENANCE,
    PERMISSIONS.EDIT_MAINTENANCE,
    PERMISSIONS.ASSIGN_MAINTENANCE,
    PERMISSIONS.COMPLETE_MAINTENANCE,
    // Documents
    PERMISSIONS.VIEW_DOCUMENTS,
    PERMISSIONS.UPLOAD_DOCUMENTS,
    // Assets
    PERMISSIONS.VIEW_ASSETS,
    PERMISSIONS.CREATE_ASSET,
    PERMISSIONS.EDIT_ASSET,
    // Reports
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.EXPORT_REPORTS,
    PERMISSIONS.VIEW_FINANCIAL_REPORTS,
    // Users (limited)
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.CREATE_USER,
    PERMISSIONS.EDIT_USER,
    PERMISSIONS.SUSPEND_USER,
    // Settings
    PERMISSIONS.VIEW_SETTINGS,
    PERMISSIONS.EDIT_SETTINGS,
    // Activity Logs
    PERMISSIONS.VIEW_ACTIVITY_LOGS,
    // Profile
    PERMISSIONS.VIEW_PROFILE,
    PERMISSIONS.EDIT_PROFILE,
  ],

  landlord: [
    // Dashboard
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.VIEW_FULL_STATS,
    // Buildings (own only - enforced by backend)
    PERMISSIONS.VIEW_BUILDINGS,
    PERMISSIONS.EDIT_BUILDING,
    // Units
    PERMISSIONS.VIEW_UNITS,
    PERMISSIONS.CREATE_UNIT,
    PERMISSIONS.EDIT_UNIT,
    // Tenants
    PERMISSIONS.VIEW_TENANTS,
    PERMISSIONS.CREATE_TENANT,
    PERMISSIONS.EDIT_TENANT,
    // Leases
    PERMISSIONS.VIEW_LEASES,
    PERMISSIONS.CREATE_LEASE,
    PERMISSIONS.EDIT_LEASE,
    PERMISSIONS.TERMINATE_LEASE,
    PERMISSIONS.RENEW_LEASE,
    // Payments
    PERMISSIONS.VIEW_PAYMENTS,
    PERMISSIONS.CREATE_PAYMENT,
    PERMISSIONS.EXPORT_PAYMENTS,
    // Maintenance
    PERMISSIONS.VIEW_MAINTENANCE,
    PERMISSIONS.CREATE_MAINTENANCE,
    PERMISSIONS.EDIT_MAINTENANCE,
    PERMISSIONS.ASSIGN_MAINTENANCE,
    PERMISSIONS.COMPLETE_MAINTENANCE,
    // Documents
    PERMISSIONS.VIEW_DOCUMENTS,
    PERMISSIONS.UPLOAD_DOCUMENTS,
    // Assets
    PERMISSIONS.VIEW_ASSETS,
    PERMISSIONS.CREATE_ASSET,
    PERMISSIONS.EDIT_ASSET,
    // Reports
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.EXPORT_REPORTS,
    PERMISSIONS.VIEW_FINANCIAL_REPORTS,
    // Profile
    PERMISSIONS.VIEW_PROFILE,
    PERMISSIONS.EDIT_PROFILE,
  ],

  accountant: [
    // Dashboard (financial only)
    PERMISSIONS.VIEW_DASHBOARD,
    // Payments (full access)
    PERMISSIONS.VIEW_PAYMENTS,
    PERMISSIONS.CREATE_PAYMENT,
    PERMISSIONS.EDIT_PAYMENT,
    PERMISSIONS.EXPORT_PAYMENTS,
    // Reports (financial only)
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.EXPORT_REPORTS,
    PERMISSIONS.VIEW_FINANCIAL_REPORTS,
    // Tenants (view only for reference)
    PERMISSIONS.VIEW_TENANTS,
    // Leases (view only for reference)
    PERMISSIONS.VIEW_LEASES,
    // Profile
    PERMISSIONS.VIEW_PROFILE,
    PERMISSIONS.EDIT_PROFILE,
  ],

  tenant: [
    // Dashboard (own stats only)
    PERMISSIONS.VIEW_DASHBOARD,
    // Leases (own only)
    PERMISSIONS.VIEW_OWN_LEASE,
    // Payments (own only)
    PERMISSIONS.VIEW_OWN_PAYMENTS,
    // Maintenance (create and view own)
    PERMISSIONS.VIEW_OWN_MAINTENANCE,
    PERMISSIONS.CREATE_MAINTENANCE,
    // Documents (own only)
    PERMISSIONS.VIEW_OWN_DOCUMENTS,
    // Profile
    PERMISSIONS.VIEW_PROFILE,
    PERMISSIONS.EDIT_PROFILE,
  ],
};

// Navigation items with required permissions
export const NAVIGATION_ITEMS = [
  { 
    text: 'Tableau de bord', 
    icon: 'Dashboard', 
    path: '/dashboard', 
    permissions: [PERMISSIONS.VIEW_DASHBOARD],
  },
  { 
    text: 'Bâtiments', 
    icon: 'Business', 
    path: '/buildings', 
    permissions: [PERMISSIONS.VIEW_BUILDINGS],
  },
  { 
    text: 'Unités', 
    icon: 'Apartment', 
    path: '/units', 
    permissions: [PERMISSIONS.VIEW_UNITS],
  },
  { 
    text: 'Locataires', 
    icon: 'People', 
    path: '/tenants', 
    permissions: [PERMISSIONS.VIEW_TENANTS],
  },
  { 
    text: 'Contrats', 
    icon: 'Description', 
    path: '/leases', 
    permissions: [PERMISSIONS.VIEW_LEASES, PERMISSIONS.VIEW_OWN_LEASE],
  },
  { 
    text: 'Paiements', 
    icon: 'Payment', 
    path: '/payments', 
    permissions: [PERMISSIONS.VIEW_PAYMENTS, PERMISSIONS.VIEW_OWN_PAYMENTS],
  },
  { 
    text: 'Dépenses', 
    icon: 'MonetizationOn', 
    path: '/expenses', 
    permissions: [PERMISSIONS.CREATE_PAYMENT],
  },
  { 
    text: 'Actifs', 
    icon: 'Inventory2', 
    path: '/assets', 
    permissions: [PERMISSIONS.VIEW_ASSETS],
  },
  { 
    text: 'Maintenance', 
    icon: 'Build', 
    path: '/maintenance', 
    permissions: [PERMISSIONS.VIEW_MAINTENANCE, PERMISSIONS.VIEW_OWN_MAINTENANCE],
  },
  { 
    text: 'Documents', 
    icon: 'Folder', 
    path: '/documents', 
    permissions: [PERMISSIONS.VIEW_DOCUMENTS, PERMISSIONS.VIEW_OWN_DOCUMENTS],
  },
  { 
    text: 'Notifications', 
    icon: 'Notifications', 
    path: '/notifications', 
    permissions: [PERMISSIONS.VIEW_DASHBOARD], // All users can view notifications
  },
  { 
    text: 'Rapports', 
    icon: 'Assessment', 
    path: '/reports', 
    permissions: [PERMISSIONS.VIEW_REPORTS],
  },
  { 
    text: 'Utilisateurs', 
    icon: 'People', 
    path: '/users', 
    permissions: [PERMISSIONS.VIEW_USERS],
  },
  { 
    text: 'Paramètres', 
    icon: 'Settings', 
    path: '/settings', 
    permissions: [PERMISSIONS.VIEW_SETTINGS],
  },
  { 
    text: 'Journal d\'activité', 
    icon: 'History', 
    path: '/activity-logs', 
    permissions: [PERMISSIONS.VIEW_ACTIVITY_LOGS],
  },
];

// Route permissions mapping
export const ROUTE_PERMISSIONS = {
  '/dashboard': [PERMISSIONS.VIEW_DASHBOARD],
  '/buildings': [PERMISSIONS.VIEW_BUILDINGS],
  '/buildings/:id': [PERMISSIONS.VIEW_BUILDINGS],
  '/units': [PERMISSIONS.VIEW_UNITS],
  '/units/:id': [PERMISSIONS.VIEW_UNITS],
  '/tenants': [PERMISSIONS.VIEW_TENANTS],
  '/tenants/:id': [PERMISSIONS.VIEW_TENANTS],
  '/leases': [PERMISSIONS.VIEW_LEASES, PERMISSIONS.VIEW_OWN_LEASE],
  '/leases/:id': [PERMISSIONS.VIEW_LEASES, PERMISSIONS.VIEW_OWN_LEASE],
  '/payments': [PERMISSIONS.VIEW_PAYMENTS, PERMISSIONS.VIEW_OWN_PAYMENTS],
  '/payments/:id': [PERMISSIONS.VIEW_PAYMENTS, PERMISSIONS.VIEW_OWN_PAYMENTS],
  '/expenses': [PERMISSIONS.CREATE_PAYMENT],
  '/assets': [PERMISSIONS.VIEW_ASSETS],
  '/maintenance': [PERMISSIONS.VIEW_MAINTENANCE, PERMISSIONS.VIEW_OWN_MAINTENANCE],
  '/maintenance/:id': [PERMISSIONS.VIEW_MAINTENANCE, PERMISSIONS.VIEW_OWN_MAINTENANCE],
  '/documents': [PERMISSIONS.VIEW_DOCUMENTS, PERMISSIONS.VIEW_OWN_DOCUMENTS],
  '/reports': [PERMISSIONS.VIEW_REPORTS],
  '/users': [PERMISSIONS.VIEW_USERS],
  '/settings': [PERMISSIONS.VIEW_SETTINGS],
  '/profile': [PERMISSIONS.VIEW_PROFILE],
};

// Helper function to check if role has permission
export const hasPermission = (role, permission) => {
  if (!role || !ROLE_PERMISSIONS[role]) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
};

// Helper function to check if role has any of the given permissions
export const hasAnyPermission = (role, permissions) => {
  if (!role || !permissions || permissions.length === 0) return false;
  return permissions.some(permission => hasPermission(role, permission));
};

// Helper function to check if role has all of the given permissions
export const hasAllPermissions = (role, permissions) => {
  if (!role || !permissions || permissions.length === 0) return false;
  return permissions.every(permission => hasPermission(role, permission));
};

// Get role display name
export const getRoleDisplayName = (role) => {
  const roleNames = {
    admin: 'Administrateur',
    manager: 'Gestionnaire',
    landlord: 'Propriétaire',
    accountant: 'Comptable',
    tenant: 'Locataire',
  };
  return roleNames[role] || role;
};

// Get role badge color
export const getRoleBadgeColor = (role) => {
  const colors = {
    admin: 'error',
    manager: 'warning',
    landlord: 'info',
    accountant: 'secondary',
    tenant: 'success',
  };
  return colors[role] || 'default';
};

export default {
  PERMISSIONS,
  ROLE_PERMISSIONS,
  NAVIGATION_ITEMS,
  ROUTE_PERMISSIONS,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  getRoleDisplayName,
  getRoleBadgeColor,
};
