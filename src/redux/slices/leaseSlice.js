import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { leaseService } from '../../services/api';

const initialState = {
  leases: [],
  currentLease: null,
  depositSummary: null,
  isLoading: false,
  depositLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
  },
};

export const fetchLeases = createAsyncThunk(
  'leases/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await leaseService.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

export const fetchLeaseById = createAsyncThunk(
  'leases/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await leaseService.getById(id);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

export const createLease = createAsyncThunk(
  'leases/create',
  async (data, { rejectWithValue }) => {
    try {
      const response = await leaseService.create(data);
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur de création';
      const errors = error.response?.data?.errors || [];
      return rejectWithValue({ message, errors });
    }
  }
);

export const updateLease = createAsyncThunk(
  'leases/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await leaseService.update(id, data);
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur de mise à jour';
      const errors = error.response?.data?.errors || [];
      return rejectWithValue({ message, errors });
    }
  }
);

export const terminateLease = createAsyncThunk(
  'leases/terminate',
  async ({ id, reason }, { rejectWithValue }) => {
    try {
      const response = await leaseService.terminate(id, { reason });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de résiliation');
    }
  }
);

export const renewLease = createAsyncThunk(
  'leases/renew',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await leaseService.renew(id, data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de renouvellement');
    }
  }
);

export const fetchDepositSummary = createAsyncThunk(
  'leases/fetchDepositSummary',
  async (leaseId, { rejectWithValue }) => {
    try {
      const response = await leaseService.getDepositSummary(leaseId);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement du dépôt');
    }
  }
);

export const requestDepositDeduction = createAsyncThunk(
  'leases/requestDepositDeduction',
  async ({ leaseId, data }, { rejectWithValue }) => {
    try {
      const response = await leaseService.requestDepositDeduction(leaseId, data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de demande de déduction');
    }
  }
);

export const processDepositDeduction = createAsyncThunk(
  'leases/processDepositDeduction',
  async ({ leaseId, deductionId, action }, { rejectWithValue }) => {
    try {
      const response = await leaseService.processDepositDeduction(leaseId, deductionId, { action });
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de traitement');
    }
  }
);

export const processDepositRefund = createAsyncThunk(
  'leases/processDepositRefund',
  async ({ leaseId, data }, { rejectWithValue }) => {
    try {
      const response = await leaseService.processDepositRefund(leaseId, data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de remboursement');
    }
  }
);

const leaseSlice = createSlice({
  name: 'leases',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all leases
      .addCase(fetchLeases.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLeases.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leases = action.payload.data || action.payload;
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
      .addCase(fetchLeases.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch lease by ID
      .addCase(fetchLeaseById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLeaseById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentLease = action.payload;
      })
      .addCase(fetchLeaseById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create lease
      .addCase(createLease.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createLease.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leases.push(action.payload);
      })
      .addCase(createLease.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update lease
      .addCase(updateLease.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateLease.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.leases.findIndex((lease) => lease._id === action.payload._id);
        if (index !== -1) {
          state.leases[index] = action.payload;
        }
      })
      .addCase(updateLease.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Terminate lease
      .addCase(terminateLease.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(terminateLease.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.leases.findIndex((lease) => lease._id === action.payload._id);
        if (index !== -1) {
          state.leases[index] = action.payload;
        }
      })
      .addCase(terminateLease.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Renew lease
      .addCase(renewLease.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(renewLease.fulfilled, (state, action) => {
        state.isLoading = false;
        state.leases.push(action.payload);
      })
      .addCase(renewLease.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Deposit summary
      .addCase(fetchDepositSummary.pending, (state) => {
        state.depositLoading = true;
      })
      .addCase(fetchDepositSummary.fulfilled, (state, action) => {
        state.depositLoading = false;
        state.depositSummary = action.payload;
      })
      .addCase(fetchDepositSummary.rejected, (state, action) => {
        state.depositLoading = false;
        state.error = action.payload;
      })
      // Deposit deduction request
      .addCase(requestDepositDeduction.pending, (state) => {
        state.depositLoading = true;
      })
      .addCase(requestDepositDeduction.fulfilled, (state, action) => {
        state.depositLoading = false;
        state.currentLease = action.payload;
      })
      .addCase(requestDepositDeduction.rejected, (state, action) => {
        state.depositLoading = false;
        state.error = action.payload;
      })
      // Process deposit deduction
      .addCase(processDepositDeduction.pending, (state) => {
        state.depositLoading = true;
      })
      .addCase(processDepositDeduction.fulfilled, (state, action) => {
        state.depositLoading = false;
        state.currentLease = action.payload;
      })
      .addCase(processDepositDeduction.rejected, (state, action) => {
        state.depositLoading = false;
        state.error = action.payload;
      })
      // Process deposit refund
      .addCase(processDepositRefund.pending, (state) => {
        state.depositLoading = true;
      })
      .addCase(processDepositRefund.fulfilled, (state, action) => {
        state.depositLoading = false;
        state.currentLease = action.payload;
      })
      .addCase(processDepositRefund.rejected, (state, action) => {
        state.depositLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = leaseSlice.actions;
export default leaseSlice.reducer;
