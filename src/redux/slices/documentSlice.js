import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { documentService } from '../../services/api';

const initialState = {
  documents: [],
  currentDocument: null,
  isLoading: false,
  error: null,
  uploadProgress: 0,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  },
  filters: {
    ownerType: '',
    ownerId: '',
    category: '',
    search: ''
  }
};

// Fetch all documents
export const fetchDocuments = createAsyncThunk(
  'documents/fetchAll',
  async (params, { rejectWithValue }) => {
    try {
      const response = await documentService.getAll(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de chargement');
    }
  }
);

// Fetch document by ID
export const fetchDocumentById = createAsyncThunk(
  'documents/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await documentService.getById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Document non trouvé');
    }
  }
);

// Upload document
export const uploadDocument = createAsyncThunk(
  'documents/upload',
  async ({ file, metadata }, { rejectWithValue, dispatch }) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      // Add metadata
      Object.keys(metadata).forEach(key => {
        if (metadata[key] !== undefined && metadata[key] !== null) {
          formData.append(key, metadata[key]);
        }
      });

      const response = await documentService.upload(formData, (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        dispatch(setUploadProgress(progress));
      });

      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors du téléchargement');
    }
  }
);

// Upload multiple documents
export const uploadMultipleDocuments = createAsyncThunk(
  'documents/uploadMultiple',
  async ({ files, metadata }, { rejectWithValue, dispatch }) => {
    try {
      const uploadPromises = files.map(file => 
        dispatch(uploadDocument({ file, metadata })).unwrap()
      );
      
      const results = await Promise.all(uploadPromises);
      return results;
    } catch (error) {
      return rejectWithValue(error.message || 'Erreur lors du téléchargement multiple');
    }
  }
);

// Update document
export const updateDocument = createAsyncThunk(
  'documents/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await documentService.update(id, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de mise à jour');
    }
  }
);

// Delete document
export const deleteDocument = createAsyncThunk(
  'documents/delete',
  async (id, { rejectWithValue }) => {
    try {
      await documentService.delete(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de suppression');
    }
  }
);

// Archive document
export const archiveDocument = createAsyncThunk(
  'documents/archive',
  async (id, { rejectWithValue }) => {
    try {
      const response = await documentService.archive(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur d\'archivage');
    }
  }
);

// Download document
export const downloadDocument = createAsyncThunk(
  'documents/download',
  async (id, { rejectWithValue }) => {
    try {
      const response = await documentService.download(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Erreur de téléchargement');
    }
  }
);

const documentSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        ownerType: '',
        ownerId: '',
        category: '',
        search: ''
      };
    },
    setUploadProgress: (state, action) => {
      state.uploadProgress = action.payload;
    },
    resetUploadProgress: (state) => {
      state.uploadProgress = 0;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch documents
      .addCase(fetchDocuments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDocuments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.documents = action.payload.data;
        state.pagination = {
          page: action.payload.currentPage,
          limit: action.payload.count,
          total: action.payload.total,
          totalPages: action.payload.totalPages
        };
      })
      .addCase(fetchDocuments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Fetch document by ID
      .addCase(fetchDocumentById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDocumentById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentDocument = action.payload.data;
      })
      .addCase(fetchDocumentById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Upload document
      .addCase(uploadDocument.pending, (state) => {
        state.isLoading = true;
        state.error = null;
        state.uploadProgress = 0;
      })
      .addCase(uploadDocument.fulfilled, (state, action) => {
        state.isLoading = false;
        state.documents = [action.payload.data, ...state.documents];
        state.uploadProgress = 100;
      })
      .addCase(uploadDocument.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
        state.uploadProgress = 0;
      })

      // Upload multiple documents
      .addCase(uploadMultipleDocuments.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(uploadMultipleDocuments.fulfilled, (state, action) => {
        state.isLoading = false;
        const newDocuments = action.payload.map(result => result.data);
        state.documents = [...newDocuments, ...state.documents];
      })
      .addCase(uploadMultipleDocuments.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Update document
      .addCase(updateDocument.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateDocument.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.documents.findIndex(doc => doc._id === action.payload.data._id);
        if (index !== -1) {
          state.documents[index] = action.payload.data;
        }
        if (state.currentDocument?._id === action.payload.data._id) {
          state.currentDocument = action.payload.data;
        }
      })
      .addCase(updateDocument.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Delete document
      .addCase(deleteDocument.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.isLoading = false;
        state.documents = state.documents.filter(doc => doc._id !== action.payload);
        if (state.currentDocument?._id === action.payload) {
          state.currentDocument = null;
        }
      })
      .addCase(deleteDocument.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      // Archive document
      .addCase(archiveDocument.fulfilled, (state, action) => {
        const index = state.documents.findIndex(doc => doc._id === action.payload.data._id);
        if (index !== -1) {
          state.documents[index] = action.payload.data;
        }
      });
  },
});

export const {
  clearError,
  setFilters,
  clearFilters,
  setUploadProgress,
  resetUploadProgress
} = documentSlice.actions;

export default documentSlice.reducer;
