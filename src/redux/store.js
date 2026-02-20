import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import buildingReducer from './slices/buildingSlice';
import unitReducer from './slices/unitSlice';
import tenantReducer from './slices/tenantSlice';
import leaseReducer from './slices/leaseSlice';
import paymentReducer from './slices/paymentSlice';
import maintenanceReducer from './slices/maintenanceSlice';
import notificationReducer from './slices/notificationSlice';
import settingsReducer from './slices/settingsSlice';
import dashboardReducer from './slices/dashboardSlice';
import userReducer from './slices/userSlice';
import documentReducer from './slices/documentSlice';
import reportReducer from './slices/reportSlice';
import expenseReducer from './slices/expenseSlice';
import assetReducer from './slices/assetSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    buildings: buildingReducer,
    units: unitReducer,
    tenants: tenantReducer,
    leases: leaseReducer,
    payments: paymentReducer,
    maintenance: maintenanceReducer,
    notifications: notificationReducer,
    settings: settingsReducer,
    dashboard: dashboardReducer,
    users: userReducer,
    documents: documentReducer,
    reports: reportReducer,
    expenses: expenseReducer,
    assets: assetReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;
