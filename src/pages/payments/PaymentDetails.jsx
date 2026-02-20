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
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  useTheme,
  useMediaQuery,
  alpha,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Receipt as ReceiptIcon,
  Person as PersonIcon,
  Home as HomeIcon,
  AttachMoney as AttachMoneyIcon,
  CalendarToday as CalendarIcon,
  Payment as PaymentIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
} from '@mui/icons-material';
import { fetchPaymentById, updatePayment, deletePayment } from '../../redux/slices/paymentSlice';
import Loader from '../../components/common/Loader';
import PaymentModal from '../../components/modals/PaymentModal';
import LoadingButton from '../../components/common/LoadingButton';

const PaymentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentPayment, isLoading } = useSelector((state) => state.payments);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  // Mobile detection
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  useEffect(() => {
    if (id) {
      dispatch(fetchPaymentById(id));
    }
  }, [dispatch, id]);

  const handleEdit = () => {
    setEditModalOpen(true);
  };

  const handleDelete = () => {
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await dispatch(deletePayment(id)).unwrap();
      setSnackbar({ open: true, message: 'Paiement supprimé avec succès', severity: 'success' });
      setDeleteModalOpen(false);
      setTimeout(() => navigate('/payments'), 1500);
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error?.message || 'Erreur lors de la suppression', 
        severity: 'error' 
      });
      setDeleteModalOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  const handleEditSubmit = async (paymentData) => {
    try {
      await dispatch(updatePayment({ id, data: paymentData })).unwrap();
      setSnackbar({ open: true, message: 'Paiement modifié avec succès', severity: 'success' });
      setEditModalOpen(false);
      dispatch(fetchPaymentById(id));
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error?.message || 'Erreur lors de la modification', 
        severity: 'error' 
      });
      throw error;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'late':
        return 'error';
      case 'partial':
        return 'info';
      case 'cancelled':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'paid':
        return 'Payé';
      case 'pending':
        return 'En attente';
      case 'late':
        return 'En retard';
      case 'partial':
        return 'Partiel';
      case 'cancelled':
        return 'Annulé';
      default:
        return status;
    }
  };

  const getMethodLabel = (method) => {
    const methods = {
      cash: 'Espèces',
      mpesa: 'M-Pesa',
      airtel: 'Airtel Money',
      orange: 'Orange Money',
      bank: 'Virement bancaire',
      check: 'Chèque',
      other: 'Autre',
    };
    return methods[method] || method;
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

  const handleDownloadReceipt = async () => {
    try {
      const token = localStorage.getItem('token');
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
      const response = await fetch(`${API_BASE}/payments/${id}/receipt`, {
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
      a.download = `facture-${currentPayment.receiptNumber || id.slice(-8).toUpperCase()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      setSnackbar({ open: true, message: 'Facture téléchargée avec succès', severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: 'Erreur lors du téléchargement de la facture', severity: 'error' });
    }
  };

  const handlePrintReceipt = async () => {
    try {
      setSnackbar({ open: true, message: 'Préparation de l\'impression...', severity: 'info' });
      
      const token = localStorage.getItem('token');
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
      const response = await fetch(`${API_BASE}/payments/${id}/receipt`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Erreur lors de la génération');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      // Open PDF in new window and trigger print
      const printWindow = window.open(url, '_blank');
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
        };
      } else {
        // Fallback: download if popup blocked
        const a = document.createElement('a');
        a.href = url;
        a.download = `facture-${currentPayment.receiptNumber || id.slice(-8).toUpperCase()}.pdf`;
        a.click();
        setSnackbar({ open: true, message: 'Popup bloqué - facture téléchargée', severity: 'warning' });
      }
    } catch {
      setSnackbar({ open: true, message: 'Erreur lors de l\'impression', severity: 'error' });
    }
  };

  if (isLoading) {
    return <Loader message="Chargement des détails du paiement..." />;
  }

  if (!currentPayment) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Paiement non trouvé</Typography>
        <Button onClick={() => navigate('/payments')} sx={{ mt: 2 }}>
          Retour
        </Button>
      </Box>
    );
  }

  const balance = currentPayment.amountDue - currentPayment.amountPaid;
  const totalWithFees = currentPayment.amountDue + (currentPayment.lateFee || 0);

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      {/* Header */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'stretch', sm: 'center' }, 
        justifyContent: 'space-between', 
        mb: 3,
        gap: { xs: 2, sm: 0 }
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton onClick={() => navigate('/payments')} sx={{ p: { xs: 0.5, sm: 1 } }}>
            <ArrowBackIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
          </IconButton>
          <Box>
            <Typography 
              variant="h4" 
              fontWeight="bold"
              sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}
            >
              Détails du paiement
            </Typography>
            <Typography 
              variant="body2" 
              color="text.secondary"
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              {currentPayment.month} {currentPayment.year}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 1, sm: 2 },
          width: { xs: '100%', sm: 'auto' }
        }}>
          <Button
            variant="outlined"
            startIcon={!isMobile && <PrintIcon />}
            onClick={handlePrintReceipt}
            fullWidth={isMobile}
            size={isMobile ? 'small' : 'medium'}
          >
            Imprimer
          </Button>
          {currentPayment.status !== 'cancelled' && (
            <>
              <Button
                variant="outlined"
                startIcon={!isMobile && <EditIcon />}
                onClick={handleEdit}
                fullWidth={isMobile}
                size={isMobile ? 'small' : 'medium'}
              >
                Modifier
              </Button>
              <Button
                variant="outlined"
                color="error"
                startIcon={!isMobile && <DeleteIcon />}
                onClick={handleDelete}
                fullWidth={isMobile}
                size={isMobile ? 'small' : 'medium'}
              >
                Supprimer
              </Button>
            </>
          )}
        </Box>
      </Box>

      {/* Status Alerts */}
      {currentPayment.status === 'late' && (
        <Alert severity="error" sx={{ mb: 3 }} icon={<WarningIcon />}>
          Ce paiement est en retard. Date d'échéance: {formatDate(currentPayment.dueDate)}
        </Alert>
      )}

      {currentPayment.status === 'partial' && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          Paiement partiel. Solde restant: {formatCurrency(balance, currentPayment.paymentCurrency)}
        </Alert>
      )}

      {currentPayment.status === 'cancelled' && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Ce paiement a été annulé
        </Alert>
      )}

      {/* Info Cards */}
      <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <AttachMoneyIcon color="primary" sx={{ fontSize: { xs: 18, sm: 24 } }} />
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Montant dû
                </Typography>
              </Box>
              <Typography 
                variant="h6" 
                fontWeight="bold"
                sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
              >
                {formatCurrency(currentPayment.amountDue, currentPayment.paymentCurrency)}
              </Typography>
              {currentPayment.lateFee > 0 && (
                <Typography 
                  variant="caption" 
                  color="error"
                  sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}
                >
                  + {formatCurrency(currentPayment.lateFee, currentPayment.paymentCurrency)} (retard)
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <CheckCircleIcon color="success" sx={{ fontSize: { xs: 18, sm: 24 } }} />
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Payé
                </Typography>
              </Box>
              <Typography 
                variant="h6" 
                fontWeight="bold" 
                color="success.main"
                sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
              >
                {formatCurrency(currentPayment.amountPaid, currentPayment.paymentCurrency)}
              </Typography>
              {currentPayment.paidDate && (
                <Typography 
                  variant="caption" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}
                >
                  Le {formatDate(currentPayment.paidDate)}
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <WarningIcon 
                  color={balance > 0 ? 'warning' : 'success'} 
                  sx={{ fontSize: { xs: 18, sm: 24 } }} 
                />
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Solde
                </Typography>
              </Box>
              <Typography 
                variant="h6" 
                fontWeight="bold"
                color={balance > 0 ? 'warning.main' : 'success.main'}
                sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
              >
                {formatCurrency(balance, currentPayment.paymentCurrency)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <InfoIcon color="primary" sx={{ fontSize: { xs: 18, sm: 24 } }} />
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Statut
                </Typography>
              </Box>
              <Chip
                label={getStatusLabel(currentPayment.status)}
                color={getStatusColor(currentPayment.status)}
                sx={{ 
                  fontWeight: 'bold',
                  height: { xs: 20, sm: 24 },
                  fontSize: { xs: '0.65rem', sm: '0.8125rem' }
                }}
              />
              <Typography 
                variant="caption" 
                display="block" 
                sx={{ 
                  mt: 1,
                  fontSize: { xs: '0.65rem', sm: '0.75rem' }
                }} 
                color="text.secondary"
              >
                {getMethodLabel(currentPayment.method)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Payment Details */}
      <Grid container spacing={{ xs: 2, sm: 3 }}>
        {/* Tenant & Property Information */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography 
              variant="h6" 
              fontWeight="bold" 
              gutterBottom
              sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
            >
              Informations du locataire
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <List sx={{ p: 0 }}>
              <ListItem sx={{ px: 0, py: { xs: 0.5, sm: 1 } }}>
                <ListItemIcon sx={{ minWidth: { xs: 36, sm: 56 } }}>
                  <PersonIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                </ListItemIcon>
                <ListItemText
                  primary="Locataire"
                  secondary={`${currentPayment.tenantId?.userId?.firstName} ${currentPayment.tenantId?.userId?.lastName}`}
                  primaryTypographyProps={{ 
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    fontWeight: 600
                  }}
                  secondaryTypographyProps={{ 
                    fontSize: { xs: '0.75rem', sm: '0.875rem' }
                  }}
                />
              </ListItem>
              {currentPayment.tenantId?.userId?.phone && (
                <ListItem sx={{ px: 0, py: { xs: 0.5, sm: 1 } }}>
                  <ListItemIcon sx={{ minWidth: { xs: 36, sm: 56 } }}>
                    <PaymentIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="Téléphone"
                    secondary={currentPayment.tenantId.userId.phone}
                    primaryTypographyProps={{ 
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      fontWeight: 600
                    }}
                    secondaryTypographyProps={{ 
                      fontSize: { xs: '0.75rem', sm: '0.875rem' }
                    }}
                  />
                </ListItem>
              )}
              {currentPayment.tenantId?.userId?.email && (
                <ListItem sx={{ px: 0, py: { xs: 0.5, sm: 1 } }}>
                  <ListItemIcon sx={{ minWidth: { xs: 36, sm: 56 } }}>
                    <PaymentIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="Email"
                    secondary={currentPayment.tenantId.userId.email}
                    primaryTypographyProps={{ 
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      fontWeight: 600
                    }}
                    secondaryTypographyProps={{ 
                      fontSize: { xs: '0.75rem', sm: '0.875rem' }
                    }}
                  />
                </ListItem>
              )}
              <ListItem sx={{ px: 0, py: { xs: 0.5, sm: 1 } }}>
                <ListItemIcon sx={{ minWidth: { xs: 36, sm: 56 } }}>
                  <HomeIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                </ListItemIcon>
                <ListItemText
                  primary="Unité"
                  secondary={currentPayment.unitId?.unitNumber || 'N/A'}
                  primaryTypographyProps={{ 
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    fontWeight: 600
                  }}
                  secondaryTypographyProps={{ 
                    fontSize: { xs: '0.75rem', sm: '0.875rem' }
                  }}
                />
              </ListItem>
              <ListItem sx={{ px: 0, py: { xs: 0.5, sm: 1 } }}>
                <ListItemIcon sx={{ minWidth: { xs: 36, sm: 56 } }}>
                  <HomeIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                </ListItemIcon>
                <ListItemText
                  primary="Bâtiment"
                  secondary={currentPayment.buildingId?.name || 'N/A'}
                  primaryTypographyProps={{ 
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    fontWeight: 600
                  }}
                  secondaryTypographyProps={{ 
                    fontSize: { xs: '0.75rem', sm: '0.875rem' }
                  }}
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>

        {/* Payment Information */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography 
              variant="h6" 
              fontWeight="bold" 
              gutterBottom
              sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
            >
              Détails du paiement
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <List sx={{ p: 0 }}>
              <ListItem sx={{ px: 0, py: { xs: 0.5, sm: 1 } }}>
                <ListItemIcon sx={{ minWidth: { xs: 36, sm: 56 } }}>
                  <CalendarIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                </ListItemIcon>
                <ListItemText
                  primary="Période"
                  secondary={`${currentPayment.month} ${currentPayment.year}`}
                  primaryTypographyProps={{ 
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    fontWeight: 600
                  }}
                  secondaryTypographyProps={{ 
                    fontSize: { xs: '0.75rem', sm: '0.875rem' }
                  }}
                />
              </ListItem>
              <ListItem sx={{ px: 0, py: { xs: 0.5, sm: 1 } }}>
                <ListItemIcon sx={{ minWidth: { xs: 36, sm: 56 } }}>
                  <CalendarIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                </ListItemIcon>
                <ListItemText
                  primary="Date d'échéance"
                  secondary={formatDate(currentPayment.dueDate)}
                  primaryTypographyProps={{ 
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    fontWeight: 600
                  }}
                  secondaryTypographyProps={{ 
                    fontSize: { xs: '0.75rem', sm: '0.875rem' }
                  }}
                />
              </ListItem>
              {currentPayment.paidDate && (
                <ListItem sx={{ px: 0, py: { xs: 0.5, sm: 1 } }}>
                  <ListItemIcon sx={{ minWidth: { xs: 36, sm: 56 } }}>
                    <CheckCircleIcon color="success" sx={{ fontSize: { xs: 18, sm: 24 } }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="Date de paiement"
                    secondary={formatDate(currentPayment.paidDate)}
                    primaryTypographyProps={{ 
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      fontWeight: 600
                    }}
                    secondaryTypographyProps={{ 
                      fontSize: { xs: '0.75rem', sm: '0.875rem' }
                    }}
                  />
                </ListItem>
              )}
              <ListItem sx={{ px: 0, py: { xs: 0.5, sm: 1 } }}>
                <ListItemIcon sx={{ minWidth: { xs: 36, sm: 56 } }}>
                  <PaymentIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                </ListItemIcon>
                <ListItemText
                  primary="Méthode de paiement"
                  secondary={getMethodLabel(currentPayment.method)}
                  primaryTypographyProps={{ 
                    fontSize: { xs: '0.8rem', sm: '0.875rem' },
                    fontWeight: 600
                  }}
                  secondaryTypographyProps={{ 
                    fontSize: { xs: '0.75rem', sm: '0.875rem' }
                  }}
                />
              </ListItem>
              {currentPayment.referenceNumber && (
                <ListItem sx={{ px: 0, py: { xs: 0.5, sm: 1 } }}>
                  <ListItemIcon sx={{ minWidth: { xs: 36, sm: 56 } }}>
                    <ReceiptIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="Référence"
                    secondary={currentPayment.referenceNumber}
                    primaryTypographyProps={{ 
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      fontWeight: 600
                    }}
                    secondaryTypographyProps={{ 
                      fontSize: { xs: '0.75rem', sm: '0.875rem' }
                    }}
                  />
                </ListItem>
              )}
              {currentPayment.receiptNumber && (
                <ListItem sx={{ px: 0, py: { xs: 0.5, sm: 1 } }}>
                  <ListItemIcon sx={{ minWidth: { xs: 36, sm: 56 } }}>
                    <ReceiptIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="Numéro de reçu"
                    secondary={currentPayment.receiptNumber}
                    primaryTypographyProps={{ 
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      fontWeight: 600
                    }}
                    secondaryTypographyProps={{ 
                      fontSize: { xs: '0.75rem', sm: '0.875rem' }
                    }}
                  />
                </ListItem>
              )}
              {currentPayment.recordedBy && (
                <ListItem sx={{ px: 0, py: { xs: 0.5, sm: 1 } }}>
                  <ListItemIcon sx={{ minWidth: { xs: 36, sm: 56 } }}>
                    <PersonIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="Enregistré par"
                    secondary={`${currentPayment.recordedBy.firstName} ${currentPayment.recordedBy.lastName}`}
                    primaryTypographyProps={{ 
                      fontSize: { xs: '0.8rem', sm: '0.875rem' },
                      fontWeight: 600
                    }}
                    secondaryTypographyProps={{ 
                      fontSize: { xs: '0.75rem', sm: '0.875rem' }
                    }}
                  />
                </ListItem>
              )}
            </List>
          </Paper>
        </Grid>

        {/* Payment Breakdown */}
        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: { xs: 2, sm: 3 } }}>
            <Typography 
              variant="h6" 
              fontWeight="bold" 
              gutterBottom
              sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
            >
              Détail des montants
            </Typography>
            <Divider sx={{ mb: 2 }} />
            
            {isMobile ? (
              // Card-based view for mobile
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <Card 
                  sx={{ 
                    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                    bgcolor: alpha(theme.palette.background.default, 0.5)
                  }}
                >
                  <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                        Montant dû
                      </Typography>
                      <Typography variant="body1" fontWeight="medium" sx={{ fontSize: '0.9rem' }}>
                        {formatCurrency(currentPayment.amountDue, currentPayment.paymentCurrency)}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>

                {currentPayment.lateFee > 0 && (
                  <Card 
                    sx={{ 
                      border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                      bgcolor: alpha(theme.palette.error.main, 0.05)
                    }}
                  >
                    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                          Frais de retard
                        </Typography>
                        <Typography variant="body1" fontWeight="medium" color="error" sx={{ fontSize: '0.9rem' }}>
                          {formatCurrency(currentPayment.lateFee, currentPayment.paymentCurrency)}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                )}

                <Card 
                  sx={{ 
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                    bgcolor: alpha(theme.palette.primary.main, 0.05)
                  }}
                >
                  <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" fontWeight="bold" sx={{ fontSize: '0.85rem' }}>
                        Total dû
                      </Typography>
                      <Typography variant="body1" fontWeight="bold" sx={{ fontSize: '0.9rem' }}>
                        {formatCurrency(totalWithFees, currentPayment.paymentCurrency)}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>

                <Card 
                  sx={{ 
                    border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
                    bgcolor: alpha(theme.palette.success.main, 0.05)
                  }}
                >
                  <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                        Montant payé
                      </Typography>
                      <Typography variant="body1" fontWeight="medium" color="success.main" sx={{ fontSize: '0.9rem' }}>
                        {formatCurrency(currentPayment.amountPaid, currentPayment.paymentCurrency)}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>

                <Card 
                  sx={{ 
                    border: `2px solid ${balance > 0 ? alpha(theme.palette.warning.main, 0.4) : alpha(theme.palette.success.main, 0.4)}`,
                    bgcolor: balance > 0 ? alpha(theme.palette.warning.main, 0.08) : alpha(theme.palette.success.main, 0.08)
                  }}
                >
                  <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" fontWeight="bold" sx={{ fontSize: '0.85rem' }}>
                        Solde
                      </Typography>
                      <Typography 
                        variant="body1" 
                        fontWeight="bold" 
                        sx={{ 
                          fontSize: '0.95rem',
                          color: balance > 0 ? 'warning.main' : 'success.main'
                        }}
                      >
                        {formatCurrency(balance, currentPayment.paymentCurrency)}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            ) : (
              // Table view for desktop
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Description</strong></TableCell>
                      <TableCell align="right"><strong>Montant</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>Montant dû</TableCell>
                      <TableCell align="right">
                        {formatCurrency(currentPayment.amountDue, currentPayment.paymentCurrency)}
                      </TableCell>
                    </TableRow>
                    {currentPayment.lateFee > 0 && (
                      <TableRow>
                        <TableCell>Frais de retard</TableCell>
                        <TableCell align="right" sx={{ color: 'error.main' }}>
                          {formatCurrency(currentPayment.lateFee, currentPayment.paymentCurrency)}
                        </TableCell>
                      </TableRow>
                    )}
                    <TableRow>
                      <TableCell><strong>Total dû</strong></TableCell>
                      <TableCell align="right">
                        <strong>
                          {formatCurrency(totalWithFees, currentPayment.paymentCurrency)}
                        </strong>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Montant payé</TableCell>
                      <TableCell align="right" sx={{ color: 'success.main' }}>
                        {formatCurrency(currentPayment.amountPaid, currentPayment.paymentCurrency)}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell><strong>Solde</strong></TableCell>
                      <TableCell align="right">
                        <strong style={{ color: balance > 0 ? '#ed6c02' : '#2e7d32' }}>
                          {formatCurrency(balance, currentPayment.paymentCurrency)}
                        </strong>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>

        {/* Notes */}
        {currentPayment.notes && (
          <Grid size={{ xs: 12 }}>
            <Paper sx={{ p: { xs: 2, sm: 3 } }}>
              <Typography 
                variant="h6" 
                fontWeight="bold" 
                gutterBottom
                sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
              >
                Notes
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography 
                variant="body1" 
                sx={{ 
                  whiteSpace: 'pre-wrap',
                  fontSize: { xs: '0.875rem', sm: '1rem' }
                }}
              >
                {currentPayment.notes}
              </Typography>
            </Paper>
          </Grid>
        )}

        {/* Receipt Download */}
        {currentPayment.receiptFile && (
          <Grid size={{ xs: 12 }}>
            <Paper sx={{ p: { xs: 2, sm: 3 } }}>
              <Typography 
                variant="h6" 
                fontWeight="bold" 
                gutterBottom
                sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
              >
                Reçu
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Button
                variant="contained"
                startIcon={!isMobile && <DownloadIcon />}
                onClick={handleDownloadReceipt}
                fullWidth={isMobile}
                size={isMobile ? 'small' : 'medium'}
              >
                Télécharger le reçu
              </Button>
            </Paper>
          </Grid>
        )}
      </Grid>

      {/* Edit Modal */}
      <PaymentModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        payment={currentPayment}
        tenant={currentPayment.tenantId}
        onSubmit={handleEditSubmit}
      />

      {/* Delete Confirmation */}
      <Dialog open={deleteModalOpen} onClose={deleting ? undefined : () => setDeleteModalOpen(false)}>
        <DialogTitle>Supprimer le paiement</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Êtes-vous sûr de vouloir supprimer ce paiement? Cette action est irréversible.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteModalOpen(false)} disabled={deleting}>Annuler</Button>
          <LoadingButton onClick={confirmDelete} color="error" variant="contained" loading={deleting}>
            Supprimer
          </LoadingButton>
        </DialogActions>
      </Dialog>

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

export default PaymentDetails;
