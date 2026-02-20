import React, { useState, useRef, useCallback } from 'react';
import { FiUpload, FiX, FiFile, FiImage, FiFileText, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * FileUpload Component - Comprehensive file upload with drag & drop
 * 
 * Features:
 * - Drag and drop support
 * - Multiple file upload
 * - File type validation
 * - Size limit validation
 * - Upload progress
 * - Preview for images
 * - File list management
 * 
 * @param {Object} props
 * @param {Function} props.onUpload - Callback when files are uploaded
 * @param {Array} props.accept - Accepted file types (e.g., ['image/*', '.pdf'])
 * @param {Number} props.maxSize - Max file size in MB (default: 10)
 * @param {Boolean} props.multiple - Allow multiple files (default: false)
 * @param {String} props.uploadType - Type of upload: 'image' or 'document'
 * @param {String} props.label - Custom label text
 * @param {Boolean} props.disabled - Disable upload
 */
const FileUpload = ({
  onUpload,
  accept = ['*/*'],
  maxSize = 10,
  multiple = false,
  uploadType = 'document',
  label,
  disabled = false
}) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState([]);
  const fileInputRef = useRef(null);

  // Validate file
  const validateFile = useCallback((file) => {
    const errors = [];
    
    // Check file size
    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > maxSize) {
      errors.push(`${file.name}: Taille maximale ${maxSize}MB dépassée (${sizeMB.toFixed(2)}MB)`);
    }

    // Check file type
    const fileExtension = file.name.split('.').pop().toLowerCase();
    const mimeType = file.type;
    
    const isAccepted = accept.some(type => {
      if (type === '*/*') return true;
      if (type.startsWith('.')) return type.slice(1) === fileExtension;
      if (type.endsWith('/*')) {
        const category = type.split('/')[0];
        return mimeType.startsWith(category);
      }
      return mimeType === type;
    });

    if (!isAccepted) {
      errors.push(`${file.name}: Type de fichier non autorisé`);
    }

    return errors;
  }, [accept, maxSize]);

  // Handle file selection
  const handleFiles = useCallback((selectedFiles) => {
    const fileArray = Array.from(selectedFiles);
    const validationErrors = [];
    const validFiles = [];

    fileArray.forEach(file => {
      const fileErrors = validateFile(file);
      if (fileErrors.length > 0) {
        validationErrors.push(...fileErrors);
      } else {
        // Create preview for images
        const fileWithPreview = {
          file,
          id: `${file.name}-${Date.now()}`,
          name: file.name,
          size: file.size,
          type: file.type,
          preview: null,
          progress: 0,
          status: 'pending' // pending, uploading, success, error
        };

        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onloadend = () => {
            fileWithPreview.preview = reader.result;
            setFiles(prev => [...prev.filter(f => f.id !== fileWithPreview.id), fileWithPreview]);
          };
          reader.readAsDataURL(file);
        }

        validFiles.push(fileWithPreview);
      }
    });

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      setTimeout(() => setErrors([]), 5000);
    }

    if (validFiles.length > 0) {
      setFiles(prev => multiple ? [...prev, ...validFiles] : validFiles);
    }
  }, [multiple, validateFile]);

  // Handle drag events
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  }, [disabled, handleFiles]);

  // Handle file input change
  const handleChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  // Remove file
  const removeFile = (fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  // Upload files
  const uploadFiles = async () => {
    if (files.length === 0) return;

    setUploading(true);
    
    try {
      // Update status to uploading
      setFiles(prev => prev.map(f => ({ ...f, status: 'uploading', progress: 0 })));

      // Call the onUpload callback with files
      if (onUpload) {
        await onUpload(files.map(f => f.file));
      }

      // Update status to success
      setFiles(prev => prev.map(f => ({ ...f, status: 'success', progress: 100 })));

      // Clear files after 2 seconds
      setTimeout(() => {
        setFiles([]);
      }, 2000);
    } catch (error) {
      console.error('Upload error:', error);
      setFiles(prev => prev.map(f => ({ ...f, status: 'error' })));
      setErrors([error.message || 'Erreur lors du téléchargement']);
      setTimeout(() => setErrors([]), 5000);
    } finally {
      setUploading(false);
    }
  };

  // Get file icon
  const getFileIcon = (type) => {
    if (type.startsWith('image/')) return <FiImage className="w-8 h-8" />;
    if (type === 'application/pdf') return <FiFileText className="w-8 h-8" />;
    return <FiFile className="w-8 h-8" />;
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="w-full">
      {/* Upload Area */}
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 hover:border-gray-400'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept={accept.join(',')}
          multiple={multiple}
          onChange={handleChange}
          disabled={disabled}
        />

        <FiUpload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        
        <p className="text-sm text-gray-600 mb-2">
          {label || (
            <>
              <span className="font-semibold text-blue-600">Cliquez pour télécharger</span>
              {' '}ou glissez-déposez
            </>
          )}
        </p>
        
        <p className="text-xs text-gray-500">
          {uploadType === 'image' 
            ? `Images (JPG, PNG, GIF, WEBP) jusqu'à ${maxSize}MB`
            : `Documents (PDF, DOC, DOCX) jusqu'à ${maxSize}MB`
          }
        </p>
        
        {multiple && (
          <p className="text-xs text-gray-500 mt-1">
            Plusieurs fichiers autorisés
          </p>
        )}
      </div>

      {/* Error Messages */}
      <AnimatePresence>
        {errors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4"
          >
            <div className="flex items-start">
              <FiAlertCircle className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
              <div className="flex-1">
                <h4 className="text-sm font-medium text-red-800 mb-1">
                  Erreurs de validation
                </h4>
                <ul className="text-sm text-red-700 space-y-1">
                  {errors.map((error, idx) => (
                    <li key={idx}>{error}</li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* File List */}
      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 space-y-2"
          >
            {files.map((file) => (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200"
              >
                {/* Preview/Icon */}
                <div className="flex-shrink-0">
                  {file.preview ? (
                    <img
                      src={file.preview}
                      alt={file.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center text-gray-500">
                      {getFileIcon(file.type)}
                    </div>
                  )}
                </div>

                {/* File Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatFileSize(file.size)}
                  </p>

                  {/* Progress Bar */}
                  {file.status === 'uploading' && (
                    <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>
                  )}
                </div>

                {/* Status Icon */}
                <div className="flex-shrink-0">
                  {file.status === 'success' && (
                    <FiCheckCircle className="w-5 h-5 text-green-500" />
                  )}
                  {file.status === 'error' && (
                    <FiAlertCircle className="w-5 h-5 text-red-500" />
                  )}
                  {file.status === 'pending' && !uploading && (
                    <button
                      onClick={() => removeFile(file.id)}
                      className="p-1 hover:bg-gray-200 rounded transition-colors"
                    >
                      <FiX className="w-5 h-5 text-gray-500" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload Button */}
      {files.length > 0 && files.some(f => f.status === 'pending') && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4"
        >
          <button
            onClick={uploadFiles}
            disabled={uploading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Téléchargement en cours...
              </>
            ) : (
              <>
                <FiUpload className="w-5 h-5" />
                Télécharger {files.length} fichier{files.length > 1 ? 's' : ''}
              </>
            )}
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default FileUpload;
