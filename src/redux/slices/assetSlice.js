import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { assetService } from '../../services/api';

const initialState = {
  assets: [],
  currentAsset: null,
  stats: null,
  isLoading: false,
  error: null,
  pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
};

export const fetchAssets = createAsyncThunk('assets/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const response = await assetService.getAll(params);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Erreur de chargement des actifs');
  }
});

export const fetchAssetById = createAsyncThunk('assets/fetchById', async (id, { rejectWithValue }) => {
  try {
    const response = await assetService.getById(id);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
  }
});

export const fetchAssetStats = createAsyncThunk('assets/fetchStats', async (params, { rejectWithValue }) => {
  try {
    const response = await assetService.getStats(params);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Erreur de chargement des statistiques');
  }
});

export const createAsset = createAsyncThunk('assets/create', async (data, { rejectWithValue }) => {
  try {
    const response = await assetService.create(data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Erreur de création');
  }
});

export const updateAsset = createAsyncThunk('assets/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await assetService.update(id, data);
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Erreur de mise à jour');
  }
});

export const deleteAsset = createAsyncThunk('assets/delete', async (id, { rejectWithValue }) => {
  try {
    await assetService.delete(id);
    return id;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Erreur de suppression');
  }
});

const assetSlice = createSlice({
  name: 'assets',
  initialState,
  reducers: {
    clearError: (state) => { state.error = null; },
    clearCurrentAsset: (state) => { state.currentAsset = null; },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all
      .addCase(fetchAssets.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchAssets.fulfilled, (state, action) => {
        state.isLoading = false;
        state.assets = action.payload.data || action.payload;
        if (action.payload.total !== undefined) {
          state.pagination = {
            page: action.payload.currentPage || 1,
            limit: action.payload.limit || 10,
            total: action.payload.total,
            totalPages: action.payload.totalPages || 1,
          };
        }
      })
      .addCase(fetchAssets.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })
      // Fetch by ID
      .addCase(fetchAssetById.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchAssetById.fulfilled, (state, action) => { state.isLoading = false; state.currentAsset = action.payload; })
      .addCase(fetchAssetById.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })
      // Fetch stats
      .addCase(fetchAssetStats.fulfilled, (state, action) => { state.stats = action.payload; })
      // Create
      .addCase(createAsset.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(createAsset.fulfilled, (state, action) => {
        state.isLoading = false;
        state.assets.unshift(action.payload.data);
      })
      .addCase(createAsset.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })
      // Update
      .addCase(updateAsset.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(updateAsset.fulfilled, (state, action) => {
        state.isLoading = false;
        const idx = state.assets.findIndex((a) => a._id === action.payload._id);
        if (idx !== -1) state.assets[idx] = action.payload;
        if (state.currentAsset?._id === action.payload._id) state.currentAsset = action.payload;
      })
      .addCase(updateAsset.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; })
      // Delete
      .addCase(deleteAsset.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(deleteAsset.fulfilled, (state, action) => {
        state.isLoading = false;
        state.assets = state.assets.filter((a) => a._id !== action.payload);
      })
      .addCase(deleteAsset.rejected, (state, action) => { state.isLoading = false; state.error = action.payload; });
  },
});

export const { clearError, clearCurrentAsset } = assetSlice.actions;
export default assetSlice.reducer;
