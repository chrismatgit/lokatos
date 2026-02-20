import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import {
  Box,
  Typography,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  CardMedia,
  IconButton,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  Chip,
  Tooltip,
  CircularProgress,
  Pagination,
  Divider,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  alpha,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Download as DownloadIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Visibility as ViewIcon,
  Close as CloseIcon,
  Description as FileIcon,
  PictureAsPdf as PdfIcon,
  Image as ImageIcon,
  InsertDriveFile as DocIcon,
  Folder as FolderIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  GridView as GridViewIcon,
  ViewList as ListViewIcon,
  AttachFile as AttachFileIcon,
  Article as ArticleIcon,
  Receipt as ReceiptIcon,
  Gavel as ContractIcon,
  Build as MaintenanceIcon,
  HomeWork as PropertyIcon,
  Payment as PaymentIcon,
  InsertPhoto as PhotoIcon,
  Shield as InsuranceIcon,
} from '@mui/icons-material';
import FileUpload from '../../components/common/FileUpload';
import ConfirmModal from '../../components/common/ConfirmModal';
import {
  fetchDocuments,
  uploadDocument,
  deleteDocument
} from '../../redux/slices/documentSlice';
import { fetchBuildings } from '../../redux/slices/buildingSlice';
import { fetchUnits } from '../../redux/slices/unitSlice';
import { fetchTenants } from '../../redux/slices/tenantSlice';
import { fetchLeases } from '../../redux/slices/leaseSlice';
import { fetchPayments } from '../../redux/slices/paymentSlice';

const Documents = () => {
  const dispatch = useDispatch();
  const { documents, isLoading, pagination } = useSelector((state) => state.documents);
  const { buildings } = useSelector((state) => state.buildings);
  const { units } = useSelector((state) => state.units);
  const { tenants } = useSelector((state) => state.tenants);
  const { leases } = useSelector((state) => state.leases);
  const { payments } = useSelector((state) => state.payments);

  // Local state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterOwnerType, setFilterOwnerType] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [uploadMetadata, setUploadMetadata] = useState({
    ownerType: 'building',
    ownerId: '',
    category: 'contract',
    title: '',
    notes: '',
    expiryDate: ''
  });

  // Categories with icons - Match backend enum: ['id', 'contract', 'receipt', 'property_doc', 'insurance', 'tax', 'other']
  const categories = [
    { value: 'contract', label: 'Contrat', icon: ContractIcon, color: '#667eea' },
    { value: 'id', label: 'Pièce d\'identité', icon: PersonIcon, color: '#10b981' },
    { value: 'receipt', label: 'Reçu', icon: ReceiptIcon, color: '#8b5cf6' },
    { value: 'property_doc', label: 'Document propriété', icon: ArticleIcon, color: '#6366f1' },
    { value: 'insurance', label: 'Assurance', icon: InsuranceIcon, color: '#f59e0b' },
    { value: 'tax', label: 'Document fiscal', icon: ReceiptIcon, color: '#f97316' },
    { value: 'other', label: 'Autre', icon: FileIcon, color: '#6b7280' }
  ];

  // Owner types - Match backend enum: ['tenant', 'landlord', 'building', 'unit', 'lease', 'payment']
  const ownerTypes = [
    { value: 'building', label: 'Bâtiment', icon: PropertyIcon },
    { value: 'unit', label: 'Unité', icon: PropertyIcon },
    { value: 'tenant', label: 'Locataire', icon: PersonIcon },
    { value: 'landlord', label: 'Propriétaire', icon: PersonIcon },
    { value: 'lease', label: 'Bail', icon: ArticleIcon },
    { value: 'payment', label: 'Paiement', icon: PaymentIcon }
  ];

  // Fetch documents
  // Fetch reference data on mount
  useEffect(() => {
    dispatch(fetchBuildings({ limit: 100 }));
    dispatch(fetchUnits({ limit: 100 }));
    dispatch(fetchTenants({ limit: 100 }));
    dispatch(fetchLeases({ limit: 100 }));
    dispatch(fetchPayments({ limit: 100 }));
  }, [dispatch]);

  // Fetch documents
  useEffect(() => {
    const params = {
      page: currentPage,
      limit: 12,
      search: searchTerm,
      category: filterCategory,
      ownerType: filterOwnerType
    };
    dispatch(fetchDocuments(params));
  }, [dispatch, currentPage, searchTerm, filterCategory, filterOwnerType]);

  // Get owner options based on selected owner type
  const getOwnerOptions = () => {
    switch (uploadMetadata.ownerType) {
      case 'building':
        return (buildings || []).map(b => ({ id: b._id, label: b.name }));
      case 'unit':
        return (units || []).map(u => ({ id: u._id, label: `${u.unitNumber} - ${u.building?.name || 'N/A'}` }));
      case 'tenant':
        return (tenants || []).map(t => ({ id: t._id, label: `${t.firstName} ${t.lastName}` }));
      case 'landlord':
        return []; // Would need landlords endpoint
      case 'lease':
        return (leases || []).map(l => ({ id: l._id, label: `Bail #${l._id?.slice(-6)} - ${l.tenant?.firstName || 'N/A'}` }));
      case 'payment':
        return (payments || []).map(p => ({ id: p._id, label: `Paiement #${p._id?.slice(-6)} - ${p.amount || 0} ${p.currency || 'USD'}` }));
      default:
        return [];
    }
  };

  // Handle file upload
  const handleFileUpload = async (files) => {
    if (!uploadMetadata.ownerId) {
      toast.error('Veuillez sélectionner un propriétaire');
      return;
    }
    if (!uploadMetadata.title) {
      toast.error('Veuillez saisir un titre');
      return;
    }
    
    try {
      for (const file of files) {
        await dispatch(uploadDocument({
          file,
          metadata: uploadMetadata
        })).unwrap();
      }
      toast.success('Document(s) téléchargé(s) avec succès');
      setShowUploadModal(false);
      setUploadMetadata({
        ownerType: 'building',
        ownerId: '',
        category: 'contract',
        title: '',
        notes: '',
        expiryDate: ''
      });
    } catch (error) {
      toast.error(error || 'Erreur lors du téléchargement');
    }
  };

  // Handle delete
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await dispatch(deleteDocument(selectedDocument._id)).unwrap();
      toast.success('Document supprimé avec succès');
      setShowDeleteModal(false);
      setSelectedDocument(null);
    } catch (error) {
      toast.error(error || 'Erreur lors de la suppression');
    } finally {
      setDeleting(false);
    }
  };

  // Handle download
  const handleDownload = (document) => {
    try {
      window.open(document.fileUrl, '_blank');
    } catch {
      toast.error('Erreur lors du téléchargement');
    }
  };

  // Get file icon component
  const getFileIcon = (fileType, size = 'medium') => {
    const iconSize = size === 'large' ? 64 : size === 'medium' ? 40 : 24;
    const props = { sx: { fontSize: iconSize } };
    
    switch (fileType) {
      case 'image':
        return <ImageIcon {...props} sx={{ ...props.sx, color: '#ec4899' }} />;
      case 'pdf':
        return <PdfIcon {...props} sx={{ ...props.sx, color: '#ef4444' }} />;
      case 'doc':
        return <DocIcon {...props} sx={{ ...props.sx, color: '#3b82f6' }} />;
      default:
        return <FileIcon {...props} sx={{ ...props.sx, color: '#6b7280' }} />;
    }
  };

  // Get category info
  const getCategoryInfo = (categoryValue) => {
    return categories.find(c => c.value === categoryValue) || categories[categories.length - 1];
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Calculate stats
  const stats = {
    total: pagination?.total || documents.length,
    contracts: documents.filter(d => d.category === 'contract').length,
    photos: documents.filter(d => d.category === 'photo').length,
    invoices: documents.filter(d => d.category === 'invoice').length,
  };

  // Stat cards configuration
  const statCards = [
    { 
      title: 'Total Documents', 
      value: stats.total, 
      icon: FolderIcon, 
      color: '#667eea',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    { 
      title: 'Contrats', 
      value: stats.contracts, 
      icon: ContractIcon, 
      color: '#10b981',
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
    },
    { 
      title: 'Photos', 
      value: stats.photos, 
      icon: PhotoIcon, 
      color: '#ec4899',
      gradient: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)'
    },
    { 
      title: 'Factures', 
      value: stats.invoices, 
      icon: ReceiptIcon, 
      color: '#f59e0b',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
    },
  ];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar
            sx={{
              width: 48,
              height: 48,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
          >
            <FolderIcon sx={{ fontSize: 28 }} />
          </Avatar>
          <Box>
            <Typography variant="h4" fontWeight="bold" color="text.primary">
              Documents
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Gérez tous vos documents et fichiers
            </Typography>
          </Box>
        </Box>
        <Button
          variant="contained"
          startIcon={<UploadIcon />}
          onClick={() => setShowUploadModal(true)}
          sx={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
            },
            px: 3,
            py: 1.2,
          }}
        >
          Télécharger
        </Button>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
            <Card
              elevation={0}
              sx={{
                background: stat.gradient,
                color: 'white',
                borderRadius: 3,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box>
                    <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
                      {stat.title}
                    </Typography>
                    <Typography variant="h3" fontWeight="bold">
                      {stat.value}
                    </Typography>
                  </Box>
                  <Avatar
                    sx={{
                      bgcolor: 'rgba(255, 255, 255, 0.2)',
                      width: 56,
                      height: 56,
                    }}
                  >
                    <stat.icon sx={{ fontSize: 32 }} />
                  </Avatar>
                </Box>
              </CardContent>
              {/* Decorative circle */}
              <Box
                sx={{
                  position: 'absolute',
                  bottom: -30,
                  right: -30,
                  width: 100,
                  height: 100,
                  borderRadius: '50%',
                  bgcolor: 'rgba(255, 255, 255, 0.1)',
                }}
              />
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Filters & Search */}
      <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Rechercher des documents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                }
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Catégorie</InputLabel>
              <Select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                label="Catégorie"
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="">
                  <em>Toutes catégories</em>
                </MenuItem>
                {categories.map(cat => (
                  <MenuItem key={cat.value} value={cat.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <cat.icon sx={{ fontSize: 18, color: cat.color }} />
                      {cat.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Type</InputLabel>
              <Select
                value={filterOwnerType}
                onChange={(e) => setFilterOwnerType(e.target.value)}
                label="Type"
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="">
                  <em>Tous types</em>
                </MenuItem>
                {ownerTypes.map(type => (
                  <MenuItem key={type.value} value={type.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <type.icon sx={{ fontSize: 18 }} />
                      {type.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 3 }} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
            <Tooltip title="Vue grille">
              <IconButton 
                onClick={() => setViewMode('grid')}
                color={viewMode === 'grid' ? 'primary' : 'default'}
                sx={{ 
                  bgcolor: viewMode === 'grid' ? alpha('#667eea', 0.1) : 'transparent',
                  borderRadius: 2
                }}
              >
                <GridViewIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Vue liste">
              <IconButton 
                onClick={() => setViewMode('list')}
                color={viewMode === 'list' ? 'primary' : 'default'}
                sx={{ 
                  bgcolor: viewMode === 'list' ? alpha('#667eea', 0.1) : 'transparent',
                  borderRadius: 2
                }}
              >
                <ListViewIcon />
              </IconButton>
            </Tooltip>
          </Grid>
        </Grid>
      </Paper>

      {/* Loading State */}
      {isLoading && documents.length === 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {/* Empty State */}
      {!isLoading && documents.length === 0 && (
        <Paper
          elevation={0}
          sx={{
            p: 6,
            textAlign: 'center',
            borderRadius: 3,
            border: '2px dashed',
            borderColor: 'divider',
            bgcolor: 'background.default',
          }}
        >
          <Avatar
            sx={{
              width: 80,
              height: 80,
              bgcolor: alpha('#667eea', 0.1),
              mx: 'auto',
              mb: 3,
            }}
          >
            <FolderIcon sx={{ fontSize: 40, color: '#667eea' }} />
          </Avatar>
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Aucun document
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 400, mx: 'auto' }}>
            Commencez par télécharger votre premier document pour organiser vos fichiers
          </Typography>
          <Button
            variant="contained"
            startIcon={<UploadIcon />}
            onClick={() => setShowUploadModal(true)}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              px: 4,
              py: 1.5,
            }}
          >
            Télécharger un document
          </Button>
        </Paper>
      )}

      {/* Documents Grid View */}
      {!isLoading && documents.length > 0 && viewMode === 'grid' && (
        <Grid container spacing={3}>
          {documents.map((doc) => {
            const categoryInfo = getCategoryInfo(doc.category);
            return (
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={doc._id}>
                <Card
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                      borderColor: categoryInfo.color,
                    },
                  }}
                >
                  {/* Preview Area */}
                  <Box
                    sx={{
                      height: 160,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: alpha(categoryInfo.color, 0.05),
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    {doc.fileType === 'image' && doc.fileUrl ? (
                      <CardMedia
                        component="img"
                        image={doc.fileUrl}
                        alt={doc.title}
                        sx={{ height: '100%', width: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      getFileIcon(doc.fileType, 'large')
                    )}
                    
                    {/* Hover Actions */}
                    <Box
                      sx={{
                        position: 'absolute',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1,
                        bgcolor: 'rgba(0,0,0,0.6)',
                        opacity: 0,
                        transition: 'opacity 0.3s',
                        '&:hover': { opacity: 1 },
                      }}
                    >
                      <Tooltip title="Aperçu">
                        <IconButton
                          onClick={() => {
                            setSelectedDocument(doc);
                            setShowPreviewModal(true);
                          }}
                          sx={{ bgcolor: 'white', '&:hover': { bgcolor: 'grey.100' } }}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Télécharger">
                        <IconButton
                          onClick={() => handleDownload(doc)}
                          sx={{ bgcolor: 'white', '&:hover': { bgcolor: 'grey.100' } }}
                        >
                          <DownloadIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Supprimer">
                        <IconButton
                          onClick={() => {
                            setSelectedDocument(doc);
                            setShowDeleteModal(true);
                          }}
                          sx={{ bgcolor: 'white', '&:hover': { bgcolor: 'error.light', color: 'white' } }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>

                  {/* Content */}
                  <CardContent sx={{ p: 2.5 }}>
                    <Typography 
                      variant="subtitle1" 
                      fontWeight="600" 
                      noWrap 
                      title={doc.title}
                      sx={{ mb: 1.5 }}
                    >
                      {doc.title || 'Sans titre'}
                    </Typography>
                    
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Chip
                        icon={<categoryInfo.icon sx={{ fontSize: 16 }} />}
                        label={categoryInfo.label}
                        size="small"
                        sx={{
                          bgcolor: alpha(categoryInfo.color, 0.1),
                          color: categoryInfo.color,
                          fontWeight: 500,
                          alignSelf: 'flex-start',
                          '& .MuiChip-icon': { color: categoryInfo.color }
                        }}
                      />
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                        <AttachFileIcon sx={{ fontSize: 16 }} />
                        <Typography variant="caption">
                          {formatFileSize(doc.fileSize)}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                        <CalendarIcon sx={{ fontSize: 16 }} />
                        <Typography variant="caption">
                          {formatDate(doc.createdAt)}
                        </Typography>
                      </Box>
                      
                      {doc.uploadedBy && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                          <PersonIcon sx={{ fontSize: 16 }} />
                          <Typography variant="caption" noWrap>
                            {doc.uploadedBy.firstName} {doc.uploadedBy.lastName}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Documents List View */}
      {!isLoading && documents.length > 0 && viewMode === 'list' && (
        <Paper elevation={0} sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell sx={{ fontWeight: 600 }}>Document</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Catégorie</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Taille</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Auteur</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {documents.map((doc) => {
                  const categoryInfo = getCategoryInfo(doc.category);
                  return (
                    <TableRow 
                      key={doc._id}
                      hover
                      sx={{ '&:last-child td': { border: 0 } }}
                    >
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar
                            variant="rounded"
                            sx={{
                              bgcolor: alpha(categoryInfo.color, 0.1),
                              width: 44,
                              height: 44,
                            }}
                          >
                            {getFileIcon(doc.fileType, 'small')}
                          </Avatar>
                          <Typography fontWeight={500} noWrap sx={{ maxWidth: 200 }}>
                            {doc.title || 'Sans titre'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          icon={<categoryInfo.icon sx={{ fontSize: 16 }} />}
                          label={categoryInfo.label}
                          size="small"
                          sx={{
                            bgcolor: alpha(categoryInfo.color, 0.1),
                            color: categoryInfo.color,
                            fontWeight: 500,
                            '& .MuiChip-icon': { color: categoryInfo.color }
                          }}
                        />
                      </TableCell>
                      <TableCell>{formatFileSize(doc.fileSize)}</TableCell>
                      <TableCell>{formatDate(doc.createdAt)}</TableCell>
                      <TableCell>
                        {doc.uploadedBy ? `${doc.uploadedBy.firstName} ${doc.uploadedBy.lastName}` : '-'}
                      </TableCell>
                      <TableCell align="right">
                        <Tooltip title="Aperçu">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setSelectedDocument(doc);
                              setShowPreviewModal(true);
                            }}
                          >
                            <ViewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Télécharger">
                          <IconButton size="small" onClick={() => handleDownload(doc)}>
                            <DownloadIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Supprimer">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => {
                              setSelectedDocument(doc);
                              setShowDeleteModal(true);
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {/* Pagination */}
      {pagination?.totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={pagination.totalPages}
            page={currentPage}
            onChange={(e, page) => setCurrentPage(page)}
            color="primary"
            size="large"
            showFirstButton
            showLastButton
          />
        </Box>
      )}

      {/* Upload Modal */}
      <Dialog
        open={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ bgcolor: alpha('#667eea', 0.1) }}>
                <UploadIcon sx={{ color: '#667eea' }} />
              </Avatar>
              <Typography variant="h5" fontWeight="bold">
                Télécharger un document
              </Typography>
            </Box>
            <IconButton onClick={() => setShowUploadModal(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        
        <Divider />
        
        <DialogContent sx={{ pt: 3 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Type de propriétaire *</InputLabel>
                <Select
                  value={uploadMetadata.ownerType}
                  onChange={(e) => setUploadMetadata({ ...uploadMetadata, ownerType: e.target.value, ownerId: '' })}
                  label="Type de propriétaire *"
                >
                  {ownerTypes.map(type => (
                    <MenuItem key={type.value} value={type.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <type.icon sx={{ fontSize: 20 }} />
                        {type.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Sélectionner {ownerTypes.find(t => t.value === uploadMetadata.ownerType)?.label || ''} *</InputLabel>
                <Select
                  value={uploadMetadata.ownerId}
                  onChange={(e) => setUploadMetadata({ ...uploadMetadata, ownerId: e.target.value })}
                  label={`Sélectionner ${ownerTypes.find(t => t.value === uploadMetadata.ownerType)?.label || ''} *`}
                  disabled={uploadMetadata.ownerType === 'landlord'}
                >
                  {getOwnerOptions().map(option => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
                {uploadMetadata.ownerType === 'landlord' && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                    Les propriétaires ne sont pas encore disponibles
                  </Typography>
                )}
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Catégorie *</InputLabel>
                <Select
                  value={uploadMetadata.category}
                  onChange={(e) => setUploadMetadata({ ...uploadMetadata, category: e.target.value })}
                  label="Catégorie *"
                >
                  {categories.map(cat => (
                    <MenuItem key={cat.value} value={cat.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <cat.icon sx={{ fontSize: 20, color: cat.color }} />
                        {cat.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type="date"
                label="Date d'expiration"
                value={uploadMetadata.expiryDate}
                onChange={(e) => setUploadMetadata({ ...uploadMetadata, expiryDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid size={12}>
              <TextField
                fullWidth
                required
                label="Titre *"
                value={uploadMetadata.title}
                onChange={(e) => setUploadMetadata({ ...uploadMetadata, title: e.target.value })}
                placeholder="Titre du document"
              />
            </Grid>
            
            <Grid size={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Notes"
                value={uploadMetadata.notes}
                onChange={(e) => setUploadMetadata({ ...uploadMetadata, notes: e.target.value })}
                placeholder="Notes additionnelles (optionnel)"
              />
            </Grid>
            
            <Grid size={12}>
              <Paper
                elevation={0}
                sx={{
                  p: 3,
                  border: '2px dashed',
                  borderColor: 'divider',
                  borderRadius: 2,
                  bgcolor: 'grey.50',
                }}
              >
                <FileUpload
                  onUpload={handleFileUpload}
                  accept={uploadMetadata.category === 'photo' ? ['image/*'] : ['.pdf', '.doc', '.docx', 'image/*']}
                  maxSize={uploadMetadata.category === 'photo' ? 5 : 10}
                  multiple={true}
                  uploadType={uploadMetadata.category === 'photo' ? 'image' : 'document'}
                />
              </Paper>
            </Grid>
          </Grid>
        </DialogContent>
      </Dialog>

      {/* Preview Modal */}
      <Dialog
        open={showPreviewModal}
        onClose={() => {
          setShowPreviewModal(false);
          setSelectedDocument(null);
        }}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: { 
            borderRadius: 3,
            bgcolor: 'grey.900',
          }
        }}
      >
        <DialogTitle sx={{ color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" noWrap sx={{ maxWidth: '80%' }}>
            {selectedDocument?.title || 'Aperçu'}
          </Typography>
          <Box>
            <IconButton 
              onClick={() => selectedDocument && handleDownload(selectedDocument)}
              sx={{ color: 'white' }}
            >
              <DownloadIcon />
            </IconButton>
            <IconButton
              onClick={() => {
                setShowPreviewModal(false);
                setSelectedDocument(null);
              }}
              sx={{ color: 'white' }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        
        <DialogContent sx={{ p: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 500 }}>
          {selectedDocument && (
            <>
              {selectedDocument.fileType === 'image' ? (
                <Box
                  component="img"
                  src={selectedDocument.fileUrl}
                  alt={selectedDocument.title}
                  sx={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain' }}
                />
              ) : selectedDocument.fileType === 'pdf' ? (
                <Box
                  component="iframe"
                  src={selectedDocument.fileUrl}
                  sx={{ width: '100%', height: '75vh', border: 'none' }}
                  title={selectedDocument.title}
                />
              ) : (
                <Box sx={{ textAlign: 'center', color: 'white', p: 4 }}>
                  {getFileIcon(selectedDocument.fileType, 'large')}
                  <Typography variant="h6" sx={{ mt: 2 }}>
                    Aperçu non disponible
                  </Typography>
                  <Typography variant="body2" color="grey.400" sx={{ mb: 3 }}>
                    Ce type de fichier ne peut pas être prévisualisé
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<DownloadIcon />}
                    onClick={() => handleDownload(selectedDocument)}
                  >
                    Télécharger le fichier
                  </Button>
                </Box>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedDocument && (
        <ConfirmModal
          open={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setSelectedDocument(null);
          }}
          onConfirm={handleDelete}
          title="Supprimer le document"
          message={`Êtes-vous sûr de vouloir supprimer "${selectedDocument.title || 'ce document'}" ? Cette action est irréversible.`}
          confirmText="Supprimer"
          cancelText="Annuler"
          confirmColor="error"
          loading={deleting}
        />
      )}
    </Box>
  );
};

export default Documents;
