import { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toast } from 'react-hot-toast';
import {
  Box,
  Typography,
  Paper,
  Card,
  CardContent,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Menu,
  CircularProgress,
  Alert,
  Avatar,
  alpha,
  Skeleton,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider,
  useTheme,
  useMediaQuery,
  LinearProgress,
  Grid,
} from '@mui/material';
import {
  Download as DownloadIcon,
  TableChart as ExcelIcon,
  PictureAsPdf as PdfIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AttachMoney as MoneyIcon,
  Home as HomeIcon,
  People as PeopleIcon,
  Receipt as ReceiptIcon,
  Assessment as ReportIcon,
  Refresh as RefreshIcon,
  Warning as WarningIcon,
  Dashboard as DashboardIcon,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  AccountBalance as AccountBalanceIcon,
  MonetizationOn as ExpenseIcon,
} from '@mui/icons-material';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Pie, Line } from 'react-chartjs-2';
import {
  fetchDashboardStats,
  fetchRevenueChart,
  fetchOccupancyChart,
  fetchProfitLoss,
  fetchUnitStats,
  exportReport,
  clearError,
} from '../../redux/slices/reportSlice';
import { fetchBuildings } from '../../redux/slices/buildingSlice';
import { fetchExpenses } from '../../redux/slices/expenseSlice';
import { usePermissions } from '../../hooks/usePermissions';
import { PermissionGate } from '../../components/common/PermissionGate';
import { PERMISSIONS } from '../../constants/permissions';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  ChartTooltip,
  Legend,
  Filler
);

// Currency formatter
const formatCurrency = (amount, currency = 'USD') => {
  if (amount == null) return '—';
  return currency === 'CDF'
    ? `${Number(amount).toLocaleString('fr-FR')} FC`
    : `$${Number(amount).toLocaleString('fr-FR')}`;
};

const Reports = () => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isSmall = useMediaQuery(theme.breakpoints.down('sm'));

  const { dashboardStats, revenueChart, occupancyChart, profitLoss, unitStats, isLoading, isExporting, error } = useSelector(
    (state) => state.reports
  );
  const { buildings } = useSelector((state) => state.buildings);
  const { expenses } = useSelector((state) => state.expenses);
  const { can } = usePermissions();

  const [tabValue, setTabValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedBuilding, setSelectedBuilding] = useState('');
  const [months, setMonths] = useState(6);
  const [plYear, setPlYear] = useState(new Date().getFullYear());

  // Fetch buildings on mount
  useEffect(() => {
    dispatch(fetchBuildings({ limit: 100 }));
  }, [dispatch]);

  // Fetch data based on active tab & filters
  useEffect(() => {
    const params = {};
    if (selectedBuilding) params.buildingId = selectedBuilding;

    if (tabValue === 0 || tabValue === 1) {
      dispatch(fetchDashboardStats(params));
      dispatch(fetchRevenueChart({ ...params, months }));
    }
    if (tabValue === 0 || tabValue === 2) {
      dispatch(fetchOccupancyChart(params));
    }
    if (tabValue === 3) {
      dispatch(fetchProfitLoss({ ...params, year: plYear }));
    }
    if (tabValue === 4) {
      dispatch(fetchUnitStats(params));
    }
    if (tabValue === 5) {
      dispatch(fetchExpenses({ ...params, limit: 100 }));
    }
  }, [dispatch, tabValue, selectedBuilding, months, plYear]);

  const handleRefresh = () => {
    const params = {};
    if (selectedBuilding) params.buildingId = selectedBuilding;
    dispatch(fetchDashboardStats(params));
    dispatch(fetchRevenueChart({ ...params, months }));
    dispatch(fetchOccupancyChart(params));
    if (tabValue === 3) dispatch(fetchProfitLoss({ ...params, year: plYear }));
    toast.success('Données actualisées');
  };

  const handleExport = async (type, format = 'excel') => {
    setAnchorEl(null);
    const params = { format };
    if (selectedBuilding) params.buildingId = selectedBuilding;
    try {
      await dispatch(exportReport({ type, params })).unwrap();
      toast.success(`Rapport ${format.toUpperCase()} exporté`);
    } catch (err) {
      toast.error(err || "Erreur lors de l'export");
    }
  };

  // ========== Chart Data Helpers ==========

  const monthNamesFR = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
  const monthNamesEN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const monthNamesFRFull = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  // Helper to convert month name (EN or FR) to 0-based index
  const monthNameToIndex = (name) => {
    if (!name) return -1;
    const lower = name.toLowerCase();
    // Check English names
    let idx = monthNamesEN.findIndex(m => m.toLowerCase() === lower);
    if (idx !== -1) return idx;
    // Check French names
    idx = monthNamesFRFull.findIndex(m => m.toLowerCase() === lower);
    return idx;
  };

  const revenueChartData = useMemo(() => {
    if (!revenueChart?.revenue?.length) {
      return {
        labels: [],
        datasets: [{ label: 'Revenus (USD)', data: [], backgroundColor: alpha(theme.palette.primary.main, 0.7) }],
      };
    }
    return {
      labels: revenueChart.revenue.map(r => `${monthNamesFR[(r._id.month || 1) - 1]} ${r._id.year}`),
      datasets: [
        {
          label: 'Collecté (USD)',
          data: revenueChart.revenue.map(r => r.collected || 0),
          backgroundColor: alpha(theme.palette.primary.main, 0.75),
          borderColor: theme.palette.primary.main,
          borderWidth: 2,
          borderRadius: 6,
        },
        {
          label: 'Attendu (USD)',
          data: revenueChart.revenue.map(r => r.expected || 0),
          backgroundColor: alpha(theme.palette.grey[400], 0.4),
          borderColor: theme.palette.grey[500],
          borderWidth: 1,
          borderRadius: 6,
        },
      ],
    };
  }, [revenueChart, theme]);

  const paymentStatusData = useMemo(() => {
    const p = dashboardStats?.payments || {};
    return {
      labels: ['Payé', 'En attente/Retard'],
      datasets: [{
        data: [p.paidCount || 0, p.pendingCount || 0],
        backgroundColor: [alpha('#10b981', 0.8), alpha('#f59e0b', 0.8)],
        borderColor: ['#10b981', '#f59e0b'],
        borderWidth: 2,
      }],
    };
  }, [dashboardStats]);

  const unitStatusData = useMemo(() => {
    const u = dashboardStats?.units || {};
    return {
      labels: ['Occupé', 'Vacant', 'Maintenance', 'Réservé'],
      datasets: [{
        data: [u.occupied || 0, u.vacant || 0, u.maintenance || 0, u.reserved || 0],
        backgroundColor: [
          alpha('#667eea', 0.8),
          alpha('#ff9800', 0.8),
          alpha('#9e9e9e', 0.8),
          alpha('#673ab7', 0.8),
        ],
        borderColor: ['#667eea', '#ff9800', '#9e9e9e', '#673ab7'],
        borderWidth: 2,
      }],
    };
  }, [dashboardStats]);

  const plChartData = useMemo(() => {
    if (!profitLoss) return null;

    // Build revenue map from month names to values (supports EN and FR)
    const revenueMap = {};
    (profitLoss.monthlyRevenue || []).forEach(m => {
      const idx = monthNameToIndex(m._id);
      if (idx !== -1) revenueMap[idx] = m.revenue || 0;
    });

    // Build expense map from month numbers to values
    const expenseMap = {};
    (profitLoss.monthlyExpenses || []).forEach(m => {
      expenseMap[(m._id || 1) - 1] = m.expenses || 0;
    });

    return {
      labels: monthNamesFR,
      datasets: [
        {
          label: 'Revenus',
          data: monthNamesFR.map((_, i) => revenueMap[i] || 0),
          backgroundColor: alpha('#10b981', 0.2),
          borderColor: '#10b981',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
        },
        {
          label: 'Dépenses',
          data: monthNamesFR.map((_, i) => expenseMap[i] || 0),
          backgroundColor: alpha('#ef4444', 0.2),
          borderColor: '#ef4444',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
        },
      ],
    };
  }, [profitLoss]);

  // ========== Chart Options ==========

  const barOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { font: { size: isMobile ? 10 : 12 } } },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (v) => `$${v.toLocaleString()}`,
          font: { size: isMobile ? 9 : 11 },
        },
      },
      x: { ticks: { font: { size: isMobile ? 9 : 11 } } },
    },
  };

  const pieOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { font: { size: isMobile ? 10 : 12 }, padding: isMobile ? 8 : 16 } },
    },
  };

  const lineOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { font: { size: isMobile ? 10 : 12 } } },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (v) => `$${v.toLocaleString()}`,
          font: { size: isMobile ? 9 : 11 },
        },
      },
      x: { ticks: { font: { size: isMobile ? 9 : 11 } } },
    },
  };

  // ========== Summary stat cards ==========

  const stats = dashboardStats || {};
  const payments = stats.payments || {};
  const units = stats.units || {};
  const maintenance = stats.maintenance || {};

  const statCards = [
    {
      title: 'Revenus ce mois',
      value: `$${(payments.collectedRent || 0).toLocaleString()}`,
      sub: `Taux: ${payments.collectionRate || 0}%`,
      icon: MoneyIcon,
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      trend: payments.collectionRate >= 80 ? 'up' : 'down',
    },
    {
      title: "Taux d'occupation",
      value: `${stats.occupancyRate || 0}%`,
      sub: `${units.occupied || 0}/${units.total || 0} unités`,
      icon: HomeIcon,
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      trend: stats.occupancyRate >= 80 ? 'up' : 'down',
    },
    {
      title: 'Locataires actifs',
      value: stats.tenants || 0,
      sub: `${stats.expiringLeases || 0} baux expirant`,
      icon: PeopleIcon,
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    },
    {
      title: 'Impayés',
      value: `$${(payments.outstandingRent || 0).toLocaleString()}`,
      sub: `${payments.pendingCount || 0} en attente`,
      icon: WarningIcon,
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      trend: 'warning',
    },
  ];

  // ========== Tab labels ==========

  const tabLabels = [
    { label: isMobile ? 'Aperçu' : "Vue d'ensemble", icon: DashboardIcon },
    { label: 'Revenus', icon: BarChartIcon },
    { label: 'Occupation', icon: PieChartIcon },
    { label: isMobile ? 'P&L' : 'Profit & Pertes', icon: AccountBalanceIcon },
    { label: 'Unités', icon: HomeIcon },
    { label: 'Dépenses', icon: ExpenseIcon },
  ];

  // ========== Reusable components ==========

  const ChartSkeleton = ({ height = 300 }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height }}>
      <CircularProgress size={isMobile ? 32 : 40} />
    </Box>
  );

  const SectionCard = ({ title, children, sx = {} }) => (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 1.5, sm: 2, md: 3 },
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        ...sx,
      }}
    >
      {title && (
        <Typography
          variant="h6"
          gutterBottom
          fontWeight="bold"
          sx={{ fontSize: { xs: '0.95rem', sm: '1.1rem', md: '1.25rem' }, mb: { xs: 1.5, sm: 2 } }}
        >
          {title}
        </Typography>
      )}
      {children}
    </Paper>
  );

  // ========== Render ==========
  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      {/* ===== Header ===== */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
          mb: { xs: 2, sm: 3 },
          gap: { xs: 2, sm: 0 },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 } }}>
          <Avatar
            sx={{
              width: { xs: 40, sm: 48 },
              height: { xs: 40, sm: 48 },
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
          >
            <ReportIcon sx={{ fontSize: { xs: 22, sm: 28 } }} />
          </Avatar>
          <Box>
            <Typography
              variant="h4"
              fontWeight="bold"
              sx={{ fontSize: { xs: '1.3rem', sm: '1.75rem', md: '2rem' } }}
            >
              Rapports & Analyses
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
              Statistiques et données en temps réel
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={!isSmall && <RefreshIcon />}
            onClick={handleRefresh}
            disabled={isLoading}
            size={isMobile ? 'small' : 'medium'}
            sx={{ flex: isMobile ? 1 : 'none', fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
          >
            {isSmall ? <RefreshIcon /> : 'Actualiser'}
          </Button>
          <PermissionGate permission={PERMISSIONS.EXPORT_REPORTS}>
            <Button
              variant="contained"
              startIcon={isExporting ? <CircularProgress size={18} color="inherit" /> : (!isSmall && <DownloadIcon />)}
              onClick={(e) => setAnchorEl(e.currentTarget)}
              disabled={isExporting}
              size={isMobile ? 'small' : 'medium'}
              sx={{
                flex: isMobile ? 1 : 'none',
                fontSize: { xs: '0.8rem', sm: '0.875rem' },
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                '&:hover': { background: 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)' },
              }}
            >
              {isSmall ? <DownloadIcon /> : 'Exporter'}
            </Button>
          </PermissionGate>
        </Box>
      </Box>

      {/* ===== Export Menu ===== */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        <MenuItem onClick={() => handleExport('rent-collection', 'excel')} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
          <ExcelIcon sx={{ mr: 1, color: '#10b981', fontSize: 20 }} /> Loyers (Excel)
        </MenuItem>
        <MenuItem onClick={() => handleExport('rent-collection', 'pdf')} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
          <PdfIcon sx={{ mr: 1, color: '#ef4444', fontSize: 20 }} /> Loyers (PDF)
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => handleExport('arrears', 'excel')} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
          <ExcelIcon sx={{ mr: 1, color: '#f59e0b', fontSize: 20 }} /> Arriérés (Excel)
        </MenuItem>
        <MenuItem onClick={() => handleExport('arrears', 'pdf')} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
          <PdfIcon sx={{ mr: 1, color: '#ef4444', fontSize: 20 }} /> Arriérés (PDF)
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => handleExport('occupancy', 'excel')} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
          <ExcelIcon sx={{ mr: 1, color: '#3b82f6', fontSize: 20 }} /> Occupation (Excel)
        </MenuItem>
        <MenuItem onClick={() => handleExport('occupancy', 'pdf')} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
          <PdfIcon sx={{ mr: 1, color: '#ef4444', fontSize: 20 }} /> Occupation (PDF)
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => handleExport('maintenance', 'excel')} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
          <ExcelIcon sx={{ mr: 1, color: '#8b5cf6', fontSize: 20 }} /> Maintenance (Excel)
        </MenuItem>
        <MenuItem onClick={() => handleExport('maintenance', 'pdf')} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
          <PdfIcon sx={{ mr: 1, color: '#ef4444', fontSize: 20 }} /> Maintenance (PDF)
        </MenuItem>
        {can.viewFinancialReports ? <Divider /> : null}
        {can.viewFinancialReports ? (
          <MenuItem onClick={() => handleExport('revenue', 'excel')} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
            <ExcelIcon sx={{ mr: 1, color: '#667eea', fontSize: 20 }} /> Revenus (Excel)
          </MenuItem>
        ) : null}
        {can.viewFinancialReports ? (
          <MenuItem onClick={() => handleExport('revenue', 'pdf')} sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
            <PdfIcon sx={{ mr: 1, color: '#ef4444', fontSize: 20 }} /> Revenus (PDF)
          </MenuItem>
        ) : null}
      </Menu>

      {/* ===== Error Alert ===== */}
      {error && (
        <Alert severity="error" sx={{ mb: 2, fontSize: { xs: '0.8rem', sm: '0.875rem' } }} onClose={() => dispatch(clearError())}>
          {error}
        </Alert>
      )}

      {/* ===== Filters ===== */}
      <Paper
        elevation={0}
        sx={{ p: { xs: 1.5, sm: 2 }, mb: { xs: 2, sm: 3 }, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: { xs: 1.5, sm: 2 },
            alignItems: { sm: 'center' },
          }}
        >
          <FormControl fullWidth={isMobile} sx={{ minWidth: isMobile ? 'auto' : 220 }} size="small">
            <InputLabel sx={{ fontSize: { xs: '0.85rem', sm: '0.9rem' } }}>Bâtiment</InputLabel>
            <Select
              value={selectedBuilding}
              onChange={(e) => setSelectedBuilding(e.target.value)}
              label="Bâtiment"
              sx={{ fontSize: { xs: '0.85rem', sm: '0.9rem' } }}
            >
              <MenuItem value=""><em>Tous les bâtiments</em></MenuItem>
              {buildings.map((b) => (
                <MenuItem key={b._id} value={b._id} sx={{ fontSize: { xs: '0.85rem', sm: '0.9rem' } }}>
                  {b.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {(tabValue === 0 || tabValue === 1) && (
            <FormControl fullWidth={isMobile} sx={{ minWidth: isMobile ? 'auto' : 180 }} size="small">
              <InputLabel sx={{ fontSize: { xs: '0.85rem', sm: '0.9rem' } }}>Période</InputLabel>
              <Select
                value={months}
                onChange={(e) => setMonths(e.target.value)}
                label="Période"
                sx={{ fontSize: { xs: '0.85rem', sm: '0.9rem' } }}
              >
                <MenuItem value={3}>3 derniers mois</MenuItem>
                <MenuItem value={6}>6 derniers mois</MenuItem>
                <MenuItem value={12}>12 derniers mois</MenuItem>
              </Select>
            </FormControl>
          )}
          {tabValue === 3 && (
            <FormControl fullWidth={isMobile} sx={{ minWidth: isMobile ? 'auto' : 140 }} size="small">
              <InputLabel sx={{ fontSize: { xs: '0.85rem', sm: '0.9rem' } }}>Année</InputLabel>
              <Select
                value={plYear}
                onChange={(e) => setPlYear(e.target.value)}
                label="Année"
                sx={{ fontSize: { xs: '0.85rem', sm: '0.9rem' } }}
              >
                {[2024, 2025, 2026].map((y) => (
                  <MenuItem key={y} value={y}>{y}</MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </Box>
      </Paper>

      {/* ===== Tabs ===== */}
      <Paper sx={{ mb: { xs: 2, sm: 3 }, borderRadius: 2 }}>
        <Tabs
          value={tabValue}
          onChange={(_, v) => setTabValue(v)}
          variant={isMobile ? 'fullWidth' : 'scrollable'}
          scrollButtons="auto"
          sx={{
            '& .MuiTab-root': {
              fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.9rem' },
              minHeight: { xs: 44, sm: 52 },
              px: { xs: 1, sm: 2 },
              minWidth: { xs: 'auto', sm: 100 },
            },
          }}
        >
          {tabLabels.map((t, i) => (
            <Tab
              key={i}
              icon={<t.icon sx={{ fontSize: { xs: 18, sm: 20 } }} />}
              iconPosition="start"
              label={t.label}
            />
          ))}
        </Tabs>
      </Paper>

      {/* ==================== TAB 0 - Vue d'ensemble ==================== */}
      {tabValue === 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
          {/* Summary Cards */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
              gap: { xs: 1.5, sm: 2, md: 3 },
            }}
          >
            {statCards.map((stat, index) => (
              <Card
                key={index}
                elevation={0}
                sx={{
                  background: stat.gradient,
                  color: 'white',
                  borderRadius: { xs: 2, sm: 3 },
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 }, '&:last-child': { pb: { xs: 1.5, sm: 2, md: 3 } } }}>
                  {isLoading ? (
                    <Box>
                      <Skeleton variant="text" width="60%" sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />
                      <Skeleton variant="text" width="80%" height={40} sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />
                    </Box>
                  ) : (
                    <>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2" sx={{ opacity: 0.9, fontSize: { xs: '0.65rem', sm: '0.75rem', md: '0.85rem' }, mb: 0.5 }}>
                            {stat.title}
                          </Typography>
                          <Typography fontWeight="bold" sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem', md: '1.75rem' } }}>
                            {stat.value}
                          </Typography>
                        </Box>
                        {!isSmall && (
                          <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: { sm: 40, md: 52 }, height: { sm: 40, md: 52 } }}>
                            <stat.icon sx={{ fontSize: { sm: 22, md: 28 } }} />
                          </Avatar>
                        )}
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                        {stat.trend === 'up' && <TrendingUpIcon sx={{ fontSize: { xs: 14, sm: 16 }, mr: 0.5 }} />}
                        {stat.trend === 'down' && <TrendingDownIcon sx={{ fontSize: { xs: 14, sm: 16 }, mr: 0.5 }} />}
                        <Typography variant="body2" sx={{ opacity: 0.85, fontSize: { xs: '0.6rem', sm: '0.7rem', md: '0.8rem' } }}>
                          {stat.sub}
                        </Typography>
                      </Box>
                    </>
                  )}
                </CardContent>
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: -20,
                    right: -20,
                    width: { xs: 60, sm: 80 },
                    height: { xs: 60, sm: 80 },
                    borderRadius: '50%',
                    bgcolor: 'rgba(255,255,255,0.1)',
                  }}
                />
              </Card>
            ))}
          </Box>

          {/* Revenue Chart + Payment Doughnut */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' },
              gap: { xs: 2, sm: 3 },
            }}
          >
            <SectionCard title={`Revenus (${months} derniers mois)`}>
              <Box sx={{ height: { xs: 220, sm: 280, md: 320 } }}>
                {isLoading ? <ChartSkeleton /> : <Bar data={revenueChartData} options={barOpts} />}
              </Box>
            </SectionCard>

            <SectionCard title="Statut des paiements">
              <Box sx={{ height: { xs: 220, sm: 280, md: 320 } }}>
                {isLoading ? <ChartSkeleton /> : <Doughnut data={paymentStatusData} options={pieOpts} />}
              </Box>
            </SectionCard>
          </Box>

          {/* Maintenance + Quick Stats */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
              gap: { xs: 2, sm: 3 },
            }}
          >
            {/* Maintenance Summary */}
            <SectionCard title="Résumé maintenance">
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: { xs: 1, sm: 1.5, md: 2 } }}>
                {[
                  { label: 'Soumises', value: maintenance.submitted || 0, color: '#f59e0b' },
                  { label: 'En cours', value: maintenance['in-progress'] || 0, color: '#3b82f6' },
                  { label: 'Terminées', value: maintenance.completed || 0, color: '#10b981' },
                  { label: 'Total', value: maintenance.total || 0, color: '#667eea' },
                ].map((item) => (
                  <Box
                    key={item.label}
                    sx={{ p: { xs: 1.5, sm: 2 }, bgcolor: alpha(item.color, 0.08), borderRadius: 2, textAlign: 'center' }}
                  >
                    <Typography fontWeight="bold" sx={{ color: item.color, fontSize: { xs: '1.5rem', sm: '2rem', md: '2.25rem' } }}>
                      {isLoading ? <Skeleton width={40} sx={{ mx: 'auto' }} /> : item.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                      {item.label}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </SectionCard>

            {/* Quick Stats */}
            <SectionCard title="Statistiques rapides">
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1, sm: 1.5 } }}>
                {[
                  { label: 'Bâtiments', value: stats.buildings || 0, icon: HomeIcon, color: '#667eea' },
                  { label: 'Loyer attendu', value: `$${(payments.expectedRent || 0).toLocaleString()}`, icon: ReceiptIcon, color: '#10b981' },
                  { label: 'Baux expirant (30j)', value: stats.expiringLeases || 0, icon: WarningIcon, color: '#f59e0b' },
                  { label: 'Dépenses ce mois', value: `$${(stats.monthlyExpenses || 0).toLocaleString()}`, icon: MoneyIcon, color: '#8b5cf6' },
                ].map((item) => (
                  <Box
                    key={item.label}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      p: { xs: 1.25, sm: 1.5 },
                      bgcolor: alpha(theme.palette.background.default, 0.6),
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 } }}>
                      <Avatar sx={{ bgcolor: alpha(item.color, 0.1), width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 } }}>
                        <item.icon sx={{ color: item.color, fontSize: { xs: 16, sm: 20 } }} />
                      </Avatar>
                      <Typography fontWeight={500} sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem' } }}>
                        {item.label}
                      </Typography>
                    </Box>
                    <Typography fontWeight="bold" sx={{ fontSize: { xs: '1rem', sm: '1.2rem' } }}>
                      {isLoading ? <Skeleton width={50} /> : item.value}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </SectionCard>
          </Box>
        </Box>
      )}

      {/* ==================== TAB 1 - Revenus ==================== */}
      {tabValue === 1 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
          {/* Revenue Summary Cards */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: { xs: 1.5, sm: 2 } }}>
            {[
              { label: 'Collecté', value: `$${(payments.collectedRent || 0).toLocaleString()}`, color: '#10b981' },
              { label: 'Attendu', value: `$${(payments.expectedRent || 0).toLocaleString()}`, color: '#3b82f6' },
              { label: 'Impayés', value: `$${(payments.outstandingRent || 0).toLocaleString()}`, color: '#f59e0b' },
              { label: 'Taux collecte', value: `${payments.collectionRate || 0}%`, color: '#667eea' },
            ].map((item) => (
              <Card key={item.label} elevation={0} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' }, mb: 0.5 }}>
                    {item.label}
                  </Typography>
                  <Typography fontWeight="bold" sx={{ color: item.color, fontSize: { xs: '1.1rem', sm: '1.4rem' } }}>
                    {isLoading ? <Skeleton width={60} /> : item.value}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>

          {/* Revenue Bar Chart */}
          <SectionCard title={`Évolution des revenus (${months} derniers mois)`}>
            <Box sx={{ height: { xs: 250, sm: 320, md: 380 } }}>
              {isLoading ? <ChartSkeleton height={350} /> : <Bar data={revenueChartData} options={barOpts} />}
            </Box>
          </SectionCard>

          {/* Payment Status + Detail Table */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: { xs: 2, sm: 3 } }}>
            <SectionCard title="Répartition des paiements">
              <Box sx={{ height: { xs: 220, sm: 280 } }}>
                {isLoading ? <ChartSkeleton /> : <Doughnut data={paymentStatusData} options={pieOpts} />}
              </Box>
            </SectionCard>

            <SectionCard title="Détails des paiements">
              <TableContainer>
                <Table size="small">
                  <TableBody>
                    {[
                      ['Paiements effectués', payments.paidCount || 0],
                      ['En attente / Retard', payments.pendingCount || 0],
                      ['Total attendu', `$${(payments.expectedRent || 0).toLocaleString()}`],
                      ['Total collecté', `$${(payments.collectedRent || 0).toLocaleString()}`],
                      ['Frais de retard', `$${(payments.lateFees || 0).toLocaleString()}`],
                      ['Solde impayé', `$${(payments.outstandingRent || 0).toLocaleString()}`],
                    ].map(([label, val]) => (
                      <TableRow key={label}>
                        <TableCell sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' }, borderBottom: '1px solid', borderColor: 'divider' }}>
                          {label}
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                          {isLoading ? <Skeleton width={60} /> : val}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </SectionCard>
          </Box>
        </Box>
      )}

      {/* ==================== TAB 2 - Occupation ==================== */}
      {tabValue === 2 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
          {/* Unit Status Pie + Stats */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: { xs: 2, sm: 3 } }}>
            <SectionCard title="Répartition des unités">
              <Box sx={{ height: { xs: 240, sm: 300 } }}>
                {isLoading ? <ChartSkeleton /> : <Pie data={unitStatusData} options={pieOpts} />}
              </Box>
            </SectionCard>

            <SectionCard title="Statistiques d'occupation">
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: { xs: 1, sm: 1.5 } }}>
                {[
                  { label: 'Total unités', value: units.total || 0, color: '#667eea' },
                  { label: 'Occupées', value: units.occupied || 0, color: '#10b981' },
                  { label: 'Vacantes', value: units.vacant || 0, color: '#ff9800' },
                  { label: 'Maintenance', value: units.maintenance || 0, color: '#9e9e9e' },
                ].map((item) => (
                  <Box
                    key={item.label}
                    sx={{ p: { xs: 1.5, sm: 2 }, bgcolor: alpha(item.color, 0.08), borderRadius: 2, textAlign: 'center' }}
                  >
                    <Typography fontWeight="bold" sx={{ color: item.color, fontSize: { xs: '1.5rem', sm: '2rem' } }}>
                      {isLoading ? <Skeleton width={40} sx={{ mx: 'auto' }} /> : item.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                      {item.label}
                    </Typography>
                  </Box>
                ))}
              </Box>

              {/* Occupancy Rate Bar */}
              <Box sx={{ mt: 2, p: { xs: 1.5, sm: 2 }, bgcolor: alpha('#667eea', 0.05), borderRadius: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" fontWeight={600} sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem' } }}>
                    Taux d&apos;occupation global
                  </Typography>
                  <Typography variant="body2" fontWeight="bold" sx={{ color: '#667eea', fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                    {stats.occupancyRate || 0}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={parseFloat(stats.occupancyRate) || 0}
                  sx={{
                    height: 10,
                    borderRadius: 5,
                    bgcolor: alpha('#667eea', 0.15),
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 5,
                      background: 'linear-gradient(90deg, #667eea, #764ba2)',
                    },
                  }}
                />
              </Box>
            </SectionCard>
          </Box>

          {/* Occupancy by Building */}
          <SectionCard title="Occupation par bâtiment">
            {isLoading ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="rounded" height={70} sx={{ borderRadius: 2 }} />
                ))}
              </Box>
            ) : occupancyChart && occupancyChart.length > 0 ? (
              isMobile ? (
                // Mobile: cards
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {occupancyChart.map((item, idx) => {
                    const rate = parseFloat(item.occupancyRate) || 0;
                    const clr = rate >= 80 ? '#10b981' : rate >= 50 ? '#f59e0b' : '#ef4444';
                    return (
                      <Box key={idx} sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Avatar sx={{ width: 32, height: 32, bgcolor: alpha(clr, 0.1), color: clr, fontSize: '0.75rem', fontWeight: 700 }}>
                              {item.building?.charAt(0) || 'B'}
                            </Avatar>
                            <Box>
                              <Typography fontWeight={600} sx={{ fontSize: '0.8rem' }}>{item.building}</Typography>
                              <Typography variant="caption" color="text.secondary">{item.occupied}/{item.total} unités</Typography>
                            </Box>
                          </Box>
                          <Chip label={`${item.occupancyRate}%`} size="small" sx={{ fontWeight: 700, bgcolor: alpha(clr, 0.1), color: clr, fontSize: '0.7rem' }} />
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={rate}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            bgcolor: alpha(clr, 0.12),
                            '& .MuiLinearProgress-bar': { borderRadius: 3, bgcolor: clr },
                          }}
                        />
                      </Box>
                    );
                  })}
                </Box>
              ) : (
                // Desktop: table
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600 }}>Bâtiment</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600 }}>Total</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600 }}>Occupé</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600 }}>Vacant</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600 }}>Maintenance</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600 }}>Taux</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {occupancyChart.map((item, idx) => {
                        const rate = parseFloat(item.occupancyRate) || 0;
                        const clr = rate >= 80 ? '#10b981' : rate >= 50 ? '#f59e0b' : '#ef4444';
                        return (
                          <TableRow key={idx}>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Avatar sx={{ width: 32, height: 32, bgcolor: alpha(clr, 0.1), color: clr, fontSize: '0.8rem', fontWeight: 700 }}>
                                  {item.building?.charAt(0)}
                                </Avatar>
                                <Typography fontWeight={500} sx={{ fontSize: '0.875rem' }}>{item.building}</Typography>
                              </Box>
                            </TableCell>
                            <TableCell align="center">{item.total}</TableCell>
                            <TableCell align="center">
                              <Chip label={item.occupied} size="small" sx={{ bgcolor: alpha('#10b981', 0.1), color: '#10b981', fontWeight: 600 }} />
                            </TableCell>
                            <TableCell align="center">
                              <Chip label={item.vacant} size="small" sx={{ bgcolor: alpha('#ff9800', 0.1), color: '#ff9800', fontWeight: 600 }} />
                            </TableCell>
                            <TableCell align="center">
                              <Chip label={item.maintenance} size="small" sx={{ bgcolor: alpha('#9e9e9e', 0.1), color: '#757575', fontWeight: 600 }} />
                            </TableCell>
                            <TableCell align="center">
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
                                <Box sx={{ width: 80 }}>
                                  <LinearProgress
                                    variant="determinate"
                                    value={rate}
                                    sx={{
                                      height: 8,
                                      borderRadius: 4,
                                      bgcolor: alpha(clr, 0.12),
                                      '& .MuiLinearProgress-bar': { borderRadius: 4, bgcolor: clr },
                                    }}
                                  />
                                </Box>
                                <Typography fontWeight={600} sx={{ color: clr, fontSize: '0.85rem', minWidth: 40 }}>
                                  {item.occupancyRate}%
                                </Typography>
                              </Box>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <HomeIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                <Typography color="text.secondary" sx={{ fontSize: { xs: '0.85rem', sm: '0.9rem' } }}>
                  Aucune donnée disponible
                </Typography>
              </Box>
            )}
          </SectionCard>
        </Box>
      )}

      {/* ==================== TAB 3 - Profit & Pertes ==================== */}
      {tabValue === 3 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
          {/* P&L Summary Cards */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: { xs: 1.5, sm: 2 } }}>
            {[
              { label: 'Revenus totaux', value: `$${(profitLoss?.totalRevenue || 0).toLocaleString()}`, color: '#10b981', icon: TrendingUpIcon },
              { label: 'Frais de retard', value: `$${(profitLoss?.totalLateFees || 0).toLocaleString()}`, color: '#f59e0b', icon: ReceiptIcon },
              { label: 'Dépenses totales', value: `$${(profitLoss?.totalExpenses || 0).toLocaleString()}`, color: '#ef4444', icon: TrendingDownIcon },
              { label: 'Bénéfice net', value: `$${(profitLoss?.netProfit || 0).toLocaleString()}`, color: (profitLoss?.netProfit || 0) >= 0 ? '#10b981' : '#ef4444', icon: AccountBalanceIcon },
            ].map((item) => (
              <Card key={item.label} elevation={0} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                    <item.icon sx={{ fontSize: { xs: 16, sm: 18 }, color: item.color }} />
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                      {item.label}
                    </Typography>
                  </Box>
                  <Typography fontWeight="bold" sx={{ color: item.color, fontSize: { xs: '1rem', sm: '1.3rem' } }}>
                    {isLoading ? <Skeleton width={70} /> : item.value}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>

          {/* Profit Margin Bar */}
          {profitLoss && (
            <SectionCard>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2, alignItems: { sm: 'center' } }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                    Marge bénéficiaire — {plYear}
                  </Typography>
                  <Typography fontWeight="bold" sx={{ fontSize: { xs: '1.5rem', sm: '2rem' }, color: profitLoss.netProfit >= 0 ? '#10b981' : '#ef4444' }}>
                    {profitLoss.profitMargin}%
                  </Typography>
                </Box>
                <Box sx={{ flex: 2 }}>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(Math.max(parseFloat(profitLoss.profitMargin) || 0, 0), 100)}
                    sx={{
                      height: 14,
                      borderRadius: 7,
                      bgcolor: alpha(profitLoss.netProfit >= 0 ? '#10b981' : '#ef4444', 0.12),
                      '& .MuiLinearProgress-bar': {
                        borderRadius: 7,
                        bgcolor: profitLoss.netProfit >= 0 ? '#10b981' : '#ef4444',
                      },
                    }}
                  />
                </Box>
              </Box>
            </SectionCard>
          )}

          {/* P&L Line Chart */}
          <SectionCard title={`Revenus vs Dépenses — ${plYear}`}>
            <Box sx={{ height: { xs: 250, sm: 320, md: 380 } }}>
              {isLoading ? (
                <ChartSkeleton height={350} />
              ) : plChartData ? (
                <Line data={plChartData} options={lineOpts} />
              ) : (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <Typography color="text.secondary">Aucune donnée pour {plYear}</Typography>
                </Box>
              )}
            </Box>
          </SectionCard>

          {/* P&L Breakdown Table */}
          {profitLoss && (
            <SectionCard title="Résumé financier">
              <TableContainer>
                <Table size="small">
                  <TableBody>
                    {[
                      { label: 'Revenus totaux (loyers)', value: `$${(profitLoss.totalRevenue || 0).toLocaleString()}`, color: '#10b981' },
                      { label: 'Frais de retard collectés', value: `$${(profitLoss.totalLateFees || 0).toLocaleString()}`, color: '#f59e0b' },
                      { label: 'Revenus bruts', value: `$${((profitLoss.totalRevenue || 0) + (profitLoss.totalLateFees || 0)).toLocaleString()}`, color: '#3b82f6', bold: true },
                      { label: 'Dépenses totales', value: `- $${(profitLoss.totalExpenses || 0).toLocaleString()}`, color: '#ef4444' },
                      { divider: true },
                      { label: 'Bénéfice net', value: `$${(profitLoss.netProfit || 0).toLocaleString()}`, color: profitLoss.netProfit >= 0 ? '#10b981' : '#ef4444', bold: true },
                      { label: 'Marge bénéficiaire', value: `${profitLoss.profitMargin}%`, color: '#667eea' },
                    ].map((row, idx) =>
                      row.divider ? (
                        <TableRow key={idx}>
                          <TableCell colSpan={2} sx={{ py: 0 }}><Divider /></TableCell>
                        </TableRow>
                      ) : (
                        <TableRow key={idx}>
                          <TableCell sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem' }, fontWeight: row.bold ? 700 : 400, borderBottom: '1px solid', borderColor: 'divider' }}>
                            {row.label}
                          </TableCell>
                          <TableCell align="right" sx={{ fontSize: { xs: '0.85rem', sm: '0.95rem' }, fontWeight: 600, color: row.color, borderBottom: '1px solid', borderColor: 'divider' }}>
                            {row.value}
                          </TableCell>
                        </TableRow>
                      )
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </SectionCard>
          )}
        </Box>
      )}

      {/* ==================== TAB 4 - Statistiques Unités ==================== */}
      {tabValue === 4 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
          {/* Unit Summary Cards */}
          {unitStats?.summary && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, 1fr)' }, gap: { xs: 1.5, sm: 2 } }}>
              {[
                { label: 'Total Unités', value: unitStats.summary.totalUnits, color: '#667eea' },
                { label: 'Occupées', value: unitStats.summary.occupied, color: '#10b981' },
                { label: 'Vacantes', value: unitStats.summary.vacant, color: '#ff9800' },
                { label: 'Taux collecte', value: `${unitStats.summary.avgCollectionRate}%`, color: '#3b82f6' },
              ].map((item) => (
                <Card key={item.label} elevation={0} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                  <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' }, mb: 0.5 }}>
                      {item.label}
                    </Typography>
                    <Typography fontWeight="bold" sx={{ color: item.color, fontSize: { xs: '1.1rem', sm: '1.4rem' } }}>
                      {isLoading ? <Skeleton width={60} /> : item.value}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}

          {/* Financial Summary */}
          {unitStats?.summary && (
            <SectionCard title="Résumé financier global">
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
                <Box sx={{ p: 2, bgcolor: alpha('#10b981', 0.08), borderRadius: 2, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>Loyer mensuel potentiel</Typography>
                  <Typography fontWeight="bold" sx={{ color: '#10b981', fontSize: '1.5rem' }}>
                    ${unitStats.summary.totalMonthlyRent?.toLocaleString() || 0}
                  </Typography>
                </Box>
                <Box sx={{ p: 2, bgcolor: alpha('#3b82f6', 0.08), borderRadius: 2, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>Total collecté</Typography>
                  <Typography fontWeight="bold" sx={{ color: '#3b82f6', fontSize: '1.5rem' }}>
                    ${unitStats.summary.totalCollected?.toLocaleString() || 0}
                  </Typography>
                </Box>
                <Box sx={{ p: 2, bgcolor: alpha('#f59e0b', 0.08), borderRadius: 2, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>Impayés totaux</Typography>
                  <Typography fontWeight="bold" sx={{ color: '#f59e0b', fontSize: '1.5rem' }}>
                    ${(unitStats.summary.totalDue - unitStats.summary.totalCollected)?.toLocaleString() || 0}
                  </Typography>
                </Box>
              </Box>
            </SectionCard>
          )}

          {/* Unit Details Table */}
          <SectionCard title="Détails par unité">
            {isLoading ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} variant="rounded" height={60} sx={{ borderRadius: 2 }} />
                ))}
              </Box>
            ) : unitStats?.units?.length > 0 ? (
              isMobile ? (
                // Mobile: cards
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {unitStats.units.map((unit) => {
                    const clr = unit.collectionRate >= 90 ? '#10b981' : unit.collectionRate >= 70 ? '#f59e0b' : '#ef4444';
                    return (
                      <Box key={unit._id} sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Box>
                            <Typography fontWeight={600} sx={{ fontSize: '0.9rem' }}>
                              Unité {unit.unitNumber}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {unit.buildingName} • {unit.type}
                            </Typography>
                          </Box>
                          <Chip 
                            label={unit.status === 'occupied' ? 'Occupé' : unit.status === 'vacant' ? 'Vacant' : 'Maint.'} 
                            size="small" 
                            sx={{ 
                              fontSize: '0.65rem', 
                              bgcolor: alpha(unit.status === 'occupied' ? '#10b981' : unit.status === 'vacant' ? '#ff9800' : '#9e9e9e', 0.1),
                              color: unit.status === 'occupied' ? '#10b981' : unit.status === 'vacant' ? '#ff9800' : '#757575'
                            }} 
                          />
                        </Box>
                        <Divider sx={{ my: 1 }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Box>
                            <Typography variant="caption" color="text.secondary">Loyer</Typography>
                            <Typography fontWeight={600} sx={{ fontSize: '0.85rem' }}>
                              ${unit.monthlyRentUSD || unit.rentAmountUSD || 0}
                            </Typography>
                          </Box>
                          <Box sx={{ textAlign: 'right' }}>
                            <Typography variant="caption" color="text.secondary">Collecte</Typography>
                            <Typography fontWeight={600} sx={{ fontSize: '0.85rem', color: clr }}>
                              {unit.collectionRate}%
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              ) : (
                // Desktop: table
                <TableContainer sx={{ maxHeight: 500 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Unité</TableCell>
                        <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Bâtiment</TableCell>
                        <TableCell sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Type</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Statut</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Loyer</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Collecté</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Solde</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Taux</TableCell>
                        <TableCell align="center" sx={{ fontWeight: 600, bgcolor: 'background.paper' }}>Maint.</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {unitStats.units.map((unit) => {
                        const clr = unit.collectionRate >= 90 ? '#10b981' : unit.collectionRate >= 70 ? '#f59e0b' : '#ef4444';
                        return (
                          <TableRow key={unit._id} hover>
                            <TableCell>
                              <Typography fontWeight={600} sx={{ fontSize: '0.85rem' }}>
                                {unit.unitNumber}
                              </Typography>
                            </TableCell>
                            <TableCell sx={{ fontSize: '0.85rem' }}>{unit.buildingName}</TableCell>
                            <TableCell sx={{ fontSize: '0.85rem' }}>{unit.type}</TableCell>
                            <TableCell align="center">
                              <Chip 
                                label={unit.status === 'occupied' ? 'Occupé' : unit.status === 'vacant' ? 'Vacant' : 'Maint.'} 
                                size="small" 
                                sx={{ 
                                  fontSize: '0.7rem',
                                  bgcolor: alpha(unit.status === 'occupied' ? '#10b981' : unit.status === 'vacant' ? '#ff9800' : '#9e9e9e', 0.1),
                                  color: unit.status === 'occupied' ? '#10b981' : unit.status === 'vacant' ? '#ff9800' : '#757575'
                                }} 
                              />
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
                              ${unit.monthlyRentUSD || unit.rentAmountUSD || 0}
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.85rem', color: '#10b981' }}>
                              ${unit.totalPaid?.toLocaleString() || 0}
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.85rem', color: unit.balance > 0 ? '#ef4444' : '#10b981' }}>
                              ${unit.balance?.toLocaleString() || 0}
                            </TableCell>
                            <TableCell align="center">
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                                <Box sx={{ width: 50 }}>
                                  <LinearProgress
                                    variant="determinate"
                                    value={Math.min(unit.collectionRate, 100)}
                                    sx={{
                                      height: 6,
                                      borderRadius: 3,
                                      bgcolor: alpha(clr, 0.12),
                                      '& .MuiLinearProgress-bar': { borderRadius: 3, bgcolor: clr },
                                    }}
                                  />
                                </Box>
                                <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: clr, minWidth: 35 }}>
                                  {unit.collectionRate}%
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell align="center">
                              <Chip 
                                label={unit.maintenanceCounts?.total || 0} 
                                size="small" 
                                sx={{ 
                                  fontSize: '0.7rem', 
                                  minWidth: 28,
                                  bgcolor: alpha('#9e9e9e', 0.1) 
                                }} 
                              />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <HomeIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                <Typography color="text.secondary" sx={{ fontSize: { xs: '0.85rem', sm: '0.9rem' } }}>
                  Aucune unité trouvée
                </Typography>
              </Box>
            )}
          </SectionCard>
        </Box>
      )}

      {/* Tab 5: Dépenses */}
      {tabValue === 5 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, md: 3 } }}>
          {/* Expense Summary Cards */}
          <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }}>
            <Grid size={{ xs: 6, sm: 6, md: 3 }}>
              <SectionCard elevation={0}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 1 }}>
                  <Avatar
                    sx={{
                      bgcolor: alpha('#f44336', 0.1),
                      width: { xs: 36, sm: 44 },
                      height: { xs: 36, sm: 44 },
                      mb: 1,
                    }}
                  >
                    <ExpenseIcon sx={{ color: '#f44336', fontSize: { xs: 18, sm: 22 } }} />
                  </Avatar>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                    Total Dépenses
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, fontSize: { xs: '1rem', sm: '1.25rem' }, color: '#f44336' }}>
                    {formatCurrency(expenses?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0)}
                  </Typography>
                </Box>
              </SectionCard>
            </Grid>
            <Grid size={{ xs: 6, sm: 6, md: 3 }}>
              <SectionCard elevation={0}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 1 }}>
                  <Avatar
                    sx={{
                      bgcolor: alpha('#ff9800', 0.1),
                      width: { xs: 36, sm: 44 },
                      height: { xs: 36, sm: 44 },
                      mb: 1,
                    }}
                  >
                    <ReceiptIcon sx={{ color: '#ff9800', fontSize: { xs: 18, sm: 22 } }} />
                  </Avatar>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                    Maintenance
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    {formatCurrency(expenses?.filter(e => e.type === 'maintenance').reduce((sum, e) => sum + (e.amount || 0), 0) || 0)}
                  </Typography>
                </Box>
              </SectionCard>
            </Grid>
            <Grid size={{ xs: 6, sm: 6, md: 3 }}>
              <SectionCard elevation={0}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 1 }}>
                  <Avatar
                    sx={{
                      bgcolor: alpha('#2196f3', 0.1),
                      width: { xs: 36, sm: 44 },
                      height: { xs: 36, sm: 44 },
                      mb: 1,
                    }}
                  >
                    <HomeIcon sx={{ color: '#2196f3', fontSize: { xs: 18, sm: 22 } }} />
                  </Avatar>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                    Services
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    {formatCurrency(expenses?.filter(e => ['utilities', 'management'].includes(e.type)).reduce((sum, e) => sum + (e.amount || 0), 0) || 0)}
                  </Typography>
                </Box>
              </SectionCard>
            </Grid>
            <Grid size={{ xs: 6, sm: 6, md: 3 }}>
              <SectionCard elevation={0}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 1 }}>
                  <Avatar
                    sx={{
                      bgcolor: alpha('#4caf50', 0.1),
                      width: { xs: 36, sm: 44 },
                      height: { xs: 36, sm: 44 },
                      mb: 1,
                    }}
                  >
                    <PeopleIcon sx={{ color: '#4caf50', fontSize: { xs: 18, sm: 22 } }} />
                  </Avatar>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                    Nombre
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, fontSize: { xs: '1rem', sm: '1.25rem' } }}>
                    {expenses?.length || 0}
                  </Typography>
                </Box>
              </SectionCard>
            </Grid>
          </Grid>

          {/* Expense by Type Chart */}
          <SectionCard elevation={0}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, fontSize: { xs: '0.9rem', sm: '1rem' } }}>
              Répartition par Type
            </Typography>
            {expenses && expenses.length > 0 ? (
              <Box sx={{ height: { xs: 250, sm: 300 } }}>
                <Doughnut
                  data={{
                    labels: ['Maintenance', 'Utilitaires', 'Taxes', 'Assurance', 'Gestion', 'Remb. Dépôt', 'Autre'],
                    datasets: [
                      {
                        data: [
                          expenses.filter(e => e.type === 'maintenance').reduce((sum, e) => sum + (e.amount || 0), 0),
                          expenses.filter(e => e.type === 'utilities').reduce((sum, e) => sum + (e.amount || 0), 0),
                          expenses.filter(e => e.type === 'taxes').reduce((sum, e) => sum + (e.amount || 0), 0),
                          expenses.filter(e => e.type === 'insurance').reduce((sum, e) => sum + (e.amount || 0), 0),
                          expenses.filter(e => e.type === 'management').reduce((sum, e) => sum + (e.amount || 0), 0),
                          expenses.filter(e => e.type === 'deposit_refund').reduce((sum, e) => sum + (e.amount || 0), 0),
                          expenses.filter(e => e.type === 'other').reduce((sum, e) => sum + (e.amount || 0), 0),
                        ],
                        backgroundColor: ['#f44336', '#ff9800', '#9c27b0', '#2196f3', '#4caf50', '#f97316', '#607d8b'],
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: 'right', labels: { font: { size: 11 } } },
                    },
                  }}
                />
              </Box>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <ExpenseIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                <Typography color="text.secondary">Aucune dépense trouvée</Typography>
              </Box>
            )}
          </SectionCard>

          {/* Expense List */}
          <SectionCard elevation={0}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, fontSize: { xs: '0.9rem', sm: '1rem' } }}>
              Dernières Dépenses
            </Typography>
            {expenses && expenses.length > 0 ? (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Immeuble</TableCell>
                      <TableCell sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Description</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>Montant</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {expenses.slice(0, 20).map((expense) => {
                      const typeLabels = {
                        maintenance: 'Maintenance',
                        utilities: 'Utilitaires',
                        taxes: 'Taxes',
                        insurance: 'Assurance',
                        management: 'Gestion',
                        deposit_refund: 'Remb. Dépôt',
                        repair: 'Réparation',
                        cleaning: 'Nettoyage',
                        security: 'Sécurité',
                        electricity: 'Électricité',
                        water: 'Eau',
                        tax: 'Taxes',
                        other: 'Autre',
                      };
                      return (
                        <TableRow key={expense._id} hover>
                          <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                            {new Date(expense.date).toLocaleDateString('fr-FR')}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={typeLabels[expense.type] || expense.type}
                              size="small"
                              sx={{ fontSize: '0.65rem' }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                            {expense.buildingId?.name || '-'}
                          </TableCell>
                          <TableCell sx={{ fontSize: { xs: '0.7rem', sm: '0.75rem' }, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {expense.description || '-'}
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600, fontSize: { xs: '0.7rem', sm: '0.75rem' }, color: '#f44336' }}>
                            {formatCurrency(expense.amount)}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <ExpenseIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                <Typography color="text.secondary">Aucune dépense trouvée</Typography>
              </Box>
            )}
          </SectionCard>
        </Box>
      )}
    </Box>
  );
};

export default Reports;
