import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { settingsService } from '../../services/api';

const initialState = {
  settings: {
    exchangeRateUSDToCDF: 2500,
    rentReminderDaysBefore: 5,
    lateFeePercentage: 5,
    lateFeeGracePeriodDays: 5,
    contractExpiryReminderDays: 30,
    systemEmail: 'noreply@lokatos.com',
    smsProvider: 'none',
    emailProvider: 'nodemailer',
    companyName: 'Lokatos',
    companyAddress: '',
    companyPhone: '',
    companyLogo: '',
    defaultCurrency: 'USD',
    maintenanceCategories: [],
    expenseCategories: [],
  },
  isLoading: false,
  error: null,
  successMessage: null,
};

// Async thunks
export const fetchSettings = createAsyncThunk(
  'settings/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const response = await settingsService.get();
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement des paramètres');
    }
  }
);

export const updateSettings = createAsyncThunk(
  'settings/update',
  async (data, { rejectWithValue }) => {
    try {
      const response = await settingsService.update(data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de mise à jour des paramètres');
    }
  }
);

export const updateExchangeRate = createAsyncThunk(
  'settings/updateExchangeRate',
  async (rate, { rejectWithValue }) => {
    try {
      const response = await settingsService.updateExchangeRate(rate);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de mise à jour du taux de change');
    }
  }
);

const settingsSlice = createSlice({
  name: 'settings',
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
      // Fetch settings
      .addCase(fetchSettings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.settings = action.payload;
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update settings
      .addCase(updateSettings.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.successMessage = null;
      })
      .addCase(updateSettings.fulfilled, (state, action) => {
        state.isLoading = false;
        state.settings = action.payload;
        state.successMessage = 'Paramètres mis à jour avec succès';
      })
      .addCase(updateSettings.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update exchange rate
      .addCase(updateExchangeRate.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateExchangeRate.fulfilled, (state, action) => {
        state.isLoading = false;
        state.settings.exchangeRateUSDToCDF = action.payload.exchangeRateUSDToCDF;
        state.successMessage = 'Taux de change mis à jour avec succès';
      })
      .addCase(updateExchangeRate.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSuccessMessage } = settingsSlice.actions;
export default settingsSlice.reducer;
