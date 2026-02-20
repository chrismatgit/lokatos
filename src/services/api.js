import axios from 'axios';
import { API_URL } from '../constants';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth services
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (id, data) => api.put(`/users/${id}`, data),
  updatePassword: (data) => api.put('/auth/password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.put(`/auth/reset-password/${token}`, { password }),
};

// User services
export const userService = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  suspend: (id) => api.put(`/users/${id}/suspend`),
  activate: (id) => api.put(`/users/${id}/activate`),
};

// Landlord services
export const landlordService = {
  getAll: (params) => api.get('/tenants', { params, role: 'landlord' }),
};

// Building services
export const buildingService = {
  getAll: (params) => api.get('/buildings', { params }),
  getById: (id) => api.get(`/buildings/${id}`),
  getDashboard: (id) => api.get(`/buildings/${id}/dashboard`),
  create: (data) => {
    // Check if data is FormData (contains images)
    if (data instanceof FormData) {
      return api.post('/buildings', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.post('/buildings', data);
  },
  update: (id, data) => {
    // Check if data is FormData (contains images)
    if (data instanceof FormData) {
      return api.put(`/buildings/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.put(`/buildings/${id}`, data);
  },
  delete: (id) => api.delete(`/buildings/${id}`),
  uploadImages: (id, formData) => api.post(`/buildings/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

// Unit services
export const unitService = {
  getAll: (params) => api.get('/units', { params }),
  getById: (id) => api.get(`/units/${id}`),
  create: (data) => api.post('/units', data),
  update: (id, data) => api.put(`/units/${id}`, data),
  delete: (id) => api.delete(`/units/${id}`),
  getAvailable: (params) => api.get('/units/available', { params }),
  updateStatus: (id, status) => api.put(`/units/${id}/status`, { status }),
  getDashboard: (id) => api.get(`/units/${id}/dashboard`),
};

// Tenant services
export const tenantService = {
  getAll: (params) => api.get('/tenants', { params }),
  getById: (id) => api.get(`/tenants/${id}`),
  create: (data) => api.post('/tenants', data),
  update: (id, data) => api.put(`/tenants/${id}`, data),
  delete: (id) => api.delete(`/tenants/${id}`),
  assignUnit: (id, unitId) => api.put(`/tenants/${id}/assign-unit`, { unitId }),
};

// Lease services
export const leaseService = {
  getAll: (params) => api.get('/leases', { params }),
  getById: (id) => api.get(`/leases/${id}`),
  create: (data) => api.post('/leases', data),
  update: (id, data) => api.put(`/leases/${id}`, data),
  delete: (id) => api.delete(`/leases/${id}`),
  terminate: (id, data) => api.put(`/leases/${id}/terminate`, data),
  renew: (id, data) => api.post(`/leases/${id}/renew`, data),
  getContract: (id) => api.get(`/leases/${id}/contract`, { responseType: 'blob' }),
  updateDepositStatus: (id, data) => api.put(`/leases/${id}/deposit`, data),
  getDepositSummary: (id) => api.get(`/leases/${id}/deposit`),
  requestDepositDeduction: (id, data) => api.post(`/leases/${id}/deposit/deduct`, data),
  processDepositDeduction: (id, deductionId, data) => api.put(`/leases/${id}/deposit/deduct/${deductionId}`, data),
  processDepositRefund: (id, data) => api.post(`/leases/${id}/deposit/refund`, data),
};

// Payment services
export const paymentService = {
  getAll: (params) => api.get('/payments', { params }),
  getById: (id) => api.get(`/payments/${id}`),
  create: (data) => api.post('/payments', data),
  createBulkRent: (data) => api.post('/payments/bulk-rent', data),
  update: (id, data) => api.put(`/payments/${id}`, data),
  delete: (id) => api.delete(`/payments/${id}`),
  recordPayment: (id, data) => api.put(`/payments/${id}/pay`, data),
  getReceipt: (id) => api.get(`/payments/${id}/receipt`, { responseType: 'blob' }),
  generateMonthly: (data) => api.post('/payments/generate', data),
  applyLateFees: () => api.post('/payments/apply-late-fees'),
  getOverdue: () => api.get('/payments/overdue'),
  getStats: (params) => api.get('/payments/stats', { params }),
  getTenantHistory: (tenantId) => api.get(`/payments/tenant/${tenantId}/history`),
  exportBuildingPayments: (buildingId, format) => api.get(`/payments/building/${buildingId}/export/${format}`, { responseType: 'blob' }),
  exportTenantPayments: (tenantId, format) => api.get(`/payments/tenant/${tenantId}/export/${format}`, { responseType: 'blob' }),
};

// Maintenance services
export const maintenanceService = {
  getAll: (params) => api.get('/maintenance', { params }),
  getById: (id) => api.get(`/maintenance/${id}`),
  create: (data) => {
    if (data instanceof FormData) {
      return api.post('/maintenance', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.post('/maintenance', data);
  },
  update: (id, data) => api.put(`/maintenance/${id}`, data),
  delete: (id) => api.delete(`/maintenance/${id}`),
  updateStatus: (id, status, notes) => api.put(`/maintenance/${id}`, { status, notes }),
  assign: (id, assignedTo) => api.put(`/maintenance/${id}`, { assignedTo }),
  complete: (id, data) => api.put(`/maintenance/${id}/complete`, data),
  uploadImages: (id, formData) => api.post(`/maintenance/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
};

// Expense services
export const expenseService = {
  getAll: (params) => api.get('/expenses', { params }),
  getById: (id) => api.get(`/expenses/${id}`),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
};

// Asset services
export const assetService = {
  getAll: (params) => api.get('/assets', { params }),
  getById: (id) => api.get(`/assets/${id}`),
  getStats: (params) => api.get('/assets/stats', { params }),
  create: (data) => {
    if (data instanceof FormData) {
      return api.post('/assets', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.post('/assets', data);
  },
  update: (id, data) => {
    if (data instanceof FormData) {
      return api.put(`/assets/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.put(`/assets/${id}`, data);
  },
  delete: (id) => api.delete(`/assets/${id}`),
};

// Document services
export const documentService = {
  getAll: (params) => api.get('/documents', { params }),
  getById: (id) => api.get(`/documents/${id}`),
  upload: (formData, onUploadProgress) => api.post('/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress
  }),
  update: (id, data) => api.put(`/documents/${id}`, data),
  delete: (id) => api.delete(`/documents/${id}`),
  archive: (id) => api.put(`/documents/${id}/archive`),
  download: (id) => api.get(`/documents/${id}/download`, { responseType: 'blob' }),
};

// Notification services
export const notificationService = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
  deleteAll: () => api.delete('/notifications'),
};

// Settings services
export const settingsService = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
  getExchangeRate: () => api.get('/settings/exchange-rate'),
  updateExchangeRate: (rate) => api.put('/settings/exchange-rate', { rate }),
};

// Report services
export const reportService = {
  getDashboard: (params) => api.get('/reports/dashboard', { params }),
  getRevenueChart: (params) => api.get('/reports/revenue-chart', { params }),
  getOccupancyChart: (params) => api.get('/reports/occupancy-chart', { params }),
  getUnitStats: (params) => api.get('/reports/unit-stats', { params }),
  getRentCollection: (params) => api.get('/reports/rent-collection', { params }),
  getArrears: (params) => api.get('/reports/arrears', { params }),
  getOccupancy: (params) => api.get('/reports/occupancy', { params }),
  getMaintenance: (params) => api.get('/reports/maintenance', { params }),
  getRevenue: (params) => api.get('/reports/revenue', { params }),
  getProfitLoss: (params) => api.get('/reports/profit-loss', { params }),
  exportExcel: (type, params) => api.get(`/reports/export/${type}`, { 
    params, 
    responseType: 'blob' 
  }),
};

// Activity Log services
export const activityLogService = {
  getAll: (params) => api.get('/activity-logs', { params }),
  getById: (id) => api.get(`/activity-logs/${id}`),
  getStats: (params) => api.get('/activity-logs/stats', { params }),
  export: (params) => api.get('/activity-logs/export', { params }),
  exportCsv: (params) => api.get('/activity-logs/export', { 
    params: { ...params, format: 'csv' }, 
    responseType: 'blob' 
  }),
  cleanup: (daysOld) => api.delete('/activity-logs/cleanup', { data: { daysOld } }),
};

export default api;
