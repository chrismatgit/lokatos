import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { maintenanceService } from '../../services/api';

const initialState = {
  requests: [],
  currentRequest: null,
  isLoading: false,
  error: null,
  successMessage: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },
};

// Async thunks
export const fetchMaintenanceRequests = createAsyncThunk(
  'maintenance/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await maintenanceService.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement des demandes');
    }
  }
);

export const fetchMaintenanceById = createAsyncThunk(
  'maintenance/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await maintenanceService.getById(id);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

export const createMaintenanceRequest = createAsyncThunk(
  'maintenance/create',
  async (data, { rejectWithValue }) => {
    try {
      const response = await maintenanceService.create(data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de création');
    }
  }
);

export const updateMaintenanceRequest = createAsyncThunk(
  'maintenance/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await maintenanceService.update(id, data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de mise à jour');
    }
  }
);

export const deleteMaintenanceRequest = createAsyncThunk(
  'maintenance/delete',
  async (id, { rejectWithValue }) => {
    try {
      await maintenanceService.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de suppression');
    }
  }
);

export const updateMaintenanceStatus = createAsyncThunk(
  'maintenance/updateStatus',
  async ({ id, status, notes }, { rejectWithValue }) => {
    try {
      const response = await maintenanceService.updateStatus(id, status, notes);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de mise à jour du statut');
    }
  }
);

export const assignMaintenance = createAsyncThunk(
  'maintenance/assign',
  async ({ id, assignedTo }, { rejectWithValue }) => {
    try {
      const response = await maintenanceService.assign(id, assignedTo);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur d\'assignation');
    }
  }
);

export const completeMaintenance = createAsyncThunk(
  'maintenance/complete',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await maintenanceService.complete(id, data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de finalisation');
    }
  }
);

export const uploadMaintenanceImages = createAsyncThunk(
  'maintenance/uploadImages',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await maintenanceService.uploadImages(id, formData);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de téléchargement des images');
    }
  }
);

export const fetchMaintenanceRequest = createAsyncThunk(
  'maintenance/fetchRequest',
  async (id, { rejectWithValue }) => {
    try {
      const response = await maintenanceService.getById(id);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

const maintenanceSlice = createSlice({
  name: 'maintenance',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all requests
      .addCase(fetchMaintenanceRequests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMaintenanceRequests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.requests = action.payload.data;
        state.pagination = {
          page: action.payload.currentPage,
          limit: 10,
          total: action.payload.total,
          totalPages: action.payload.totalPages,
        };
      })
      .addCase(fetchMaintenanceRequests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch by ID
      .addCase(fetchMaintenanceById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMaintenanceById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentRequest = action.payload;
      })
      .addCase(fetchMaintenanceById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create request
      .addCase(createMaintenanceRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(createMaintenanceRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.requests.unshift(action.payload);
        state.successMessage = 'Demande créée avec succès';
      })
      .addCase(createMaintenanceRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update request
      .addCase(updateMaintenanceRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(updateMaintenanceRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.requests.findIndex((req) => req._id === action.payload._id);
        if (index !== -1) {
          state.requests[index] = action.payload;
        }
        state.successMessage = 'Demande mise à jour avec succès';
      })
      .addCase(updateMaintenanceRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Delete request
      .addCase(deleteMaintenanceRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteMaintenanceRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.requests = state.requests.filter((req) => req._id !== action.payload);
        state.successMessage = 'Demande supprimée avec succès';
      })
      .addCase(deleteMaintenanceRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update status
      .addCase(updateMaintenanceStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateMaintenanceStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.requests.findIndex((req) => req._id === action.payload._id);
        if (index !== -1) {
          state.requests[index] = action.payload;
        }
        state.successMessage = 'Statut mis à jour avec succès';
      })
      .addCase(updateMaintenanceStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Assign maintenance
      .addCase(assignMaintenance.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(assignMaintenance.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.requests.findIndex((req) => req._id === action.payload._id);
        if (index !== -1) {
          state.requests[index] = action.payload;
        }
        state.successMessage = 'Assignation effectuée avec succès';
      })
      .addCase(assignMaintenance.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Complete maintenance
      .addCase(completeMaintenance.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(completeMaintenance.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.requests.findIndex((req) => req._id === action.payload._id);
        if (index !== -1) {
          state.requests[index] = action.payload;
        }
        state.successMessage = 'Maintenance terminée avec succès';
      })
      .addCase(completeMaintenance.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Upload images
      .addCase(uploadMaintenanceImages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(uploadMaintenanceImages.fulfilled, (state, action) => {
        state.isLoading = false;
        if (state.currentRequest) {
          state.currentRequest = action.payload;
        }
        const index = state.requests.findIndex((req) => req._id === action.payload._id);
        if (index !== -1) {
          state.requests[index] = action.payload;
        }
        state.successMessage = 'Images téléchargées avec succès';
      })
      .addCase(uploadMaintenanceImages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch single request
      .addCase(fetchMaintenanceRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMaintenanceRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentRequest = action.payload;
      })
      .addCase(fetchMaintenanceRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSuccessMessage } = maintenanceSlice.actions;
export default maintenanceSlice.reducer;
