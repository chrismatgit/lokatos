import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// Async thunks
export const fetchNotifications = createAsyncThunk(
  'notifications/fetchNotifications',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/notifications', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors du chargement des notifications');
    }
  }
);

export const fetchUnreadCount = createAsyncThunk(
  'notifications/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/notifications/unread-count');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors du chargement');
    }
  }
);

export const markNotificationAsRead = createAsyncThunk(
  'notifications/markNotificationAsRead',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.put(`/notifications/${id}/read`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  }
);

export const markAllNotificationsAsRead = createAsyncThunk(
  'notifications/markAllNotificationsAsRead',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.put('/notifications/read-all');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  }
);

export const deleteNotification = createAsyncThunk(
  'notifications/deleteNotification',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/notifications/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  }
);

export const deleteAllNotifications = createAsyncThunk(
  'notifications/deleteAllNotifications',
  async (_, { rejectWithValue }) => {
    try {
      await api.delete('/notifications');
      return true;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  }
);

// Alert configuration thunks
export const fetchAlerts = createAsyncThunk(
  'notifications/fetchAlerts',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/alerts', { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors du chargement des alertes');
    }
  }
);

export const fetchAlertTypes = createAsyncThunk(
  'notifications/fetchAlertTypes',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/alerts/types');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors du chargement');
    }
  }
);

export const createAlert = createAsyncThunk(
  'notifications/createAlert',
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post('/alerts', data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de la création');
    }
  }
);

export const updateAlert = createAsyncThunk(
  'notifications/updateAlert',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/alerts/${id}`, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  }
);

export const deleteAlert = createAsyncThunk(
  'notifications/deleteAlert',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/alerts/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  }
);

export const toggleAlert = createAsyncThunk(
  'notifications/toggleAlert',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.put(`/alerts/${id}/toggle`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de la mise à jour');
    }
  }
);

export const runAlerts = createAsyncThunk(
  'notifications/runAlerts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.post('/alerts/run');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de l\'exécution');
    }
  }
);

export const initializeDefaultAlerts = createAsyncThunk(
  'notifications/initializeDefaultAlerts',
  async (force = false, { rejectWithValue }) => {
    try {
      const response = await api.post('/alerts/initialize', { force });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de l\'initialisation');
    }
  }
);

// Scheduler thunks
export const fetchSchedulerStatus = createAsyncThunk(
  'notifications/fetchSchedulerStatus',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/alerts/scheduler/status');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors du chargement');
    }
  }
);

export const startScheduler = createAsyncThunk(
  'notifications/startScheduler',
  async (intervalMinutes = 60, { rejectWithValue }) => {
    try {
      const response = await api.post('/alerts/scheduler/start', { intervalMinutes });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors du démarrage');
    }
  }
);

export const stopScheduler = createAsyncThunk(
  'notifications/stopScheduler',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.post('/alerts/scheduler/stop');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de l\'arrêt');
    }
  }
);

export const runSchedulerNow = createAsyncThunk(
  'notifications/runSchedulerNow',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.post('/alerts/scheduler/run-now');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de l\'exécution');
    }
  }
);

const initialState = {
  notifications: [],
  unreadCount: 0,
  total: 0,
  totalPages: 1,
  currentPage: 1,
  alerts: [],
  alertTypes: [],
  alertsTotal: 0,
  schedulerStatus: {
    isRunning: false,
    activeAlerts: 0,
    totalAlerts: 0
  },
  isLoading: false,
  isAlertsLoading: false,
  error: null,
  successMessage: null,
};

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
    addNotification: (state, action) => {
      state.notifications.unshift(action.payload);
      state.unreadCount += 1;
    },
    setNotifications: (state, action) => {
      state.notifications = action.payload;
      state.unreadCount = action.payload.filter((n) => n.status === 'unread').length;
    },
    markAsRead: (state, action) => {
      const notification = state.notifications.find((n) => n._id === action.payload);
      if (notification) {
        notification.status = 'read';
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch notifications
      .addCase(fetchNotifications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.notifications = action.payload.data;
        state.unreadCount = action.payload.unreadCount;
        state.total = action.payload.total;
        state.totalPages = action.payload.totalPages;
        state.currentPage = action.payload.currentPage;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch unread count
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload.data.count;
      })
      // Mark notification as read
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        const notification = state.notifications.find(n => n._id === action.payload.data._id);
        if (notification) {
          notification.status = 'read';
          notification.readAt = action.payload.data.readAt;
        }
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      })
      // Mark all as read
      .addCase(markAllNotificationsAsRead.fulfilled, (state) => {
        state.notifications.forEach(n => {
          n.status = 'read';
          n.readAt = new Date().toISOString();
        });
        state.unreadCount = 0;
        state.successMessage = 'Toutes les notifications marquées comme lues';
      })
      // Delete notification
      .addCase(deleteNotification.fulfilled, (state, action) => {
        const index = state.notifications.findIndex(n => n._id === action.payload);
        if (index !== -1) {
          if (state.notifications[index].status === 'unread') {
            state.unreadCount = Math.max(0, state.unreadCount - 1);
          }
          state.notifications.splice(index, 1);
        }
      })
      // Delete all notifications
      .addCase(deleteAllNotifications.fulfilled, (state) => {
        state.notifications = [];
        state.unreadCount = 0;
        state.total = 0;
        state.successMessage = 'Toutes les notifications supprimées';
      })
      // Fetch alerts
      .addCase(fetchAlerts.pending, (state) => {
        state.isAlertsLoading = true;
        state.error = null;
      })
      .addCase(fetchAlerts.fulfilled, (state, action) => {
        state.isAlertsLoading = false;
        state.alerts = action.payload.data;
        state.alertsTotal = action.payload.total;
      })
      .addCase(fetchAlerts.rejected, (state, action) => {
        state.isAlertsLoading = false;
        state.error = action.payload;
      })
      // Fetch alert types
      .addCase(fetchAlertTypes.fulfilled, (state, action) => {
        state.alertTypes = action.payload.data;
      })
      // Create alert
      .addCase(createAlert.fulfilled, (state, action) => {
        state.alerts.unshift(action.payload.data);
        state.alertsTotal += 1;
        state.successMessage = 'Alerte créée avec succès';
      })
      .addCase(createAlert.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Update alert
      .addCase(updateAlert.fulfilled, (state, action) => {
        const index = state.alerts.findIndex(a => a._id === action.payload.data._id);
        if (index !== -1) {
          state.alerts[index] = action.payload.data;
        }
        state.successMessage = 'Alerte mise à jour';
      })
      // Delete alert
      .addCase(deleteAlert.fulfilled, (state, action) => {
        state.alerts = state.alerts.filter(a => a._id !== action.payload);
        state.alertsTotal -= 1;
        state.successMessage = 'Alerte supprimée';
      })
      // Toggle alert
      .addCase(toggleAlert.fulfilled, (state, action) => {
        const index = state.alerts.findIndex(a => a._id === action.payload.data._id);
        if (index !== -1) {
          state.alerts[index] = action.payload.data;
        }
        state.successMessage = action.payload.message;
      })
      // Run alerts
      .addCase(runAlerts.fulfilled, (state, action) => {
        state.successMessage = `Alertes exécutées: ${action.payload.data.processed} traitées`;
      })
      .addCase(runAlerts.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Initialize default alerts
      .addCase(initializeDefaultAlerts.fulfilled, (state, action) => {
        state.alerts = action.payload.data;
        state.alertsTotal = action.payload.data.length;
        state.successMessage = action.payload.message;
      })
      .addCase(initializeDefaultAlerts.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Scheduler status
      .addCase(fetchSchedulerStatus.fulfilled, (state, action) => {
        state.schedulerStatus = action.payload.data;
      })
      // Start scheduler
      .addCase(startScheduler.fulfilled, (state, action) => {
        state.schedulerStatus = action.payload.data;
        state.successMessage = action.payload.message;
      })
      .addCase(startScheduler.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Stop scheduler
      .addCase(stopScheduler.fulfilled, (state, action) => {
        state.schedulerStatus = action.payload.data;
        state.successMessage = action.payload.message;
      })
      .addCase(stopScheduler.rejected, (state, action) => {
        state.error = action.payload;
      })
      // Run scheduler now
      .addCase(runSchedulerNow.fulfilled, (state, action) => {
        state.successMessage = `Alertes exécutées: ${action.payload.data.processed} traitées, ${action.payload.data.notifications} notifications créées`;
      })
      .addCase(runSchedulerNow.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSuccessMessage, addNotification, setNotifications, markAsRead } = notificationSlice.actions;
export default notificationSlice.reducer;
