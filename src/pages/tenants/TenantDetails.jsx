import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Paper,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
  IconButton,
  Divider,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Alert,
  Snackbar,
  useTheme,
  useMediaQuery,
  alpha,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon,
  Home as HomeIcon,
  AttachMoney as AttachMoneyIcon,
  CalendarToday as CalendarIcon,
  Add as AddIcon,
  GetApp as DownloadIcon,
  PictureAsPdf as PdfIcon,
  TableChart as ExcelIcon,
} from '@mui/icons-material';
import { fetchTenantById } from '../../redux/slices/tenantSlice';
import { fetchPayments, createPayment } from '../../redux/slices/paymentSlice';
import Loader from '../../components/common/Loader';
import PaymentModal from '../../components/modals/PaymentModal';

const TenantDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { currentTenant, isLoading } = useSelector((state) => state.tenants);
  const { payments, isLoading: paymentsLoading } = useSelector((state) => state.payments);
  const [tabValue, setTabValue] = useState(0);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [exporting, setExporting] = useState(false);

  const handleExportPayments = async (format) => {
    try {
      setExporting(true);
      const token = localStorage.getItem('token');
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
      const response = await fetch(`${API_BASE}/payments/tenant/${id}/export/${format}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Erreur lors de l\'exportation');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      const ext = format === 'pdf' ? 'pdf' : 'xlsx';
      const tenantName = currentTenant?.firstName || 'locataire';
      a.download = `paiements_${tenantName}_${new Date().toISOString().split('T')[0]}.${ext}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setSnackbar({ open: true, message: 'Export téléchargé avec succès', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: error.message || 'Erreur lors de l\'exportation', severity: 'error' });
    } finally {
      setExporting(false);
    }
  };

  const handleDownloadInvoice = async (payment) => {
    try {
      const token = localStorage.getItem('token');
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
      const response = await fetch(`${API_BASE}/payments/${payment._id}/receipt`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Erreur lors du téléchargement');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `facture-${payment.receiptNumber || payment._id.slice(-8).toUpperCase()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      setSnackbar({ open: true, message: 'Facture téléchargée avec succès', severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: 'Erreur lors du téléchargement de la facture', severity: 'error' });
    }
  };

  useEffect(() => {
    if (id) {
      dispatch(fetchTenantById(id));
      // Fetch only payments for this specific tenant
      dispatch(fetchPayments({ tenantId: id, limit: 100 }));
    }
  }, [dispatch, id]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleEdit = () => {
    navigate('/tenants', { state: { editTenant: currentTenant } });
  };

  const handleAddPayment = async (paymentData) => {
    try {
      await dispatch(createPayment(paymentData)).unwrap();
      setSnackbar({ open: true, message: 'Paiement enregistré avec succès', severity: 'success' });
      setPaymentModalOpen(false);
      // Refresh payments for this tenant
      dispatch(fetchPayments({ tenantId: id, limit: 100 }));
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error?.message || 'Erreur lors de l\'enregistrement du paiement', 
        severity: 'error' 
      });
      throw error;
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'partial':
        return 'info';
      case 'late':
        return 'error';
      case 'cancelled':
        return 'default';
      default:
        return 'default';
    }
  };

  const getPaymentStatusLabel = (status) => {
    switch (status) {
      case 'paid':
        return 'Payé';
      case 'pending':
        return 'En attente';
      case 'partial':
        return 'Partiel';
      case 'late':
        return 'En retard';
      case 'cancelled':
        return 'Annulé';
      default:
        return status;
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('fr-CD', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  if (isLoading) {
    return <Loader message="Chargement des détails du locataire..." />;
  }

  if (!currentTenant) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Locataire non trouvé</Typography>
        <Button onClick={() => navigate('/tenants')} sx={{ mt: 2 }}>
          Retour
        </Button>
      </Box>
    );
  }

  // Use payments directly since we're already filtering by tenantId in the API call
  const tenantPayments = payments || [];
  const totalPaid = tenantPayments
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + (p.amountPaid || 0), 0);

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      {/* Header */}
      <Box sx={{ 
        display: 'flex', 
        alignItems: { xs: 'flex-start', sm: 'center' },
        justifyContent: 'space-between', 
        mb: { xs: 2, md: 3 },
        flexDirection: { xs: 'column', sm: 'row' },
        gap: { xs: 2, sm: 0 },
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 }, width: { xs: '100%', sm: 'auto' } }}>
          <IconButton 
            onClick={() => navigate('/tenants')}
            sx={{ 
              p: { xs: 0.5, sm: 1 },
              flexShrink: 0,
            }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 }, minWidth: 0, flex: 1 }}>
            <Avatar
              src={currentTenant.userId?.avatar}
              sx={{ 
                width: { xs: 48, sm: 56 }, 
                height: { xs: 48, sm: 56 },
                flexShrink: 0,
              }}
            >
              {currentTenant.userId?.firstName?.[0]}{currentTenant.userId?.lastName?.[0]}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography 
                variant="h4" 
                fontWeight="bold"
                sx={{ 
                  fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2.125rem' },
                  lineHeight: 1.2,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: { xs: 'nowrap', sm: 'normal' },
                }}
              >
                {currentTenant.userId?.firstName} {currentTenant.userId?.lastName}
              </Typography>
              <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
              >
                Locataire
              </Typography>
            </Box>
          </Box>
        </Box>
        <Button
          variant="outlined"
          startIcon={!isMobile && <EditIcon />}
          onClick={handleEdit}
          fullWidth={isMobile}
          sx={{ 
            py: { xs: 1, sm: 0.75 },
            minWidth: { xs: '100%', sm: 'auto' },
          }}
        >
          {isMobile ? <><EditIcon sx={{ mr: 1 }} /> Modifier</> : 'Modifier'}
        </Button>
      </Box>

      {/* Info Cards */}
      <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }} sx={{ mb: { xs: 2, md: 3 } }}>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, mb: { xs: 0.5, sm: 1 } }}>
                <HomeIcon color="primary" sx={{ fontSize: { xs: 18, sm: 20 } }} />
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Unité
                </Typography>
              </Box>
              <Typography 
                variant="h6" 
                fontWeight="bold"
                sx={{ 
                  fontSize: { xs: '0.95rem', sm: '1.1rem', md: '1.25rem' },
                  lineHeight: 1.2,
                }}
              >
                {currentTenant.unitId?.unitNumber || 'Non assigné'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, mb: { xs: 0.5, sm: 1 } }}>
                <BusinessIcon color="primary" sx={{ fontSize: { xs: 18, sm: 20 } }} />
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Bâtiment
                </Typography>
              </Box>
              <Typography 
                variant="h6" 
                fontWeight="bold"
                sx={{ 
                  fontSize: { xs: '0.95rem', sm: '1.1rem', md: '1.25rem' },
                  lineHeight: 1.2,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {currentTenant.buildingId?.name || 'N/A'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, mb: { xs: 0.5, sm: 1 } }}>
                <CalendarIcon color="primary" sx={{ fontSize: { xs: 18, sm: 20 } }} />
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Jour de paiement
                </Typography>
              </Box>
              <Typography 
                variant="h6" 
                fontWeight="bold"
                sx={{ 
                  fontSize: { xs: '0.95rem', sm: '1.1rem', md: '1.25rem' },
                  lineHeight: 1.2,
                }}
              >
                Le {currentTenant.rentDueDay}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, mb: { xs: 0.5, sm: 1 } }}>
                <AttachMoneyIcon color="success" sx={{ fontSize: { xs: 18, sm: 20 } }} />
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Total payé
                </Typography>
              </Box>
              <Typography 
                variant="h6" 
                fontWeight="bold" 
                color="success.main"
                sx={{ 
                  fontSize: { xs: '0.95rem', sm: '1.1rem', md: '1.25rem' },
                  lineHeight: 1.2,
                }}
              >
                {formatCurrency(totalPaid)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Paper sx={{ mb: { xs: 2, md: 3 }, borderRadius: { xs: 2, md: 3 } }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange}
          variant={isMobile ? 'fullWidth' : 'standard'}
          sx={{
            '& .MuiTab-root': {
              fontSize: { xs: '0.8rem', sm: '0.875rem' },
              minHeight: { xs: 48, sm: 56 },
              py: { xs: 1, sm: 1.5 },
            },
          }}
        >
          <Tab label="Informations" />
          <Tab label="Paiements" />
          <Tab label="Documents" />
        </Tabs>
        <Divider />

        {/* Tab Panels */}
        <Box sx={{ p: { xs: 2, sm: 2.5, md: 3 } }}>
          {/* Informations Tab */}
          {tabValue === 0 && (
            <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
              {/* Personal Information */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography 
                  variant="h6" 
                  fontWeight="bold" 
                  gutterBottom
                  sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
                >
                  Informations personnelles
                </Typography>
                <Divider sx={{ mb: { xs: 1.5, md: 2 } }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1.5, sm: 2 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 } }}>
                    <PersonIcon color="action" sx={{ fontSize: { xs: 20, sm: 24 }, flexShrink: 0 }} />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                      >
                        Nom complet
                      </Typography>
                      <Typography 
                        variant="body1"
                        sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
                      >
                        {currentTenant.userId?.firstName} {currentTenant.userId?.lastName}
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 } }}>
                    <EmailIcon color="action" sx={{ fontSize: { xs: 20, sm: 24 }, flexShrink: 0 }} />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                      >
                        Email
                      </Typography>
                      <Typography 
                        variant="body1"
                        sx={{ 
                          fontSize: { xs: '0.9rem', sm: '1rem' },
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {currentTenant.userId?.email}
                      </Typography>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 } }}>
                    <PhoneIcon color="action" sx={{ fontSize: { xs: 20, sm: 24 }, flexShrink: 0 }} />
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                      >
                        Téléphone
                      </Typography>
                      <Typography 
                        variant="body1"
                        sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
                      >
                        {currentTenant.userId?.phone}
                      </Typography>
                    </Box>
                  </Box>
                  {currentTenant.dateOfBirth && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 } }}>
                      <CalendarIcon color="action" sx={{ fontSize: { xs: 20, sm: 24 }, flexShrink: 0 }} />
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                        >
                          Date de naissance
                        </Typography>
                        <Typography 
                          variant="body1"
                          sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
                        >
                          {formatDate(currentTenant.dateOfBirth)}
                        </Typography>
                      </Box>
                    </Box>
                  )}
                  {currentTenant.idType && (
                    <Box>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, mb: 0.5 }}
                      >
                        Pièce d'identité
                      </Typography>
                      <Typography 
                        variant="body1"
                        sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
                      >
                        {currentTenant.idType === 'national_id' ? 'Carte d\'identité' : 
                         currentTenant.idType === 'passport' ? 'Passeport' : 'Permis de conduire'}
                        {currentTenant.idNumber && ` - ${currentTenant.idNumber}`}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Grid>

              {/* Employment & Financial */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography 
                  variant="h6" 
                  fontWeight="bold" 
                  gutterBottom
                  sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
                >
                  Emploi & Finances
                </Typography>
                <Divider sx={{ mb: { xs: 1.5, md: 2 } }} />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1.5, sm: 2 } }}>
                  {currentTenant.occupation && (
                    <Box>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, mb: 0.5 }}
                      >
                        Profession
                      </Typography>
                      <Typography 
                        variant="body1"
                        sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
                      >
                        {currentTenant.occupation}
                      </Typography>
                    </Box>
                  )}
                  {currentTenant.employer && (
                    <Box>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, mb: 0.5 }}
                      >
                        Employeur
                      </Typography>
                      <Typography 
                        variant="body1"
                        sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
                      >
                        {currentTenant.employer}
                      </Typography>
                    </Box>
                  )}
                  {currentTenant.monthlyIncome && (
                    <Box>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, mb: 0.5 }}
                      >
                        Revenu mensuel
                      </Typography>
                      <Typography 
                        variant="body1"
                        sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
                      >
                        {formatCurrency(currentTenant.monthlyIncome)}
                      </Typography>
                    </Box>
                  )}
                </Box>

                {currentTenant.emergencyContact && (
                  <>
                    <Typography 
                      variant="h6" 
                      fontWeight="bold" 
                      gutterBottom 
                      sx={{ 
                        mt: { xs: 2.5, md: 3 },
                        fontSize: { xs: '1rem', sm: '1.25rem' },
                      }}
                    >
                      Contact d'urgence
                    </Typography>
                    <Divider sx={{ mb: { xs: 1.5, md: 2 } }} />
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1.5, sm: 2 } }}>
                      <Box>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, mb: 0.5 }}
                        >
                          Nom
                        </Typography>
                        <Typography 
                          variant="body1"
                          sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
                        >
                          {currentTenant.emergencyContact.name}
                        </Typography>
                      </Box>
                      {currentTenant.emergencyContact.relationship && (
                        <Box>
                          <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, mb: 0.5 }}
                          >
                            Relation
                          </Typography>
                          <Typography 
                            variant="body1"
                            sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
                          >
                            {currentTenant.emergencyContact.relationship}
                          </Typography>
                        </Box>
                      )}
                      <Box>
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' }, mb: 0.5 }}
                        >
                          Téléphone
                        </Typography>
                        <Typography 
                          variant="body1"
                          sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}
                        >
                          {currentTenant.emergencyContact.phone}
                        </Typography>
                      </Box>
                    </Box>
                  </>
                )}
              </Grid>

              {/* Notes */}
              {currentTenant.notes && (
                <Grid size={{ xs: 12 }}>
                  <Typography 
                    variant="h6" 
                    fontWeight="bold" 
                    gutterBottom
                    sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
                  >
                    Notes
                  </Typography>
                  <Divider sx={{ mb: { xs: 1.5, md: 2 } }} />
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      whiteSpace: 'pre-wrap',
                      fontSize: { xs: '0.9rem', sm: '1rem' },
                    }}
                  >
                    {currentTenant.notes}
                  </Typography>
                </Grid>
              )}
            </Grid>
          )}

          {/* Payments Tab */}
          {tabValue === 1 && (
            <Box>
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: { xs: 'flex-start', sm: 'center' },
                flexDirection: { xs: 'column', sm: 'row' },
                gap: { xs: 2, sm: 0 },
                mb: { xs: 2, md: 3 },
              }}>
                <Typography 
                  variant="h6" 
                  fontWeight="bold"
                  sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
                >
                  Historique des paiements
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<PdfIcon />}
                    onClick={() => handleExportPayments('pdf')}
                    disabled={exporting || tenantPayments.length === 0}
                    sx={{ borderRadius: 2 }}
                  >
                    PDF
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<ExcelIcon />}
                    onClick={() => handleExportPayments('excel')}
                    disabled={exporting || tenantPayments.length === 0}
                    sx={{ borderRadius: 2 }}
                  >
                    Excel
                  </Button>
                </Box>
              </Box>

              {paymentsLoading ? (
                <Loader message="Chargement des paiements..." />
              ) : tenantPayments.length === 0 ? (
                <Alert severity="info">Aucun paiement enregistré</Alert>
              ) : isMobile ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {tenantPayments.map((payment) => (
                    <Card 
                      key={payment._id}
                      sx={{ 
                        borderRadius: 2,
                        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                      }}
                    >
                      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography 
                              variant="body1" 
                              fontWeight="bold"
                              sx={{ fontSize: '0.95rem', mb: 0.5 }}
                            >
                              {payment.month} {payment.year}
                            </Typography>
                            <Typography 
                              variant="body2" 
                              color="text.secondary"
                              sx={{ fontSize: '0.8rem' }}
                            >
                              {formatDate(payment.paidDate || payment.dueDate)}
                            </Typography>
                          </Box>
                          <Chip
                            label={getPaymentStatusLabel(payment.status)}
                            color={getPaymentStatusColor(payment.status)}
                            size="small"
                            sx={{ 
                              height: 22,
                              fontSize: '0.7rem',
                              fontWeight: 500,
                            }}
                          />
                        </Box>

                        <Box sx={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          py: 1.5,
                          borderTop: 1,
                          borderBottom: 1,
                          borderColor: 'divider',
                          mb: 1.5,
                        }}>
                          <Typography 
                            variant="h6" 
                            fontWeight="bold"
                            color="primary.main"
                            sx={{ fontSize: '1.1rem' }}
                          >
                            {formatCurrency(payment.amountPaid || payment.amountDue, payment.paymentCurrency)}
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() => handleDownloadInvoice(payment)}
                            title="Télécharger facture"
                            sx={{ 
                              bgcolor: alpha(theme.palette.primary.main, 0.1),
                              '&:hover': {
                                bgcolor: alpha(theme.palette.primary.main, 0.2),
                              },
                            }}
                          >
                            <DownloadIcon fontSize="small" />
                          </IconButton>
                        </Box>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                              Méthode:
                            </Typography>
                            <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 500 }}>
                              {payment.method === 'cash' ? 'Espèces' :
                               payment.method === 'bank' ? 'Virement' :
                               payment.method === 'mpesa' ? 'M-Pesa' :
                               payment.method === 'airtel' ? 'Airtel Money' :
                               payment.method === 'check' ? 'Chèque' : payment.method}
                            </Typography>
                          </Box>
                          {payment.referenceNumber && (
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                                Référence:
                              </Typography>
                              <Typography 
                                variant="body2" 
                                sx={{ 
                                  fontSize: '0.8rem',
                                  fontWeight: 500,
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  maxWidth: '60%',
                                }}
                              >
                                {payment.referenceNumber}
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              ) : (
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>Date</strong></TableCell>
                        <TableCell><strong>Période</strong></TableCell>
                        <TableCell><strong>Montant</strong></TableCell>
                        <TableCell><strong>Méthode</strong></TableCell>
                        <TableCell><strong>Statut</strong></TableCell>
                        <TableCell><strong>Référence</strong></TableCell>
                        <TableCell align="right"><strong>Actions</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {tenantPayments.map((payment) => (
                        <TableRow key={payment._id} hover>
                          <TableCell>{formatDate(payment.paidDate || payment.dueDate)}</TableCell>
                          <TableCell>
                            {payment.month} {payment.year}
                          </TableCell>
                          <TableCell>
                            <Typography fontWeight="medium">
                              {formatCurrency(payment.amountPaid || payment.amountDue, payment.paymentCurrency)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {payment.method === 'cash' ? 'Espèces' :
                             payment.method === 'bank' ? 'Virement' :
                             payment.method === 'mpesa' ? 'M-Pesa' :
                             payment.method === 'airtel' ? 'Airtel Money' :
                             payment.method === 'check' ? 'Chèque' : payment.method}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={getPaymentStatusLabel(payment.status)}
                              color={getPaymentStatusColor(payment.status)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" color="text.secondary">
                              {payment.referenceNumber || 'N/A'}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">
                            <IconButton
                              size="small"
                              onClick={() => handleDownloadInvoice(payment)}
                              title="Télécharger facture"
                            >
                              <DownloadIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}

          {/* Documents Tab */}
          {tabValue === 2 && (
            <Box>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Documents
              </Typography>
              <Alert severity="info">
                Les documents du locataire seront affichés ici
              </Alert>
            </Box>
          )}
        </Box>
      </Paper>

      {/* Payment Modal */}
      <PaymentModal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        onSubmit={handleAddPayment}
        tenant={currentTenant}
      />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default TenantDetails;
