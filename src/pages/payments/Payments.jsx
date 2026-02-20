import { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Menu,
  TablePagination,
  Grid,
  Card,
  CardContent,
  Snackbar,
  Alert,
  Avatar,
  alpha,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  MoreVert as MoreVertIcon,
  Payment as PaymentIcon,
  TrendingUp,
  TrendingDown,
  PendingActions,
  Receipt,
  CalendarMonth as CalendarIcon,
  CreditCard as CardIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { createPayment, createBulkRentPayments, fetchPayments } from '../../redux/slices/paymentSlice';
import { fetchAllTenants } from '../../redux/slices/tenantSlice';
import { fetchBuildings } from '../../redux/slices/buildingSlice';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import PaymentModal from '../../components/modals/PaymentModal';
import { usePermissions } from '../../hooks/usePermissions';

const Payments = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { payments, isLoading, pagination } = useSelector((state) => state.payments);
  const { buildings } = useSelector((state) => state.buildings);
  const { can } = usePermissions();

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [monthFilter, setMonthFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [buildingFilter, setBuildingFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Generate month and year options
  const monthOptions = useMemo(() => [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ], []);

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return [currentYear, currentYear - 1, currentYear - 2];
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch buildings for filter
  useEffect(() => {
    dispatch(fetchBuildings({ limit: 100 }));
  }, [dispatch]);

  // Fetch payments when page, rowsPerPage, or filters change
  useEffect(() => {
    const params = {
      page: page + 1,
      limit: rowsPerPage,
    };
    if (statusFilter !== 'all') params.status = statusFilter;
    if (monthFilter !== 'all') params.month = monthFilter;
    if (yearFilter !== 'all') params.year = yearFilter;
    if (buildingFilter !== 'all') params.buildingId = buildingFilter;
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    dispatch(fetchPayments(params));
  }, [dispatch, page, rowsPerPage, statusFilter, monthFilter, yearFilter, buildingFilter, debouncedSearch]);

  // Handle filter changes with page reset
  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(0);
  };

  const handleMonthFilterChange = (e) => {
    setMonthFilter(e.target.value);
    setPage(0);
  };

  const handleYearFilterChange = (e) => {
    setYearFilter(e.target.value);
    setPage(0);
  };

  const handleBuildingFilterChange = (e) => {
    setBuildingFilter(e.target.value);
    setPage(0);
  };

  // Total count for pagination
  const totalCount = pagination?.total || payments.length;

  // Use real payments data from the API
  const displayPayments = payments;

  // Calculate stats from real data
  const stats = {
    totalCollected: payments
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + (p.amountPaid || 0), 0),
    pending: payments
      .filter(p => p.status === 'pending')
      .reduce((sum, p) => sum + (p.amountDue || p.amountPaid || 0), 0),
    late: payments
      .filter(p => p.status === 'late')
      .reduce((sum, p) => sum + (p.amountDue || p.amountPaid || 0), 0),
    thisMonth: payments
      .filter(p => {
        const paymentDate = new Date(p.createdAt || p.paidDate);
        const now = new Date();
        return paymentDate.getMonth() === now.getMonth() && 
               paymentDate.getFullYear() === now.getFullYear();
      })
      .reduce((sum, p) => sum + (p.amountPaid || 0), 0),
  };

  const handleMenuOpen = (event, payment) => {
    setAnchorEl(event.currentTarget);
    setSelectedPayment(payment);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedPayment(null);
  };

  const handleDownloadInvoice = async () => {
    if (!selectedPayment) return;
    
    try {
      const token = localStorage.getItem('token');
      const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
      const response = await fetch(`${API_BASE}/payments/${selectedPayment._id}/receipt`, {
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
      a.download = `facture-${selectedPayment.receiptNumber || selectedPayment._id.slice(-8).toUpperCase()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      setSnackbar({ open: true, message: 'Facture téléchargée avec succès', severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: 'Erreur lors du téléchargement de la facture', severity: 'error' });
    }
    handleMenuClose();
  };

  const handleViewDetails = (paymentId) => {
    // Only navigate if it's a real MongoDB ID (24 characters)
    if (paymentId && paymentId.length === 24) {
      navigate(`/payments/${paymentId}`);
    } else {
      // For mock data, show an alert
      alert('Cette fonctionnalité n\'est disponible que pour les paiements réels. Les données affichées sont des exemples.');
    }
  };

  const handleOpenPaymentModal = () => {
    setPaymentModalOpen(true);
  };

  const handleClosePaymentModal = () => {
    setPaymentModalOpen(false);
    setSelectedTenant(null);
  };

  const handleSubmitPayment = async (paymentData) => {
    try {
      const result = await dispatch(createPayment(paymentData)).unwrap();
      const autoSplit = result?.autoSplit;
      const message = autoSplit 
        ? `Paiement enregistré et réparti sur ${autoSplit.monthsCovered} mois`
        : (result?.message || 'Paiement enregistré avec succès');
      setSnackbar({ open: true, message, severity: 'success' });
      handleClosePaymentModal();
      dispatch(fetchPayments());
    } catch (error) {
      setSnackbar({ 
        open: true, 
        message: error?.message || 'Erreur lors de l\'enregistrement', 
        severity: 'error' 
      });
      throw error;
    }
  };

  const handleSubmitBulkPayment = async (bulkData) => {
    try {
      const result = await dispatch(createBulkRentPayments(bulkData)).unwrap();
      const created = result?.data?.length || 0;
      setSnackbar({
        open: true,
        message: `${created} paiement(s) réparti(s) avec succès`,
        severity: 'success',
      });
      handleClosePaymentModal();
      dispatch(fetchPayments());
    } catch (error) {
      setSnackbar({
        open: true,
        message: error?.message || 'Erreur lors de la répartition des paiements',
        severity: 'error',
      });
      throw error;
    }
  };

  // Fetch tenants on mount for payment modal
  useEffect(() => {
    dispatch(fetchAllTenants());
    dispatch(fetchPayments());
  }, [dispatch]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'success';
      case 'pending':
        return 'warning';
      case 'late':
        return 'error';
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
      default:
        return status;
    }
  };

  const getMethodLabel = (method) => {
    switch (method) {
      case 'cash':
        return 'Espèces';
      case 'mobile_money':
        return 'Mobile Money';
      case 'bank_transfer':
        return 'Virement';
      default:
        return method;
    }
  };

  // No client-side filtering - backend handles filters
  // displayPayments already contains filtered/paginated results

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between', 
        alignItems: { xs: 'stretch', sm: 'center' }, 
        mb: 3,
        gap: { xs: 2, sm: 0 }
      }}>
        <Typography 
          variant="h4" 
          fontWeight="bold"
          sx={{
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' },
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          💰 Paiements
        </Typography>
        {can.createPayment && (
          <Button
            variant="contained"
            startIcon={!isMobile && <AddIcon />}
            onClick={handleOpenPaymentModal}
            fullWidth={isMobile}
            sx={{
              borderRadius: 2,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
              '&:hover': {
                background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)',
                boxShadow: '0 6px 20px rgba(102, 126, 234, 0.5)',
              },
            }}
          >
            {isMobile ? 'Enregistrer' : 'Enregistrer un paiement'}
          </Button>
        )}
      </Box>

      {/* Stats Cards with enhanced styling */}
      <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ 
            borderRadius: 3, 
            transition: 'all 0.3s ease',
            '&:hover': { 
              transform: 'translateY(-4px)',
              boxShadow: '0 8px 25px rgba(76, 175, 80, 0.2)',
            }
          }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <Box>
                  <Typography 
                    color="text.secondary" 
                    variant="body2"
                    sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                  >
                    Total collecté
                  </Typography>
                  <Typography 
                    variant="h5" 
                    fontWeight="bold" 
                    color="success.main"
                    sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}
                  >
                    ${stats.totalCollected}
                  </Typography>
                </Box>
                <Avatar sx={{ 
                  bgcolor: alpha(theme.palette.success.main, 0.1), 
                  color: 'success.main',
                  width: { xs: 36, sm: 40 },
                  height: { xs: 36, sm: 40 }
                }}>
                  <TrendingUp sx={{ fontSize: { xs: 18, sm: 24 } }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ 
            borderRadius: 3, 
            transition: 'all 0.3s ease',
            '&:hover': { 
              transform: 'translateY(-4px)',
              boxShadow: '0 8px 25px rgba(255, 152, 0, 0.2)',
            }
          }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <Box>
                  <Typography 
                    color="text.secondary" 
                    variant="body2"
                    sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                  >
                    En attente
                  </Typography>
                  <Typography 
                    variant="h5" 
                    fontWeight="bold" 
                    color="warning.main"
                    sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}
                  >
                    ${stats.pending}
                  </Typography>
                </Box>
                <Avatar sx={{ 
                  bgcolor: alpha(theme.palette.warning.main, 0.1), 
                  color: 'warning.main',
                  width: { xs: 36, sm: 40 },
                  height: { xs: 36, sm: 40 }
                }}>
                  <PendingActions sx={{ fontSize: { xs: 18, sm: 24 } }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ 
            borderRadius: 3, 
            transition: 'all 0.3s ease',
            '&:hover': { 
              transform: 'translateY(-4px)',
              boxShadow: '0 8px 25px rgba(244, 67, 54, 0.2)',
            }
          }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <Box>
                  <Typography 
                    color="text.secondary" 
                    variant="body2"
                    sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                  >
                    En retard
                  </Typography>
                  <Typography 
                    variant="h5" 
                    fontWeight="bold" 
                    color="error.main"
                    sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}
                  >
                    ${stats.late}
                  </Typography>
                </Box>
                <Avatar sx={{ 
                  bgcolor: alpha(theme.palette.error.main, 0.1), 
                  color: 'error.main',
                  width: { xs: 36, sm: 40 },
                  height: { xs: 36, sm: 40 }
                }}>
                  <TrendingDown sx={{ fontSize: { xs: 18, sm: 24 } }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <Card sx={{ 
            borderRadius: 3, 
            transition: 'all 0.3s ease',
            '&:hover': { 
              transform: 'translateY(-4px)',
              boxShadow: '0 8px 25px rgba(102, 126, 234, 0.2)',
            }
          }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <Box>
                  <Typography 
                    color="text.secondary" 
                    variant="body2"
                    sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                  >
                    Ce mois
                  </Typography>
                  <Typography 
                    variant="h5" 
                    fontWeight="bold" 
                    color="primary.main"
                    sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}
                  >
                    ${stats.thisMonth}
                  </Typography>
                </Box>
                <Avatar sx={{ 
                  bgcolor: alpha(theme.palette.primary.main, 0.1), 
                  color: 'primary.main',
                  width: { xs: 36, sm: 40 },
                  height: { xs: 36, sm: 40 }
                }}>
                  <PaymentIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: 3, borderRadius: 3 }}>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          gap: { xs: 1.5, sm: 2 }, 
          flexWrap: 'wrap' 
        }}>
          <TextField
            sx={{ flex: 1, minWidth: { xs: '100%', sm: 250 } }}
            placeholder={isMobile ? "Rechercher..." : "Rechercher par locataire ou n° reçu..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size={isMobile ? 'small' : 'medium'}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
                </InputAdornment>
              ),
            }}
          />
          <FormControl sx={{ minWidth: { xs: '48%', sm: 130 } }} size={isMobile ? 'small' : 'medium'}>
            <InputLabel>Statut</InputLabel>
            <Select
              value={statusFilter}
              label="Statut"
              onChange={handleStatusFilterChange}
            >
              <MenuItem value="all">Tous</MenuItem>
              <MenuItem value="paid">Payé</MenuItem>
              <MenuItem value="pending">En attente</MenuItem>
              <MenuItem value="late">En retard</MenuItem>
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: { xs: '48%', sm: 130 } }} size={isMobile ? 'small' : 'medium'}>
            <InputLabel>Mois</InputLabel>
            <Select
              value={monthFilter}
              label="Mois"
              onChange={handleMonthFilterChange}
            >
              <MenuItem value="all">Tous</MenuItem>
              {monthOptions.map((month) => (
                <MenuItem key={month} value={month}>{month}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: { xs: '48%', sm: 100 } }} size={isMobile ? 'small' : 'medium'}>
            <InputLabel>Année</InputLabel>
            <Select
              value={yearFilter}
              label="Année"
              onChange={handleYearFilterChange}
            >
              <MenuItem value="all">Tous</MenuItem>
              {yearOptions.map((year) => (
                <MenuItem key={year} value={year}>{year}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: { xs: '48%', sm: 150 } }} size={isMobile ? 'small' : 'medium'}>
            <InputLabel>Bâtiment</InputLabel>
            <Select
              value={buildingFilter}
              label="Bâtiment"
              onChange={handleBuildingFilterChange}
            >
              <MenuItem value="all">Tous</MenuItem>
              {buildings?.map((building) => (
                <MenuItem key={building._id} value={building._id}>{building.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {isLoading ? (
        <Loader message="Chargement des paiements..." />
      ) : displayPayments.length === 0 ? (
        <EmptyState
          message={searchTerm || statusFilter !== 'all' ? "Aucun paiement trouvé" : "Aucun paiement enregistré"}
          icon={<PaymentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />}
          action={() => {/* TODO: Open record payment modal */}}
          actionLabel="Enregistrer un paiement"
        />
      ) : isMobile ? (
        // Mobile Card Layout
        <>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {displayPayments.map((payment) => (
                <Card 
                  key={payment._id}
                  onClick={() => handleViewDetails(payment._id)}
                  sx={{ 
                    cursor: 'pointer',
                    borderRadius: 2,
                    transition: 'all 0.3s ease',
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.15)}`,
                      borderColor: theme.palette.primary.main,
                    },
                  }}
                >
                  <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                    {/* Header Row: Avatar + Amount + Menu */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
                        <Avatar 
                          sx={{ 
                            bgcolor: payment.status === 'paid' 
                              ? alpha(theme.palette.success.main, 0.1)
                              : payment.status === 'late'
                              ? alpha(theme.palette.error.main, 0.1)
                              : alpha(theme.palette.warning.main, 0.1),
                            color: payment.status === 'paid' 
                              ? 'success.main'
                              : payment.status === 'late'
                              ? 'error.main'
                              : 'warning.main',
                            width: 40,
                            height: 40,
                            flexShrink: 0
                          }}
                        >
                          <PaymentIcon sx={{ fontSize: 20 }} />
                        </Avatar>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography 
                            variant="h6" 
                            fontWeight="bold"
                            sx={{ 
                              fontSize: '1rem',
                              lineHeight: 1.2,
                              mb: 0.25
                            }}
                          >
                            ${payment.amountPaid}
                          </Typography>
                          <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ 
                              fontSize: '0.75rem',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              lineHeight: 1.2
                            }}
                          >
                            {payment.tenantId?.userId?.firstName} {payment.tenantId?.userId?.lastName}
                          </Typography>
                        </Box>
                      </Box>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMenuOpen(e, payment);
                        }}
                        sx={{ p: 0.5, ml: 0.5, flexShrink: 0 }}
                      >
                        <MoreVertIcon sx={{ fontSize: 20 }} />
                      </IconButton>
                    </Box>

                    {/* Chips Row */}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                      <Chip
                        label={getStatusLabel(payment.status)}
                        color={getStatusColor(payment.status)}
                        size="small"
                        sx={{ 
                          fontWeight: 600,
                          height: 20,
                          fontSize: '0.65rem',
                          '& .MuiChip-label': { px: 0.75 }
                        }}
                      />
                      <Chip
                        label={payment.unitId?.unitNumber}
                        variant="outlined"
                        size="small"
                        sx={{ 
                          height: 20,
                          fontSize: '0.65rem',
                          '& .MuiChip-label': { px: 0.75 }
                        }}
                      />
                      <Chip
                        icon={<CardIcon sx={{ fontSize: 12 }} />}
                        label={getMethodLabel(payment.method)}
                        variant="outlined"
                        size="small"
                        sx={{ 
                          height: 20,
                          fontSize: '0.65rem',
                          '& .MuiChip-label': { px: 0.75, pl: 0.5 },
                          '& .MuiChip-icon': { ml: 0.75, mr: -0.25 }
                        }}
                      />
                    </Box>

                    {/* Footer Row: Period + Date */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 0.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <CalendarIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography 
                          variant="body2" 
                          color="text.secondary"
                          sx={{ fontSize: '0.7rem', fontWeight: 500 }}
                        >
                          {payment.month}
                        </Typography>
                      </Box>
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{ fontSize: '0.7rem' }}
                      >
                        {format(new Date(payment.createdAt), 'dd/MM/yy', { locale: fr })}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              ))}
          </Box>
          <Paper sx={{ mt: 2, borderRadius: 2 }}>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={totalCount}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={(e, newPage) => setPage(newPage)}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              labelRowsPerPage="Par page:"
              labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
              sx={{
                '.MuiTablePagination-toolbar': {
                  fontSize: { xs: '0.75rem', sm: '0.875rem' }
                },
                '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
                  fontSize: { xs: '0.75rem', sm: '0.875rem' }
                }
              }}
            />
          </Paper>
        </>
      ) : (
        // Desktop Table Layout
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                  <TableCell><strong>Locataire</strong></TableCell>
                  <TableCell><strong>Unité</strong></TableCell>
                  <TableCell><strong>Montant</strong></TableCell>
                  <TableCell><strong>Méthode</strong></TableCell>
                  <TableCell><strong>Mois</strong></TableCell>
                  <TableCell><strong>Date</strong></TableCell>
                  <TableCell><strong>Statut</strong></TableCell>
                  <TableCell align="right"><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {displayPayments.map((payment) => (
                    <TableRow
                      key={payment._id}
                      hover
                      onClick={() => handleViewDetails(payment._id)}
                      sx={{ 
                        cursor: 'pointer',
                        '&:hover': {
                          bgcolor: alpha(theme.palette.primary.main, 0.04),
                        },
                      }}
                    >
                      <TableCell>
                        {payment.tenantId?.userId?.firstName} {payment.tenantId?.userId?.lastName}
                      </TableCell>
                      <TableCell>
                        <Chip label={payment.unitId?.unitNumber} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        <Typography fontWeight="bold" color="success.main">
                          ${payment.amountPaid}
                        </Typography>
                      </TableCell>
                      <TableCell>{getMethodLabel(payment.method)}</TableCell>
                      <TableCell>{payment.month}</TableCell>
                      <TableCell>
                        {format(new Date(payment.createdAt), 'dd MMM yyyy', { locale: fr })}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={getStatusLabel(payment.status)}
                          color={getStatusColor(payment.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMenuOpen(e, payment);
                          }}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
                    <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={totalCount}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            labelRowsPerPage="Lignes par page:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} sur ${count}`}
          />
        </Paper>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => {
          if (selectedPayment) {
            handleViewDetails(selectedPayment._id);
          }
          handleMenuClose();
        }}>
          Voir détails
        </MenuItem>
        <MenuItem onClick={handleDownloadInvoice}>
          <Receipt sx={{ mr: 1, fontSize: 20 }} />
          Télécharger facture
        </MenuItem>
      </Menu>

      {/* Payment Modal */}
      <PaymentModal
        open={paymentModalOpen}
        onClose={handleClosePaymentModal}
        tenant={selectedTenant}
        onSubmit={handleSubmitPayment}
        onSubmitBulk={handleSubmitBulkPayment}
      />

      {/* Snackbar for notifications */}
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

export default Payments;
