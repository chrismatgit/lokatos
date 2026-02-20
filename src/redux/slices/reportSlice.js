import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { reportService } from '../../services/api';

// Async thunks
export const fetchDashboardStats = createAsyncThunk(
  'reports/fetchDashboardStats',
  async (params, { rejectWithValue }) => {
    try {
      const response = await reportService.getDashboard(params);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors du chargement des statistiques');
    }
  }
);

export const fetchRevenueChart = createAsyncThunk(
  'reports/fetchRevenueChart',
  async (params, { rejectWithValue }) => {
    try {
      const response = await reportService.getRevenueChart(params);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors du chargement des données de revenus');
    }
  }
);

export const fetchOccupancyChart = createAsyncThunk(
  'reports/fetchOccupancyChart',
  async (params, { rejectWithValue }) => {
    try {
      const response = await reportService.getOccupancyChart(params);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors du chargement des données d\'occupation');
    }
  }
);

export const fetchProfitLoss = createAsyncThunk(
  'reports/fetchProfitLoss',
  async (params, { rejectWithValue }) => {
    try {
      const response = await reportService.getProfitLoss(params);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors du chargement du rapport P&L');
    }
  }
);

export const fetchUnitStats = createAsyncThunk(
  'reports/fetchUnitStats',
  async (params, { rejectWithValue }) => {
    try {
      const response = await reportService.getUnitStats(params);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors du chargement des stats unités');
    }
  }
);

export const exportReport = createAsyncThunk(
  'reports/exportReport',
  async ({ type, params }, { rejectWithValue }) => {
    try {
      const format = params?.format || 'excel';
      const response = await reportService.exportExcel(type, params);
      
      // Determine content type and file extension based on format
      const isPdf = format === 'pdf';
      const contentType = isPdf 
        ? 'application/pdf' 
        : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      const fileExtension = isPdf ? 'pdf' : 'xlsx';
      
      // Create a blob and download
      const blob = new Blob([response.data], { type: contentType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rapport-${type}-${new Date().toISOString().split('T')[0]}.${fileExtension}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      return { success: true, type, format };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de l\'export');
    }
  }
);

const initialState = {
  dashboardStats: null,
  revenueChart: null,
  occupancyChart: null,
  profitLoss: null,
  unitStats: null,
  isLoading: false,
  isExporting: false,
  error: null,
  exportError: null,
};

const reportSlice = createSlice({
  name: 'reports',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
      state.exportError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Dashboard stats
      .addCase(fetchDashboardStats.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.dashboardStats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Revenue chart
      .addCase(fetchRevenueChart.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchRevenueChart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.revenueChart = action.payload;
      })
      .addCase(fetchRevenueChart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Occupancy chart
      .addCase(fetchOccupancyChart.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchOccupancyChart.fulfilled, (state, action) => {
        state.isLoading = false;
        state.occupancyChart = action.payload;
      })
      .addCase(fetchOccupancyChart.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Profit Loss
      .addCase(fetchProfitLoss.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchProfitLoss.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profitLoss = action.payload;
      })
      .addCase(fetchProfitLoss.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Unit Stats
      .addCase(fetchUnitStats.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchUnitStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.unitStats = action.payload;
      })
      .addCase(fetchUnitStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Export
      .addCase(exportReport.pending, (state) => {
        state.isExporting = true;
        state.exportError = null;
      })
      .addCase(exportReport.fulfilled, (state) => {
        state.isExporting = false;
      })
      .addCase(exportReport.rejected, (state, action) => {
        state.isExporting = false;
        state.exportError = action.payload;
      });
  },
});

export const { clearError } = reportSlice.actions;
export default reportSlice.reducer;
