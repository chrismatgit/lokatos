import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { unitService } from '../../services/api';

const initialState = {
  units: [],
  allUnits: [], // For forms and modals - not paginated
  currentUnit: null,
  dashboard: null,
  dashboardLoading: false,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
  },
};

export const fetchUnits = createAsyncThunk(
  'units/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await unitService.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

export const fetchAllUnits = createAsyncThunk(
  'units/fetchAllForForms',
  async (params = {}, { rejectWithValue }) => {
    try {
      // Fetch all units with a high limit for forms/modals
      const response = await unitService.getAll({ ...params, limit: 1000 });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

export const fetchUnitById = createAsyncThunk(
  'units/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await unitService.getById(id);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

export const createUnit = createAsyncThunk(
  'units/create',
  async (data, { rejectWithValue }) => {
    try {
      const response = await unitService.create(data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de création');
    }
  }
);

export const updateUnit = createAsyncThunk(
  'units/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await unitService.update(id, data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de mise à jour');
    }
  }
);

export const deleteUnit = createAsyncThunk(
  'units/delete',
  async (id, { rejectWithValue }) => {
    try {
      await unitService.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de suppression');
    }
  }
);

export const fetchUnitDashboard = createAsyncThunk(
  'units/fetchDashboard',
  async (id, { rejectWithValue }) => {
    try {
      const response = await unitService.getDashboard(id);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement du tableau de bord');
    }
  }
);

const unitSlice = createSlice({
  name: 'units',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all units
      .addCase(fetchUnits.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUnits.fulfilled, (state, action) => {
        state.isLoading = false;
        state.units = action.payload.data || action.payload;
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
      .addCase(fetchUnits.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch all units for forms/modals
      .addCase(fetchAllUnits.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchAllUnits.fulfilled, (state, action) => {
        state.isLoading = false;
        state.allUnits = action.payload.data || action.payload;
      })
      .addCase(fetchAllUnits.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch unit by ID
      .addCase(fetchUnitById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUnitById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentUnit = action.payload;
      })
      .addCase(fetchUnitById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create unit
      .addCase(createUnit.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createUnit.fulfilled, (state, action) => {
        state.isLoading = false;
        state.units.push(action.payload);
      })
      .addCase(createUnit.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update unit
      .addCase(updateUnit.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUnit.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.units.findIndex((unit) => unit._id === action.payload._id);
        if (index !== -1) {
          state.units[index] = action.payload;
        }
      })
      .addCase(updateUnit.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Delete unit
      .addCase(deleteUnit.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteUnit.fulfilled, (state, action) => {
        state.isLoading = false;
        state.units = state.units.filter((unit) => unit._id !== action.payload);
      })
      .addCase(deleteUnit.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch unit dashboard
      .addCase(fetchUnitDashboard.pending, (state) => {
        state.dashboardLoading = true;
        state.error = null;
      })
      .addCase(fetchUnitDashboard.fulfilled, (state, action) => {
        state.dashboardLoading = false;
        state.dashboard = action.payload;
      })
      .addCase(fetchUnitDashboard.rejected, (state, action) => {
        state.dashboardLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = unitSlice.actions;
export default unitSlice.reducer;
