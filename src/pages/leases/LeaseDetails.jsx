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
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  TextField,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  useTheme,
  useMediaQuery,
  alpha,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Person as PersonIcon,
  Home as HomeIcon,
  Business as BusinessIcon,
  AttachMoney as AttachMoneyIcon,
  CalendarToday as CalendarIcon,
  Description as DescriptionIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Autorenew as RenewIcon,
  Warning as WarningIcon,
  History as HistoryIcon,
  Assignment as AssignmentIcon,
  AccountBalance as DepositIcon,
  RemoveCircle as DeductIcon,
  Undo as RefundIcon,
  HourglassBottom as PendingIcon,
  ThumbUp as ApproveIcon,
  ThumbDown as RejectIcon,
} from '@mui/icons-material';
import { fetchLeaseById, terminateLease, renewLease, updateLease, fetchDepositSummary, requestDepositDeduction, processDepositDeduction, processDepositRefund } from '../../redux/slices/leaseSlice';
import { fetchPayments } from '../../redux/slices/paymentSlice';
import Loader from '../../components/common/Loader';
import LeaseModal from '../../components/modals/LeaseModal';
import RenewLeaseModal from '../../components/modals/RenewLeaseModal';

const LeaseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { currentLease, isLoading, depositSummary, depositLoading } = useSelector((state) => state.leases);
  const { payments } = useSelector((state) => state.payments);
  const { user } = useSelector((state) => state.auth);
  const [tabValue, setTabValue] = useState(0);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [renewModalOpen, setRenewModalOpen] = useState(false);
  const [terminateModalOpen, setTerminateModalOpen] = useState(false);
  const [terminationReason, setTerminationReason] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Deposit management state
  const [deductionModalOpen, setDeductionModalOpen] = useState(false);
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [deductionForm, setDeductionForm] = useState({ amount: '', reason: 'unpaid_rent', description: '', month: '', year: new Date().getFullYear() });
  const [refundForm, setRefundForm] = useState({ amount: '', method: 'cash', notes: '' });

  useEffect(() => {
    if (id) {
      dispatch(fetchLeaseById(id));
      dispatch(fetchPayments({ leaseId: id }));
    }
  }, [dispatch, id]);

  // Fetch deposit summary when tab changes or lease loads
  useEffect(() => {
    if (tabValue === 4 && id) {
      dispatch(fetchDepositSummary(id));
    }
  }, [dispatch, tabValue, id]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleEdit = () => {
    setEditModalOpen(true);
  };

  const handleRenew = () => {
    setRenewModalOpen(true);
  };

  const handleTerminate = async () => {
    try {
      await dispatch(terminateLease({ id, reason: terminationReason })).unwrap();
      setSnackbar({ open: true, message: 'Contrat résilié avec succès', severity: 'success' });
      setTerminateModalOpen(false);
      setTerminationReason('');
      dispatch(fetchLeaseById(id));
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error?.message || 'Erreur lors de la résiliation', 
        severity: 'error' 
      });
    }
  };

  const handleRenewSubmit = async (renewData) => {
    try {
      await dispatch(renewLease({ id, data: renewData })).unwrap();
      setSnackbar({ open: true, message: 'Contrat renouvelé avec succès', severity: 'success' });
      setRenewModalOpen(false);
      dispatch(fetchLeaseById(id));
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error?.message || 'Erreur lors du renouvellement', 
        severity: 'error' 
      });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'pending':
        return 'warning';
      case 'ended':
        return 'default';
      case 'terminated':
        return 'error';
      case 'renewed':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active':
        return 'Actif';
      case 'pending':
        return 'En attente';
      case 'ended':
        return 'Terminé';
      case 'terminated':
        return 'Résilié';
      case 'renewed':
        return 'Renouvelé';
      default:
        return status;
    }
  };

  const getDepositStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'partially_paid':
        return 'info';
      case 'refunded':
      case 'partially_refunded':
        return 'default';
      case 'exhausted':
        return 'error';
      default:
        return 'default';
    }
  };

  const getDepositStatusLabel = (status) => {
    switch (status) {
      case 'paid':
        return 'Payé';
      case 'pending':
        return 'En attente';
      case 'partially_paid':
        return 'Partiellement payé';
      case 'refunded':
        return 'Remboursé';
      case 'partially_refunded':
        return 'Remboursé partiellement';
      case 'exhausted':
        return 'Épuisé';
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

  const calculateDaysRemaining = (endDate) => {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const isExpiringSoon = (endDate) => {
    const daysRemaining = calculateDaysRemaining(endDate);
    return daysRemaining <= 30 && daysRemaining > 0;
  };

  if (isLoading) {
    return <Loader message="Chargement des détails du contrat..." />;
  }

  if (!currentLease) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Contrat non trouvé</Typography>
        <Button onClick={() => navigate('/leases')} sx={{ mt: 2 }}>
          Retour
        </Button>
      </Box>
    );
  }

  const leasePayments = payments.filter(p => p.leaseId === id) || [];
  const totalPaid = leasePayments
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + (p.amountPaid || 0), 0);
  const totalDue = currentLease.durationMonths * (currentLease.monthlyRentUSD || currentLease.monthlyRentCDF || 0);
  const daysRemaining = calculateDaysRemaining(currentLease.endDate);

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
            onClick={() => navigate('/leases')}
            sx={{ p: { xs: 0.5, sm: 1 } }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography 
              variant="h4" 
              fontWeight="bold"
              sx={{ 
                fontSize: { xs: '1.25rem', sm: '1.75rem', md: '2.125rem' },
                lineHeight: 1.2,
              }}
            >
              Contrat de location
            </Typography>
            <Typography 
              variant="body2" 
              color="text.secondary"
              sx={{ 
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {currentLease.unitId?.unitNumber} - {currentLease.buildingId?.name}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ 
          display: 'flex', 
          gap: { xs: 1, sm: 2 },
          width: { xs: '100%', sm: 'auto' },
          flexWrap: { xs: 'wrap', sm: 'nowrap' },
        }}>
          {currentLease.status === 'active' && (
            <>
              <Button
                variant="outlined"
                startIcon={!isMobile && <RenewIcon />}
                onClick={handleRenew}
                color="primary"
                size={isMobile ? 'small' : 'medium'}
                sx={{ flex: { xs: '1 1 calc(50% - 4px)', sm: '0 1 auto' } }}
              >
                {isMobile ? <><RenewIcon sx={{ fontSize: 16, mr: 0.5 }} />Renouveler</> : 'Renouveler'}
              </Button>
              <Button
                variant="outlined"
                startIcon={!isMobile && <CancelIcon />}
                onClick={() => setTerminateModalOpen(true)}
                color="error"
                size={isMobile ? 'small' : 'medium'}
                sx={{ flex: { xs: '1 1 calc(50% - 4px)', sm: '0 1 auto' } }}
              >
                {isMobile ? <><CancelIcon sx={{ fontSize: 16, mr: 0.5 }} />Résilier</> : 'Résilier'}
              </Button>
            </>
          )}
          <Button
            variant="outlined"
            startIcon={!isMobile && <EditIcon />}
            onClick={handleEdit}
            size={isMobile ? 'small' : 'medium'}
            sx={{ flex: { xs: '1 1 auto', sm: '0 1 auto' } }}
          >
            {isMobile ? <><EditIcon sx={{ fontSize: 16, mr: 0.5 }} />Modifier</> : 'Modifier'}
          </Button>
        </Box>
      </Box>

      {/* Status Alerts */}
      {currentLease.status === 'active' && isExpiringSoon(currentLease.endDate) && (
        <Alert severity="warning" sx={{ mb: 3 }} icon={<WarningIcon />}>
          Ce contrat expire dans {daysRemaining} jours ({formatDate(currentLease.endDate)})
        </Alert>
      )}

      {currentLease.status === 'terminated' && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Ce contrat a été résilié le {formatDate(currentLease.terminatedAt || currentLease.endDate)}
          {currentLease.terminationReason && ` - Raison: ${currentLease.terminationReason}`}
        </Alert>
      )}

      {/* Info Cards */}
      <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }} sx={{ mb: { xs: 2, md: 3 } }}>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, mb: { xs: 0.5, sm: 1 } }}>
                <PersonIcon color="primary" sx={{ fontSize: { xs: 18, sm: 20 } }} />
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Locataire
                </Typography>
              </Box>
              <Typography 
                variant="h6" 
                fontWeight="bold"
                sx={{ 
                  fontSize: { xs: '0.85rem', sm: '1rem', md: '1.25rem' },
                  lineHeight: 1.2,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  mb: 0.5,
                }}
              >
                {currentLease.tenantId?.userId?.firstName} {currentLease.tenantId?.userId?.lastName}
              </Typography>
              <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{ 
                  fontSize: { xs: '0.7rem', sm: '0.75rem' },
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {currentLease.tenantId?.userId?.phone}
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
                  Durée
                </Typography>
              </Box>
              <Typography 
                variant="h6" 
                fontWeight="bold"
                sx={{ 
                  fontSize: { xs: '0.85rem', sm: '1rem', md: '1.25rem' },
                  lineHeight: 1.2,
                  mb: 0.5,
                }}
              >
                {currentLease.durationMonths} mois
              </Typography>
              <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}
              >
                {formatDate(currentLease.startDate)} - {formatDate(currentLease.endDate)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, mb: { xs: 0.5, sm: 1 } }}>
                <AttachMoneyIcon color="primary" sx={{ fontSize: { xs: 18, sm: 20 } }} />
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Loyer mensuel
                </Typography>
              </Box>
              <Typography 
                variant="h6" 
                fontWeight="bold"
                sx={{ 
                  fontSize: { xs: '0.85rem', sm: '1rem', md: '1.25rem' },
                  lineHeight: 1.2,
                  mb: 0.5,
                }}
              >
                {formatCurrency(
                  currentLease.monthlyRentUSD || currentLease.monthlyRentCDF || 0,
                  currentLease.currency
                )}
              </Typography>
              <Typography 
                variant="body2" 
                color="text.secondary"
                sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}
              >
                Total: {formatCurrency(totalDue, currentLease.currency)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, mb: { xs: 0.5, sm: 1 } }}>
                <CheckCircleIcon color="success" sx={{ fontSize: { xs: 18, sm: 20 } }} />
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Statut
                </Typography>
              </Box>
              <Chip
                label={getStatusLabel(currentLease.status)}
                color={getStatusColor(currentLease.status)}
                sx={{ 
                  fontWeight: 'bold',
                  height: { xs: 22, sm: 24 },
                  fontSize: { xs: '0.7rem', sm: '0.75rem' },
                  mb: 0.5,
                }}
              />
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                  Dépôt:
                </Typography>
                <Chip
                  label={getDepositStatusLabel(currentLease.depositStatus)}
                  color={getDepositStatusColor(currentLease.depositStatus)}
                  size="small"
                  sx={{ 
                    height: { xs: 18, sm: 20 },
                    fontSize: { xs: '0.65rem', sm: '0.7rem' },
                  }}
                />
              </Box>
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
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              minHeight: { xs: 56, sm: 64 },
              py: { xs: 1, sm: 1.5 },
            },
            '& .MuiTab-iconWrapper': {
              fontSize: { xs: 18, sm: 20 },
            },
          }}
        >
          <Tab label={isMobile ? "Info" : "Informations"} icon={<AssignmentIcon />} iconPosition="start" />
          <Tab label="Paiements" icon={<AttachMoneyIcon />} iconPosition="start" />
          <Tab label={isMobile ? "Hist." : "Historique"} icon={<HistoryIcon />} iconPosition="start" />
          <Tab label={isMobile ? "Docs" : "Documents"} icon={<DescriptionIcon />} iconPosition="start" />
          <Tab label={isMobile ? "Dépôt" : "Dépôt de garantie"} icon={<DepositIcon />} iconPosition="start" />
        </Tabs>
        <Divider />

        {/* Tab Panels */}
        <Box sx={{ p: { xs: 2, sm: 2.5, md: 3 } }}>
          {/* Informations Tab */}
          {tabValue === 0 && (
            <Grid container spacing={3}>
              {/* Tenant & Property Info */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Locataire & Propriété
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <List>
                  <ListItem>
                    <ListItemIcon>
                      <PersonIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary="Locataire"
                      secondary={`${currentLease.tenantId?.userId?.firstName} ${currentLease.tenantId?.userId?.lastName}`}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <HomeIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary="Unité"
                      secondary={currentLease.unitId?.unitNumber}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemIcon>
                      <BusinessIcon />
                    </ListItemIcon>
                    <ListItemText
                      primary="Bâtiment"
                      secondary={currentLease.buildingId?.name}
                    />
                  </ListItem>
                </List>
              </Grid>

              {/* Financial Info */}
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Informations financières
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <List>
                  <ListItem>
                    <ListItemText
                      primary="Loyer mensuel"
                      secondary={formatCurrency(
                        currentLease.monthlyRentUSD || currentLease.monthlyRentCDF || 0,
                        currentLease.currency
                      )}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Dépôt de garantie"
                      secondary={formatCurrency(currentLease.depositAmount || 0, currentLease.currency)}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Statut du dépôt"
                      secondary={
                        <Box component="span" sx={{ display: 'inline-block', mt: 0.5 }}>
                          <Chip
                            label={getDepositStatusLabel(currentLease.depositStatus)}
                            color={getDepositStatusColor(currentLease.depositStatus)}
                            size="small"
                          />
                        </Box>
                      }
                    />
                  </ListItem>
                  {currentLease.depositPaidDate && (
                    <ListItem>
                      <ListItemText
                        primary="Date de paiement du dépôt"
                        secondary={formatDate(currentLease.depositPaidDate)}
                      />
                    </ListItem>
                  )}
                  <ListItem>
                    <ListItemText
                      primary="Total payé"
                      secondary={`${formatCurrency(totalPaid, currentLease.currency)} / ${formatCurrency(totalDue, currentLease.currency)}`}
                    />
                  </ListItem>
                </List>
              </Grid>

              {/* Contract Terms */}
              {currentLease.terms && (
                <Grid size={{ xs: 12 }}>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    Termes du contrat
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                      {currentLease.terms}
                    </Typography>
                  </Paper>
                </Grid>
              )}

              {/* Notes */}
              {currentLease.notes && (
                <Grid size={{ xs: 12 }}>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    Notes
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                      {currentLease.notes}
                    </Typography>
                  </Paper>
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
                gap: { xs: 1.5, sm: 0 },
                mb: { xs: 2, md: 3 },
              }}>
                <Typography 
                  variant="h6" 
                  fontWeight="bold"
                  sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
                >
                  Historique des paiements
                </Typography>
                <Box sx={{ 
                  display: 'flex',
                  flexDirection: { xs: 'row', sm: 'column' },
                  gap: { xs: 2, sm: 0 },
                  alignItems: { xs: 'center', sm: 'flex-end' },
                  width: { xs: '100%', sm: 'auto' },
                  justifyContent: { xs: 'space-between', sm: 'flex-start' },
                }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                    Total payé: <strong>{formatCurrency(totalPaid, currentLease.currency)}</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                    Solde: <strong>{formatCurrency(totalDue - totalPaid, currentLease.currency)}</strong>
                  </Typography>
                </Box>
              </Box>

              {leasePayments.length === 0 ? (
                <Alert severity="info">Aucun paiement enregistré pour ce contrat</Alert>
              ) : isMobile ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {leasePayments.map((payment) => (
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
                            label={payment.status === 'paid' ? 'Payé' : payment.status}
                            color={payment.status === 'paid' ? 'success' : 'warning'}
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
                          flexDirection: 'column',
                          gap: 0.8,
                          py: 1.5,
                          borderTop: 1,
                          borderBottom: 1,
                          borderColor: 'divider',
                          mb: 1.5,
                        }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                              Montant dû:
                            </Typography>
                            <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 500 }}>
                              {formatCurrency(payment.amountDue, payment.paymentCurrency)}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                              Montant payé:
                            </Typography>
                            <Typography 
                              variant="body2" 
                              fontWeight="bold"
                              color={payment.amountPaid >= payment.amountDue ? 'success.main' : 'warning.main'}
                              sx={{ fontSize: '0.9rem' }}
                            >
                              {formatCurrency(payment.amountPaid, payment.paymentCurrency)}
                            </Typography>
                          </Box>
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                            Méthode:
                          </Typography>
                          <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 500 }}>
                            {payment.method}
                          </Typography>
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
                        <TableCell><strong>Montant dû</strong></TableCell>
                        <TableCell><strong>Montant payé</strong></TableCell>
                        <TableCell><strong>Statut</strong></TableCell>
                        <TableCell><strong>Méthode</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {leasePayments.map((payment) => (
                        <TableRow key={payment._id} hover>
                          <TableCell>{formatDate(payment.paidDate || payment.dueDate)}</TableCell>
                          <TableCell>{payment.month} {payment.year}</TableCell>
                          <TableCell>{formatCurrency(payment.amountDue, payment.paymentCurrency)}</TableCell>
                          <TableCell>
                            <Typography fontWeight="medium" color={payment.amountPaid >= payment.amountDue ? 'success.main' : 'warning.main'}>
                              {formatCurrency(payment.amountPaid, payment.paymentCurrency)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={payment.status === 'paid' ? 'Payé' : payment.status}
                              color={payment.status === 'paid' ? 'success' : 'warning'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{payment.method}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </Box>
          )}

          {/* History Tab */}
          {tabValue === 2 && (
            <Box>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Historique du contrat
              </Typography>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <CheckCircleIcon color="success" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Contrat créé"
                    secondary={formatDate(currentLease.createdAt)}
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <CalendarIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Date de début"
                    secondary={formatDate(currentLease.startDate)}
                  />
                </ListItem>
                {currentLease.depositPaidDate && (
                  <ListItem>
                    <ListItemIcon>
                      <AttachMoneyIcon color="success" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Dépôt payé"
                      secondary={formatDate(currentLease.depositPaidDate)}
                    />
                  </ListItem>
                )}
                {currentLease.renewalCount > 0 && (
                  <ListItem>
                    <ListItemIcon>
                      <RenewIcon color="info" />
                    </ListItemIcon>
                    <ListItemText
                      primary={`Renouvelé ${currentLease.renewalCount} fois`}
                      secondary={currentLease.previousLease ? `Précédent contrat: ${currentLease.previousLease}` : ''}
                    />
                  </ListItem>
                )}
                {currentLease.status === 'terminated' && (
                  <ListItem>
                    <ListItemIcon>
                      <CancelIcon color="error" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Contrat résilié"
                      secondary={`${formatDate(currentLease.terminatedAt)} - ${currentLease.terminationReason || 'Aucune raison spécifiée'}`}
                    />
                  </ListItem>
                )}
                <ListItem>
                  <ListItemIcon>
                    <CalendarIcon color="warning" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Date de fin prévue"
                    secondary={formatDate(currentLease.endDate)}
                  />
                </ListItem>
              </List>
            </Box>
          )}

          {/* Documents Tab */}
          {tabValue === 3 && (
            <Box>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Documents du contrat
              </Typography>
              {currentLease.contractFile ? (
                <Box>
                  <Button
                    variant="outlined"
                    startIcon={<DescriptionIcon />}
                    href={currentLease.contractFile}
                    target="_blank"
                  >
                    Voir le contrat signé
                  </Button>
                </Box>
              ) : (
                <Alert severity="info">
                  Aucun document de contrat téléchargé
                </Alert>
              )}
            </Box>
          )}

          {/* ========== Deposit / Guarantee Management Tab ========== */}
          {tabValue === 4 && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>

              {/* Lease remaining time + deposit overview */}
              <Grid container spacing={2}>
                {/* Remaining Time Card */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card elevation={0} sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', borderRadius: 3 }}>
                    <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                      <Typography variant="body2" sx={{ opacity: 0.85, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Temps restant</Typography>
                      <Typography fontWeight="bold" sx={{ fontSize: { xs: '1.3rem', sm: '1.6rem' } }}>
                        {depositSummary?.leaseRemaining?.isExpired
                          ? 'Expiré'
                          : `${depositSummary?.leaseRemaining?.remainingMonths || 0} mois`}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8, fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                        {depositSummary?.leaseRemaining?.remainingDays || 0} jours — Fin: {depositSummary?.leaseRemaining?.endDate ? formatDate(depositSummary.leaseRemaining.endDate) : '-'}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Deposit Amount */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card elevation={0} sx={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white', borderRadius: 3 }}>
                    <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                      <Typography variant="body2" sx={{ opacity: 0.85, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Dépôt initial</Typography>
                      <Typography fontWeight="bold" sx={{ fontSize: { xs: '1.3rem', sm: '1.6rem' } }}>
                        {formatCurrency(depositSummary?.depositAmount || currentLease?.depositAmount || 0, currentLease?.currency)}
                      </Typography>
                      <Chip
                        label={getDepositStatusLabel(depositSummary?.depositStatus || currentLease?.depositStatus)}
                        color={getDepositStatusColor(depositSummary?.depositStatus || currentLease?.depositStatus)}
                        size="small"
                        sx={{ mt: 0.5, fontWeight: 600, fontSize: '0.7rem' }}
                      />
                    </CardContent>
                  </Card>
                </Grid>

                {/* Balance */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card elevation={0} sx={{
                    background: (depositSummary?.depositBalance || 0) === 0
                      ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                      : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                    color: 'white', borderRadius: 3
                  }}>
                    <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                      <Typography variant="body2" sx={{ opacity: 0.85, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Solde disponible</Typography>
                      <Typography fontWeight="bold" sx={{ fontSize: { xs: '1.3rem', sm: '1.6rem' } }}>
                        {formatCurrency(depositSummary?.depositBalance ?? currentLease?.depositBalance ?? 0, currentLease?.currency)}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8, fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                        Déduit: {formatCurrency(depositSummary?.totalDeducted || 0, currentLease?.currency)}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Refunded */}
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <Card elevation={0} sx={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', color: 'white', borderRadius: 3 }}>
                    <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
                      <Typography variant="body2" sx={{ opacity: 0.85, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Remboursé</Typography>
                      <Typography fontWeight="bold" sx={{ fontSize: { xs: '1.3rem', sm: '1.6rem' } }}>
                        {formatCurrency(depositSummary?.totalRefunded || 0, currentLease?.currency)}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.8, fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                        {depositSummary?.refund?.date ? `Le ${formatDate(depositSummary.refund.date)}` : 'Aucun remboursement'}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {/* Exhausted Warning */}
              {(depositSummary?.depositStatus === 'exhausted' || currentLease?.depositStatus === 'exhausted') && (
                <Alert severity="error" variant="filled" sx={{ borderRadius: 2, fontWeight: 600 }}>
                  Le dépôt de garantie est épuisé. Le locataire doit régulariser sa situation ou quitter le logement.
                </Alert>
              )}

              {/* Action Buttons */}
              {(user?.role === 'admin' || user?.role === 'manager' || user?.role === 'accountant') && (
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5 }}>
                  <Button
                    variant="contained"
                    color="warning"
                    startIcon={<DeductIcon />}
                    onClick={() => setDeductionModalOpen(true)}
                    disabled={(depositSummary?.depositBalance || 0) <= 0}
                    size={isMobile ? 'small' : 'medium'}
                    sx={{ borderRadius: 2, flex: isMobile ? 1 : 'none' }}
                  >
                    Demander une déduction
                  </Button>
                  {(user?.role === 'admin' || user?.role === 'manager') && (
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<RefundIcon />}
                      onClick={() => {
                        setRefundForm({ amount: depositSummary?.depositBalance || 0, method: 'cash', notes: '' });
                        setRefundModalOpen(true);
                      }}
                      disabled={(depositSummary?.depositBalance || 0) <= 0}
                      size={isMobile ? 'small' : 'medium'}
                      sx={{ borderRadius: 2, flex: isMobile ? 1 : 'none' }}
                    >
                      Rembourser le dépôt
                    </Button>
                  )}
                </Box>
              )}

              {/* Deductions History Table */}
              <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
                <Box sx={{ p: { xs: 1.5, sm: 2 } }}>
                  <Typography variant="h6" fontWeight="bold" sx={{ fontSize: { xs: '1rem', sm: '1.15rem' }, mb: 1 }}>
                    Historique des déductions
                  </Typography>
                </Box>
                {depositSummary?.deductions?.length > 0 ? (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Date</TableCell>
                          <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Raison</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Montant</TableCell>
                          <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Statut</TableCell>
                          {user?.role === 'admin' && <TableCell align="center" sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Actions</TableCell>}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {depositSummary.deductions.map((d) => (
                          <TableRow key={d._id}>
                            <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>{formatDate(d.requestedAt)}</TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                              <Box>
                                <Typography fontWeight={600} sx={{ fontSize: { xs: '0.75rem', sm: '0.85rem' } }}>
                                  {d.reason === 'unpaid_rent' ? 'Loyer impayé' : d.reason === 'damage' ? 'Dégâts' : d.reason === 'cleaning' ? 'Nettoyage' : 'Autre'}
                                </Typography>
                                {d.description && (
                                  <Typography variant="caption" color="text.secondary">{d.description}</Typography>
                                )}
                                {d.month && <Typography variant="caption" color="text.secondary" display="block">{d.month} {d.year}</Typography>}
                              </Box>
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.85rem' }, color: '#ef4444' }}>
                              - {formatCurrency(d.amount, currentLease?.currency)}
                            </TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={d.status === 'approved' ? 'Approuvé' : d.status === 'rejected' ? 'Refusé' : 'En attente'}
                                color={d.status === 'approved' ? 'success' : d.status === 'rejected' ? 'error' : 'warning'}
                                sx={{ fontWeight: 600, fontSize: '0.7rem' }}
                              />
                            </TableCell>
                            {user?.role === 'admin' && (
                              <TableCell align="center">
                                {d.status === 'pending' && (
                                  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                                    <IconButton
                                      size="small"
                                      color="success"
                                      onClick={async () => {
                                        try {
                                          await dispatch(processDepositDeduction({ leaseId: id, deductionId: d._id, action: 'approve' })).unwrap();
                                          setSnackbar({ open: true, message: 'Déduction approuvée', severity: 'success' });
                                          dispatch(fetchDepositSummary(id));
                                        } catch (err) {
                                          setSnackbar({ open: true, message: err || 'Erreur', severity: 'error' });
                                        }
                                      }}
                                      title="Approuver"
                                    >
                                      <ApproveIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton
                                      size="small"
                                      color="error"
                                      onClick={async () => {
                                        try {
                                          await dispatch(processDepositDeduction({ leaseId: id, deductionId: d._id, action: 'reject' })).unwrap();
                                          setSnackbar({ open: true, message: 'Déduction refusée', severity: 'info' });
                                          dispatch(fetchDepositSummary(id));
                                        } catch (err) {
                                          setSnackbar({ open: true, message: err || 'Erreur', severity: 'error' });
                                        }
                                      }}
                                      title="Refuser"
                                    >
                                      <RejectIcon fontSize="small" />
                                    </IconButton>
                                  </Box>
                                )}
                                {d.status !== 'pending' && (
                                  <Typography variant="caption" color="text.secondary">
                                    {d.approvedBy ? `Par ${d.approvedBy.firstName || ''} ${d.approvedBy.lastName || ''}` : '—'}
                                  </Typography>
                                )}
                              </TableCell>
                            )}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                ) : (
                  <Box sx={{ p: 3, textAlign: 'center' }}>
                    <Typography color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem' } }}>
                      Aucune déduction enregistrée
                    </Typography>
                  </Box>
                )}
              </Paper>

              {/* Rent Payment Logs linked to this lease */}
              <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
                <Box sx={{ p: { xs: 1.5, sm: 2 } }}>
                  <Typography variant="h6" fontWeight="bold" sx={{ fontSize: { xs: '1rem', sm: '1.15rem' }, mb: 1 }}>
                    Historique des paiements de loyer
                  </Typography>
                </Box>
                {payments?.length > 0 ? (
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Mois</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Dû</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Payé</TableCell>
                          <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Statut</TableCell>
                          <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Type</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {payments.map((p) => (
                          <TableRow key={p._id}>
                            <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>{p.month} {p.year}</TableCell>
                            <TableCell align="right" sx={{ fontSize: { xs: '0.75rem', sm: '0.85rem' } }}>{formatCurrency(p.amountDue, p.paymentCurrency)}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600, fontSize: { xs: '0.75rem', sm: '0.85rem' }, color: p.amountPaid >= p.amountDue ? '#10b981' : '#f59e0b' }}>
                              {formatCurrency(p.amountPaid || 0, p.paymentCurrency)}
                            </TableCell>
                            <TableCell>
                              <Chip
                                size="small"
                                label={p.status === 'paid' ? 'Payé' : p.status === 'late' ? 'En retard' : p.status === 'partial' ? 'Partiel' : 'En attente'}
                                color={p.status === 'paid' ? 'success' : p.status === 'late' ? 'error' : p.status === 'partial' ? 'warning' : 'default'}
                                sx={{ fontWeight: 600, fontSize: '0.7rem' }}
                              />
                            </TableCell>
                            <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                              {p.type === 'deposit_deduction' ? 'Déduction dépôt' : p.type === 'deposit_refund' ? 'Remboursement' : p.type === 'deposit' ? 'Dépôt' : 'Loyer'}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                ) : (
                  <Box sx={{ p: 3, textAlign: 'center' }}>
                    <Typography color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem' } }}>
                      Aucun paiement enregistré pour ce contrat
                    </Typography>
                  </Box>
                )}
              </Paper>
            </Box>
          )}
        </Box>
      </Paper>

      {/* Modals */}
      <LeaseModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        lease={currentLease}
        onSubmit={async (data) => {
          try {
            await dispatch(updateLease({ id, data })).unwrap();
            setSnackbar({ open: true, message: 'Contrat modifié avec succès', severity: 'success' });
            setEditModalOpen(false);
            dispatch(fetchLeaseById(id));
          } catch (error) {
            setSnackbar({ 
              open: true, 
              message: error?.message || 'Erreur lors de la modification', 
              severity: 'error' 
            });
            throw error;
          }
        }}
      />

      <RenewLeaseModal
        open={renewModalOpen}
        onClose={() => setRenewModalOpen(false)}
        lease={currentLease}
        onSubmit={handleRenewSubmit}
      />

      {/* Terminate Modal */}
      <Dialog open={terminateModalOpen} onClose={() => setTerminateModalOpen(false)}>
        <DialogTitle>Résilier le contrat</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Êtes-vous sûr de vouloir résilier ce contrat? Cette action est irréversible.
          </DialogContentText>
          <TextField
            autoFocus
            fullWidth
            multiline
            rows={4}
            label="Raison de la résiliation"
            value={terminationReason}
            onChange={(e) => setTerminationReason(e.target.value)}
            placeholder="Expliquez la raison de la résiliation du contrat..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTerminateModalOpen(false)}>Annuler</Button>
          <Button onClick={handleTerminate} color="error" variant="contained">
            Résilier le contrat
          </Button>
        </DialogActions>
      </Dialog>

      {/* Deduction Request Dialog */}
      <Dialog open={deductionModalOpen} onClose={() => setDeductionModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Demander une déduction du dépôt</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Solde actuel: <strong>{formatCurrency(depositSummary?.depositBalance || 0, currentLease?.currency)}</strong>.
            La demande devra être approuvée par un administrateur avant d'être appliquée.
          </DialogContentText>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              fullWidth
              type="number"
              label="Montant à déduire"
              value={deductionForm.amount}
              onChange={(e) => setDeductionForm({ ...deductionForm, amount: e.target.value })}
              inputProps={{ min: 1, max: depositSummary?.depositBalance || 0 }}
              helperText={`Max: ${formatCurrency(depositSummary?.depositBalance || 0, currentLease?.currency)}`}
            />
            <TextField
              select
              fullWidth
              label="Raison"
              value={deductionForm.reason}
              onChange={(e) => setDeductionForm({ ...deductionForm, reason: e.target.value })}
            >
              <MenuItem value="unpaid_rent">Loyer impayé</MenuItem>
              <MenuItem value="damage">Dégâts</MenuItem>
              <MenuItem value="cleaning">Nettoyage</MenuItem>
              <MenuItem value="other">Autre</MenuItem>
            </TextField>
            <TextField
              fullWidth
              multiline
              rows={2}
              label="Description (optionnel)"
              value={deductionForm.description}
              onChange={(e) => setDeductionForm({ ...deductionForm, description: e.target.value })}
              placeholder="Détails de la déduction..."
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                fullWidth
                label="Mois"
                value={deductionForm.month}
                onChange={(e) => setDeductionForm({ ...deductionForm, month: e.target.value })}
                placeholder="ex: Janvier"
              />
              <TextField
                fullWidth
                type="number"
                label="Année"
                value={deductionForm.year}
                onChange={(e) => setDeductionForm({ ...deductionForm, year: e.target.value })}
                placeholder={new Date().getFullYear().toString()}
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeductionModalOpen(false)}>Annuler</Button>
          <Button
            variant="contained"
            color="warning"
            disabled={!deductionForm.amount || !deductionForm.reason || Number(deductionForm.amount) <= 0}
            onClick={async () => {
              try {
                await dispatch(requestDepositDeduction({
                  leaseId: id,
                  data: {
                    amount: Number(deductionForm.amount),
                    reason: deductionForm.reason,
                    description: deductionForm.description,
                    month: deductionForm.month,
                    year: deductionForm.year ? Number(deductionForm.year) : undefined,
                  },
                })).unwrap();
                setSnackbar({ open: true, message: 'Demande de déduction soumise', severity: 'success' });
                setDeductionModalOpen(false);
                setDeductionForm({ amount: '', reason: 'unpaid_rent', description: '', month: '', year: '' });
                dispatch(fetchDepositSummary(id));
              } catch (err) {
                setSnackbar({ open: true, message: err || 'Erreur lors de la demande', severity: 'error' });
              }
            }}
          >
            Soumettre la demande
          </Button>
        </DialogActions>
      </Dialog>

      {/* Refund Dialog */}
      <Dialog open={refundModalOpen} onClose={() => setRefundModalOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Rembourser le dépôt de garantie</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Solde restant: <strong>{formatCurrency(depositSummary?.depositBalance || 0, currentLease?.currency)}</strong>.
            Le montant sera remboursé au locataire.
          </DialogContentText>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              fullWidth
              type="number"
              label="Montant à rembourser"
              value={refundForm.amount}
              onChange={(e) => setRefundForm({ ...refundForm, amount: e.target.value })}
              inputProps={{ min: 1, max: depositSummary?.depositBalance || 0 }}
              helperText={`Max: ${formatCurrency(depositSummary?.depositBalance || 0, currentLease?.currency)}`}
            />
            <TextField
              select
              fullWidth
              label="Méthode de paiement"
              value={refundForm.method}
              onChange={(e) => setRefundForm({ ...refundForm, method: e.target.value })}
            >
              <MenuItem value="cash">Espèces</MenuItem>
              <MenuItem value="bank_transfer">Virement bancaire</MenuItem>
              <MenuItem value="mobile_money">Mobile Money</MenuItem>
              <MenuItem value="check">Chèque</MenuItem>
            </TextField>
            <TextField
              fullWidth
              multiline
              rows={2}
              label="Notes (optionnel)"
              value={refundForm.notes}
              onChange={(e) => setRefundForm({ ...refundForm, notes: e.target.value })}
              placeholder="Notes sur le remboursement..."
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setRefundModalOpen(false)}>Annuler</Button>
          <Button
            variant="contained"
            color="success"
            disabled={!refundForm.amount || Number(refundForm.amount) <= 0}
            onClick={async () => {
              try {
                await dispatch(processDepositRefund({
                  leaseId: id,
                  data: {
                    amount: Number(refundForm.amount),
                    method: refundForm.method,
                    notes: refundForm.notes,
                  },
                })).unwrap();
                setSnackbar({ open: true, message: 'Dépôt remboursé avec succès', severity: 'success' });
                setRefundModalOpen(false);
                setRefundForm({ amount: '', method: 'cash', notes: '' });
                dispatch(fetchDepositSummary(id));
                dispatch(fetchLeaseById(id));
              } catch (err) {
                setSnackbar({ open: true, message: err || 'Erreur lors du remboursement', severity: 'error' });
              }
            }}
          >
            Rembourser
          </Button>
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

export default LeaseDetails;
