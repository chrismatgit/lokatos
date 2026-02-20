import { useSelector } from 'react-redux';
import { useMemo, useCallback } from 'react';
import {
  PERMISSIONS,
  ROLE_PERMISSIONS,
  NAVIGATION_ITEMS,
  hasPermission as checkPermission,
  hasAnyPermission as checkAnyPermission,
  hasAllPermissions as checkAllPermissions,
} from '../constants/permissions';

/**
 * Custom hook for checking user permissions
 * @returns {Object} Permission checking utilities
 */
export const usePermissions = () => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const role = user?.role;

  // Get all permissions for current user
  const permissions = useMemo(() => {
    if (!role || !ROLE_PERMISSIONS[role]) return [];
    return ROLE_PERMISSIONS[role];
  }, [role]);

  // Check if user has a specific permission
  const hasPermission = useCallback((permission) => {
    return checkPermission(role, permission);
  }, [role]);

  // Check if user has any of the given permissions
  const hasAnyPermission = useCallback((permissionList) => {
    return checkAnyPermission(role, permissionList);
  }, [role]);

  // Check if user has all of the given permissions
  const hasAllPermissions = useCallback((permissionList) => {
    return checkAllPermissions(role, permissionList);
  }, [role]);

  // Get filtered navigation items based on user permissions
  const navigationItems = useMemo(() => {
    if (!role) return [];
    return NAVIGATION_ITEMS.filter(item => 
      hasAnyPermission(item.permissions)
    );
  }, [role, hasAnyPermission]);

  // Check if user can access a specific route
  const canAccessRoute = useCallback((path) => {
    if (!role) return false;
    // Profile is accessible to all authenticated users
    if (path === '/profile') return isAuthenticated;
    
    // Find matching navigation item
    const navItem = NAVIGATION_ITEMS.find(item => {
      if (item.path === path) return true;
      // Handle dynamic routes
      if (path.startsWith(item.path + '/')) return true;
      return false;
    });

    if (!navItem) return false;
    return hasAnyPermission(navItem.permissions);
  }, [role, isAuthenticated, hasAnyPermission]);

  // Check specific common permissions
  const can = useMemo(() => ({
    // Dashboard
    viewDashboard: hasPermission(PERMISSIONS.VIEW_DASHBOARD),
    viewFullStats: hasPermission(PERMISSIONS.VIEW_FULL_STATS),

    // Buildings
    viewBuildings: hasPermission(PERMISSIONS.VIEW_BUILDINGS),
    createBuilding: hasPermission(PERMISSIONS.CREATE_BUILDING),
    editBuilding: hasPermission(PERMISSIONS.EDIT_BUILDING),
    deleteBuilding: hasPermission(PERMISSIONS.DELETE_BUILDING),

    // Units
    viewUnits: hasPermission(PERMISSIONS.VIEW_UNITS),
    createUnit: hasPermission(PERMISSIONS.CREATE_UNIT),
    editUnit: hasPermission(PERMISSIONS.EDIT_UNIT),
    deleteUnit: hasPermission(PERMISSIONS.DELETE_UNIT),

    // Tenants
    viewTenants: hasPermission(PERMISSIONS.VIEW_TENANTS),
    createTenant: hasPermission(PERMISSIONS.CREATE_TENANT),
    editTenant: hasPermission(PERMISSIONS.EDIT_TENANT),
    deleteTenant: hasPermission(PERMISSIONS.DELETE_TENANT),

    // Leases
    viewLeases: hasPermission(PERMISSIONS.VIEW_LEASES),
    viewOwnLease: hasPermission(PERMISSIONS.VIEW_OWN_LEASE),
    createLease: hasPermission(PERMISSIONS.CREATE_LEASE),
    editLease: hasPermission(PERMISSIONS.EDIT_LEASE),
    deleteLease: hasPermission(PERMISSIONS.DELETE_LEASE),
    terminateLease: hasPermission(PERMISSIONS.TERMINATE_LEASE),
    renewLease: hasPermission(PERMISSIONS.RENEW_LEASE),

    // Payments
    viewPayments: hasPermission(PERMISSIONS.VIEW_PAYMENTS),
    viewOwnPayments: hasPermission(PERMISSIONS.VIEW_OWN_PAYMENTS),
    createPayment: hasPermission(PERMISSIONS.CREATE_PAYMENT),
    editPayment: hasPermission(PERMISSIONS.EDIT_PAYMENT),
    deletePayment: hasPermission(PERMISSIONS.DELETE_PAYMENT),
    exportPayments: hasPermission(PERMISSIONS.EXPORT_PAYMENTS),

    // Maintenance
    viewMaintenance: hasPermission(PERMISSIONS.VIEW_MAINTENANCE),
    viewOwnMaintenance: hasPermission(PERMISSIONS.VIEW_OWN_MAINTENANCE),
    createMaintenance: hasPermission(PERMISSIONS.CREATE_MAINTENANCE),
    editMaintenance: hasPermission(PERMISSIONS.EDIT_MAINTENANCE),
    deleteMaintenance: hasPermission(PERMISSIONS.DELETE_MAINTENANCE),
    assignMaintenance: hasPermission(PERMISSIONS.ASSIGN_MAINTENANCE),
    completeMaintenance: hasPermission(PERMISSIONS.COMPLETE_MAINTENANCE),

    // Documents
    viewDocuments: hasPermission(PERMISSIONS.VIEW_DOCUMENTS),
    viewOwnDocuments: hasPermission(PERMISSIONS.VIEW_OWN_DOCUMENTS),
    uploadDocuments: hasPermission(PERMISSIONS.UPLOAD_DOCUMENTS),
    deleteDocuments: hasPermission(PERMISSIONS.DELETE_DOCUMENTS),

    // Reports
    viewReports: hasPermission(PERMISSIONS.VIEW_REPORTS),
    exportReports: hasPermission(PERMISSIONS.EXPORT_REPORTS),
    viewFinancialReports: hasPermission(PERMISSIONS.VIEW_FINANCIAL_REPORTS),

    // Users
    viewUsers: hasPermission(PERMISSIONS.VIEW_USERS),
    createUser: hasPermission(PERMISSIONS.CREATE_USER),
    editUser: hasPermission(PERMISSIONS.EDIT_USER),
    deleteUser: hasPermission(PERMISSIONS.DELETE_USER),
    suspendUser: hasPermission(PERMISSIONS.SUSPEND_USER),

    // Settings
    viewSettings: hasPermission(PERMISSIONS.VIEW_SETTINGS),
    editSettings: hasPermission(PERMISSIONS.EDIT_SETTINGS),

    // Profile
    viewProfile: hasPermission(PERMISSIONS.VIEW_PROFILE),
    editProfile: hasPermission(PERMISSIONS.EDIT_PROFILE),
  }), [hasPermission]);

  // Role checks
  const isAdmin = role === 'admin';
  const isManager = role === 'manager';
  const isLandlord = role === 'landlord';
  const isAccountant = role === 'accountant';
  const isTenant = role === 'tenant';

  // Combined role checks
  const isAdminOrManager = isAdmin || isManager;
  const canManageProperties = isAdmin || isManager || isLandlord;
  const canManageFinances = isAdmin || isManager || isAccountant;

  return {
    // User info
    user,
    role,
    isAuthenticated,
    permissions,

    // Permission checkers
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canAccessRoute,

    // Pre-computed permissions object
    can,

    // Navigation
    navigationItems,

    // Role checks
    isAdmin,
    isManager,
    isLandlord,
    isAccountant,
    isTenant,
    isAdminOrManager,
    canManageProperties,
    canManageFinances,

    // Constants for use in components
    PERMISSIONS,
  };
};

export default usePermissions;
