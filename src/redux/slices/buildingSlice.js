import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { buildingService } from '../../services/api';
import { toast } from 'react-toastify';

const initialState = {
  buildings: [],
  currentBuilding: null,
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

export const fetchBuildings = createAsyncThunk(
  'buildings/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await buildingService.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

export const fetchBuildingById = createAsyncThunk(
  'buildings/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await buildingService.getById(id);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

export const fetchBuildingDashboard = createAsyncThunk(
  'buildings/fetchDashboard',
  async (id, { rejectWithValue }) => {
    try {
      const response = await buildingService.getDashboard(id);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement du tableau de bord');
    }
  }
);

export const createBuilding = createAsyncThunk(
  'buildings/create',
  async (data, { rejectWithValue }) => {
    try {
      const response = await buildingService.create(data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de création');
    }
  }
);

export const updateBuilding = createAsyncThunk(
  'buildings/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await buildingService.update(id, data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de mise à jour');
    }
  }
);

export const deleteBuilding = createAsyncThunk(
  'buildings/delete',
  async (id, { rejectWithValue }) => {
    try {
      await buildingService.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de suppression');
    }
  }
);

const buildingSlice = createSlice({
  name: 'buildings',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentBuilding: (state, action) => {
      state.currentBuilding = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBuildings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchBuildings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.buildings = action.payload.data;
        state.pagination = action.payload.pagination || state.pagination;
      })
      .addCase(fetchBuildings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        toast.error(action.payload);
      })
      .addCase(fetchBuildingById.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchBuildingById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentBuilding = action.payload;
      })
      .addCase(fetchBuildingById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchBuildingDashboard.pending, (state) => {
        state.dashboardLoading = true;
      })
      .addCase(fetchBuildingDashboard.fulfilled, (state, action) => {
        state.dashboardLoading = false;
        state.dashboard = action.payload;
      })
      .addCase(fetchBuildingDashboard.rejected, (state, action) => {
        state.dashboardLoading = false;
        state.error = action.payload;
      })
      .addCase(createBuilding.fulfilled, (state, action) => {
        state.buildings.unshift(action.payload);
        toast.success('Bâtiment créé avec succès');
      })
      .addCase(createBuilding.rejected, (state, action) => {
        toast.error(action.payload);
      })
      .addCase(updateBuilding.fulfilled, (state, action) => {
        const index = state.buildings.findIndex((b) => b._id === action.payload._id);
        if (index !== -1) {
          state.buildings[index] = action.payload;
        }
        if (state.currentBuilding?._id === action.payload._id) {
          state.currentBuilding = action.payload;
        }
        toast.success('Bâtiment mis à jour avec succès');
      })
      .addCase(updateBuilding.rejected, (state, action) => {
        toast.error(action.payload);
      })
      .addCase(deleteBuilding.fulfilled, (state, action) => {
        state.buildings = state.buildings.filter((b) => b._id !== action.payload);
        toast.success('Bâtiment supprimé avec succès');
      })
      .addCase(deleteBuilding.rejected, (state, action) => {
        toast.error(action.payload);
      });
  },
});

export const { clearError, setCurrentBuilding } = buildingSlice.actions;
export default buildingSlice.reducer;
