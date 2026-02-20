import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { paymentService } from '../../services/api';

const initialState = {
  payments: [],
  currentPayment: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
  },
};

export const fetchPayments = createAsyncThunk(
  'payments/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await paymentService.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

export const fetchPaymentById = createAsyncThunk(
  'payments/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await paymentService.getById(id);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

export const createPayment = createAsyncThunk(
  'payments/create',
  async (data, { rejectWithValue }) => {
    try {
      const response = await paymentService.create(data);
      // Return full response to include autoSplit info
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de création');
    }
  }
);

export const createBulkRentPayments = createAsyncThunk(
  'payments/createBulkRent',
  async (data, { rejectWithValue }) => {
    try {
      const response = await paymentService.createBulkRent(data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de création groupée');
    }
  }
);

export const updatePayment = createAsyncThunk(
  'payments/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await paymentService.update(id, data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de mise à jour');
    }
  }
);

export const recordPayment = createAsyncThunk(
  'payments/record',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await paymentService.recordPayment(id, data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur d\'enregistrement');
    }
  }
);

export const deletePayment = createAsyncThunk(
  'payments/delete',
  async (id, { rejectWithValue }) => {
    try {
      await paymentService.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de suppression');
    }
  }
);

const paymentSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all payments
      .addCase(fetchPayments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPayments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.payments = action.payload.data || action.payload;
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
      .addCase(fetchPayments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch payment by ID
      .addCase(fetchPaymentById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPaymentById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentPayment = action.payload;
      })
      .addCase(fetchPaymentById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Create payment
      .addCase(createPayment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createPayment.fulfilled, (state, action) => {
        state.isLoading = false;
        // Handle both old format (data directly) and new format (response object with data)
        const payment = action.payload?.data || action.payload;
        if (payment && payment._id) {
          state.payments.push(payment);
        }
      })
      .addCase(createPayment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Bulk rent payments
      .addCase(createBulkRentPayments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createBulkRentPayments.fulfilled, (state, action) => {
        state.isLoading = false;
        if (action.payload?.data) {
          state.payments.push(...action.payload.data);
        }
      })
      .addCase(createBulkRentPayments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update payment
      .addCase(updatePayment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updatePayment.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.payments.findIndex((payment) => payment._id === action.payload._id);
        if (index !== -1) {
          state.payments[index] = action.payload;
        }
      })
      .addCase(updatePayment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Record payment
      .addCase(recordPayment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(recordPayment.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.payments.findIndex((payment) => payment._id === action.payload._id);
        if (index !== -1) {
          state.payments[index] = action.payload;
        }
      })
      .addCase(recordPayment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Delete payment
      .addCase(deletePayment.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deletePayment.fulfilled, (state, action) => {
        state.isLoading = false;
        state.payments = state.payments.filter((payment) => payment._id !== action.payload);
      })
      .addCase(deletePayment.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = paymentSlice.actions;
export default paymentSlice.reducer;
