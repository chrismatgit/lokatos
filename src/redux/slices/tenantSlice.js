import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { tenantService } from '../../services/api';

const initialState = {
  tenants: [],
  allTenants: [], // For forms and modals - not paginated
  currentTenant: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
  },
};

export const fetchTenants = createAsyncThunk(
  'tenants/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await tenantService.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

export const fetchAllTenants = createAsyncThunk(
  'tenants/fetchAllForForms',
  async (params = {}, { rejectWithValue }) => {
    try {
      // Fetch all tenants with a high limit for forms/modals
      const response = await tenantService.getAll({ ...params, limit: 1000 });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

export const fetchTenantById = createAsyncThunk(
  'tenants/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await tenantService.getById(id);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

export const createTenant = createAsyncThunk(
  'tenants/create',
  async (data, { rejectWithValue }) => {
    try {
      const response = await tenantService.create(data);
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur de création';
      const errors = error.response?.data?.errors || [];
      return rejectWithValue({ message, errors });
    }
  }
);

export const updateTenant = createAsyncThunk(
  'tenants/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await tenantService.update(id, data);
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur de mise à jour';
      const errors = error.response?.data?.errors || [];
      return rejectWithValue({ message, errors });
    }
  }
);

export const deleteTenant = createAsyncThunk(
  'tenants/delete',
  async (id, { rejectWithValue }) => {
    try {
      await tenantService.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de suppression');
    }
  }
);

const tenantSlice = createSlice({
  name: 'tenants',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all tenants
      .addCase(fetchTenants.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTenants.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tenants = action.payload.data || action.payload;
        // Backend returns total, totalPages, currentPage at root level
        if (action.payload.total !== undefined) {
          state.pagination = {
            total: action.payload.total,
            totalPages: action.payload.totalPages,
            page: action.payload.currentPage,
            limit: state.pagination.limit,
          };
        } else if (action.payload.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchTenants.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch all tenants for forms/modals
      .addCase(fetchAllTenants.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAllTenants.fulfilled, (state, action) => {
        state.isLoading = false;
        state.allTenants = action.payload.data || action.payload;
      })
      .addCase(fetchAllTenants.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch tenant by ID
      .addCase(fetchTenantById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTenantById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentTenant = action.payload;
      })
      .addCase(fetchTenantById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create tenant
      .addCase(createTenant.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createTenant.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tenants.push(action.payload);
      })
      .addCase(createTenant.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update tenant
      .addCase(updateTenant.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateTenant.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.tenants.findIndex((tenant) => tenant._id === action.payload._id);
        if (index !== -1) {
          state.tenants[index] = action.payload;
        }
      })
      .addCase(updateTenant.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Delete tenant
      .addCase(deleteTenant.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteTenant.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tenants = state.tenants.filter((tenant) => tenant._id !== action.payload);
      })
      .addCase(deleteTenant.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = tenantSlice.actions;
export default tenantSlice.reducer;
