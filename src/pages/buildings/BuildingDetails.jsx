import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Paper,
  Button,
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
  ImageList,
  ImageListItem,
  useTheme,
  useMediaQuery,
  alpha,
  Avatar,
  Tooltip,
  Badge,
  CircularProgress,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocationOn as LocationIcon,
  Business as BusinessIcon,
  Apartment as ApartmentIcon,
  AttachMoney as AttachMoneyIcon,
  Person as PersonIcon,
  Description as DescriptionIcon,
  Payment as PaymentIcon,
  Build as BuildIcon,
  Folder as FolderIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  OpenInNew as OpenInNewIcon,
  Dashboard as DashboardIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  People as PeopleIcon,
  AccountBalance as AccountBalanceIcon,
  HomeWork as HomeWorkIcon,
  EventAvailable as EventAvailableIcon,
  Refresh as RefreshIcon,
  PictureAsPdf as PdfIcon,
  TableChart as ExcelIcon,
} from '@mui/icons-material';
import { fetchBuildingById, fetchBuildingDashboard, deleteBuilding } from '../../redux/slices/buildingSlice';
import { tenantService, leaseService, paymentService, maintenanceService, documentService } from '../../services/api';
import Loader from '../../components/common/Loader';
import ConfirmModal from '../../components/common/ConfirmModal';
import { usePermissions } from '../../hooks/usePermissions';

const BuildingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentBuilding, isLoading, dashboard, dashboardLoading } = useSelector((state) => state.buildings);
  const { can } = usePermissions();
  const [tabValue, setTabValue] = useState(0);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Related data states
  const [tenants, setTenants] = useState([]);
  const [leases, setLeases] = useState([]);
  const [payments, setPayments] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loadingTab, setLoadingTab] = useState(false);
  const [tabCounts, setTabCounts] = useState({ tenants: null, leases: null, payments: null, maintenance: null, documents: null });
  const [exporting, setExporting] = useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  useEffect(() => {
    if (id) {
      dispatch(fetchBuildingById(id));
      dispatch(fetchBuildingDashboard(id));
    }
  }, [dispatch, id]);

  // Pre-fetch counts for all dynamic tabs
  useEffect(() => {
    if (!id) return;
    const fetchCounts = async () => {
      try {
        const [tenantsRes, leasesRes, paymentsRes, maintenanceRes, documentsRes] = await Promise.all([
          tenantService.getAll({ buildingId: id, limit: 1 }),
          leaseService.getAll({ buildingId: id, limit: 1 }),
          paymentService.getAll({ buildingId: id, limit: 1 }),
          maintenanceService.getAll({ buildingId: id, limit: 1 }),
          documentService.getAll({ ownerType: 'building', ownerId: id, limit: 1 }),
        ]);
        setTabCounts({
          tenants: tenantsRes.data?.total ?? tenantsRes.data?.count ?? 0,
          leases: leasesRes.data?.total ?? leasesRes.data?.count ?? 0,
          payments: paymentsRes.data?.total ?? paymentsRes.data?.count ?? 0,
          maintenance: maintenanceRes.data?.total ?? maintenanceRes.data?.count ?? 0,
          documents: documentsRes.data?.total ?? documentsRes.data?.count ?? 0,
        });
      } catch (err) {
        console.error('Error fetching tab counts:', err);
      }
    };
    fetchCounts();
  }, [id]);

  // Fetch related data when tab changes
  const fetchTabData = useCallback(async (tab) => {
    if (!id) return;
    setLoadingTab(true);
    try {
      switch (tab) {
        case 4: {
          const res = await tenantService.getAll({ buildingId: id, limit: 100 });
          setTenants(res.data?.data || []);
          break;
        }
        case 5: {
          const res = await leaseService.getAll({ buildingId: id, limit: 100 });
          setLeases(res.data?.data || []);
          break;
        }
        case 6: {
          const res = await paymentService.getAll({ buildingId: id, limit: 50 });
          setPayments(res.data?.data || []);
          break;
        }
        case 7: {
          const res = await maintenanceService.getAll({ buildingId: id, limit: 50 });
          setMaintenance(res.data?.data || []);
          break;
        }
        case 8: {
          const res = await documentService.getAll({ ownerType: 'building', ownerId: id, limit: 50 });
          setDocuments(res.data?.data || []);
          break;
        }
        default:
          break;
      }
    } catch (err) {
      console.error('Error fetching tab data:', err);
    } finally {
      setLoadingTab(false);
    }
  }, [id]);

  useEffect(() => {
    if (tabValue >= 4) {
      fetchTabData(tabValue);
    }
  }, [tabValue, fetchTabData]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleEdit = () => {
    navigate('/buildings', { state: { editBuilding: currentBuilding } });
  };

  const handleDelete = () => {
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await dispatch(deleteBuilding(id));
      setDeleteModalOpen(false);
      navigate('/buildings');
    } finally {
      setDeleting(false);
    }
  };

  // Export building payments
  const handleExportPayments = async (format) => {
    if (!id) return;
    setExporting(true);
    try {
      const endpoint = format === 'pdf' 
        ? `/payments/building/${id}/export/pdf`
        : `/payments/building/${id}/export/excel`;
      
      const response = await paymentService.exportBuildingPayments(id, format);
      
      // Create blob and download
      const blob = new Blob([response.data], { 
        type: format === 'pdf' 
          ? 'application/pdf' 
          : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `paiements_${building?.name?.replace(/\s+/g, '_') || 'batiment'}_${new Date().toISOString().split('T')[0]}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setExporting(false);
    }
  };

  if (isLoading) {
    return <Loader message="Chargement des détails du bâtiment..." />;
  }

  if (!currentBuilding) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Bâtiment non trouvé</Typography>
        <Button onClick={() => navigate('/buildings')} sx={{ mt: 2 }}>Retour</Button>
      </Box>
    );
  }

  const building = currentBuilding;

  // --- Helpers ---
  const getStatusChip = (status, map) => {
    const conf = map[status] || { label: status, color: 'default' };
    return <Chip label={conf.label} size="small" color={conf.color} sx={{ fontWeight: 600, height: 22, fontSize: '0.72rem' }} />;
  };

  const leaseStatusMap = {
    active: { label: 'Actif', color: 'success' },
    pending: { label: 'En attente', color: 'warning' },
    ended: { label: 'Terminé', color: 'default' },
    terminated: { label: 'Résilié', color: 'error' },
    renewed: { label: 'Renouvelé', color: 'info' },
  };

  const paymentStatusMap = {
    paid: { label: 'Payé', color: 'success' },
    pending: { label: 'En attente', color: 'warning' },
    overdue: { label: 'En retard', color: 'error' },
    partial: { label: 'Partiel', color: 'info' },
    cancelled: { label: 'Annulé', color: 'default' },
  };

  const maintenanceStatusMap = {
    submitted: { label: 'Soumise', color: 'warning' },
    'in-progress': { label: 'En cours', color: 'info' },
    completed: { label: 'Terminée', color: 'success' },
    cancelled: { label: 'Annulée', color: 'default' },
    'on-hold': { label: 'En attente', color: 'secondary' },
  };

  const priorityMap = {
    low: { label: 'Basse', color: 'success' },
    medium: { label: 'Moyenne', color: 'warning' },
    high: { label: 'Haute', color: 'error' },
    urgent: { label: 'Urgente', color: 'error' },
  };

  const unitStatusMap = {
    occupied: { label: 'Occupé', color: 'success' },
    vacant: { label: 'Libre', color: 'default' },
    maintenance: { label: 'Maint.', color: 'warning' },
  };

  const TabLoading = () => (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 6 }}>
      <CircularProgress size={32} />
      <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>Chargement...</Typography>
    </Box>
  );

  const EmptyTab = ({ icon: Icon, message, actionLabel, actionPath }) => (
    <Box sx={{ textAlign: 'center', py: 6 }}>
      <Icon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
      <Typography variant="body2" color="text.secondary">{message}</Typography>
      {actionPath && (
        <Button size="small" sx={{ mt: 1 }} onClick={() => navigate(actionPath)}>
          {actionLabel || 'Voir tout'}
        </Button>
      )}
    </Box>
  );

  const ClickableCard = ({ children, onClick, sx: sxProp = {} }) => (
    <Card
      onClick={onClick}
      sx={{
        cursor: 'pointer',
        border: '1px solid ' + alpha(theme.palette.divider, 0.12),
        borderRadius: 2,
        transition: 'all 0.2s ease',
        '&:hover': {
          borderColor: alpha(theme.palette.primary.main, 0.4),
          boxShadow: '0 4px 12px ' + alpha(theme.palette.primary.main, 0.12),
          transform: 'translateY(-1px)',
        },
        ...sxProp,
      }}
    >
      {children}
    </Card>
  );

  const tabLabels = [
    { label: isMobile ? 'Dash' : 'Tableau de bord' },
    { label: isMobile ? 'Info' : 'Informations' },
    { label: 'Unités', count: building.units?.length || 0 },
    { label: 'Photos', count: building.images?.length || 0 },
    { label: isMobile ? 'Locat.' : 'Locataires', count: tenants.length || tabCounts.tenants || 0 },
    { label: 'Contrats', count: leases.length || tabCounts.leases || 0 },
    { label: isMobile ? 'Paie.' : 'Paiements', count: payments.length || tabCounts.payments || 0 },
    { label: isMobile ? 'Maint.' : 'Maintenance', count: maintenance.length || tabCounts.maintenance || 0 },
    { label: 'Docs', count: documents.length || tabCounts.documents || 0 },
  ];

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      {/* Header */}
      <Box sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between',
        alignItems: { xs: 'stretch', sm: 'center' },
        mb: 3,
        gap: { xs: 2, sm: 0 },
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton onClick={() => navigate('/buildings')} sx={{ p: { xs: 0.5, sm: 1 } }}>
            <ArrowBackIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
          </IconButton>
          <Typography
            variant="h4"
            fontWeight="bold"
            sx={{
              fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' },
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}
          >
            {building.name}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, flexDirection: { xs: 'column', sm: 'row' }, width: { xs: '100%', sm: 'auto' } }}>
          {can.editBuilding && (
            <Button
              variant="contained"
              startIcon={!isMobile && <EditIcon />}
              onClick={handleEdit}
              fullWidth={isMobile}
            >
              Modifier
            </Button>
          )}
          {can.deleteBuilding && (
            <Button
              variant="outlined"
              color="error"
              startIcon={!isMobile && <DeleteIcon />}
              onClick={handleDelete}
              fullWidth={isMobile}
            >
              Supprimer
            </Button>
          )}
        </Box>
      </Box>

      {/* Info Cards */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
        gap: { xs: 1.5, sm: 2 },
        mb: 3,
      }}>
        <Card>
          <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 } }}>
                <BusinessIcon color="primary" sx={{ fontSize: { xs: 16, sm: 20 } }} />
              </Avatar>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Type</Typography>
            </Box>
            <Typography variant="h6" fontWeight="bold" sx={{ fontSize: { xs: '0.9rem', sm: '1.1rem' } }}>
              {building.type === 'apartment' ? 'Appartement' : building.type === 'commercial' ? 'Commercial' : 'Mixte'}
            </Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1), width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 } }}>
                <ApartmentIcon color="success" sx={{ fontSize: { xs: 16, sm: 20 } }} />
              </Avatar>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Unités</Typography>
            </Box>
            <Typography variant="h6" fontWeight="bold" sx={{ fontSize: { xs: '0.9rem', sm: '1.1rem' } }}>
              {building.numberOfUnits || building.units?.length || 0}
            </Typography>
            {building.unitCounts && (
              <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                <Chip label={String(building.unitCounts.occupied || 0) + ' Occ.'} size="small" color="success" sx={{ height: 18, fontSize: '0.6rem' }} />
                <Chip label={String(building.unitCounts.vacant || 0) + ' Lib.'} size="small" sx={{ height: 18, fontSize: '0.6rem' }} />
              </Box>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1), width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 } }}>
                <LocationIcon color="warning" sx={{ fontSize: { xs: 16, sm: 20 } }} />
              </Avatar>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Localisation</Typography>
            </Box>
            <Typography variant="body1" fontWeight="bold" sx={{ fontSize: { xs: '0.8rem', sm: '0.95rem' } }}>
              {building.city}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
              {building.commune}, {building.province}
            </Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 } }}>
                <PersonIcon color="info" sx={{ fontSize: { xs: 16, sm: 20 } }} />
              </Avatar>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>Propriétaire</Typography>
            </Box>
            <Typography variant="body1" fontWeight="bold" sx={{ fontSize: { xs: '0.8rem', sm: '0.95rem' }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {building.ownerId?.companyName || 'Non spécifié'}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Tabs */}
      <Paper sx={{ mb: 3, borderRadius: 2 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          sx={{
            '& .MuiTab-root': {
              fontSize: { xs: '0.7rem', sm: '0.8rem' },
              minHeight: { xs: 40, sm: 48 },
              px: { xs: 1, sm: 1.5 },
              minWidth: { xs: 'auto', sm: 80 },
            },
          }}
        >
          {tabLabels.map((t, i) => (
            <Tab
              key={i}
              label={
                t.count !== undefined ? (
                  <Badge badgeContent={t.count} color="primary" max={99}
                    sx={{ '& .MuiBadge-badge': { fontSize: '0.6rem', height: 16, minWidth: 16 } }}>
                    <span style={{ paddingRight: 8 }}>{t.label}</span>
                  </Badge>
                ) : t.label
              }
            />
          ))}
        </Tabs>
      </Paper>

      {/* ==================== TAB 0 - Tableau de bord ==================== */}
      {tabValue === 0 && (
        <Box>
          {dashboardLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress />
            </Box>
          ) : dashboard ? (
            <>
              {/* Summary Cards Row */}
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
                gap: { xs: 1.5, sm: 2 },
                mb: 3,
              }}>
                {/* Occupancy Rate */}
                <Card sx={{ border: '1px solid ' + alpha(theme.palette.success.main, 0.2), borderRadius: 2 }}>
                  <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, mb: 1 }}>
                      <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1), width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 } }}>
                        <HomeWorkIcon color="success" sx={{ fontSize: { xs: 18, sm: 24 } }} />
                      </Avatar>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>Taux d'occupation</Typography>
                    </Box>
                    <Typography variant="h4" fontWeight="bold" color="success.main" sx={{ fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>
                      {dashboard.unitSummary?.occupancyRate || 0}%
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                      {dashboard.unitSummary?.occupied || 0}/{dashboard.unitSummary?.total || 0} unités occupées
                    </Typography>
                  </CardContent>
                </Card>

                {/* This Month Revenue */}
                <Card sx={{ border: '1px solid ' + alpha(theme.palette.primary.main, 0.2), borderRadius: 2 }}>
                  <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, mb: 1 }}>
                      <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 } }}>
                        <AccountBalanceIcon color="primary" sx={{ fontSize: { xs: 18, sm: 24 } }} />
                      </Avatar>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>Revenu ce mois</Typography>
                    </Box>
                    <Typography variant="h4" fontWeight="bold" sx={{ fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>
                      ${dashboard.financialSummary?.thisMonthRevenue?.toLocaleString() || 0}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      {dashboard.financialSummary?.revenueChange >= 0 ? (
                        <TrendingUpIcon sx={{ fontSize: { xs: 14, sm: 16 }, color: 'success.main' }} />
                      ) : (
                        <TrendingDownIcon sx={{ fontSize: { xs: 14, sm: 16 }, color: 'error.main' }} />
                      )}
                      <Typography
                        variant="caption"
                        color={dashboard.financialSummary?.revenueChange >= 0 ? 'success.main' : 'error.main'}
                        sx={{ fontSize: { xs: '0.6rem', sm: '0.75rem' } }}
                      >
                        {dashboard.financialSummary?.revenueChange >= 0 ? '+' : ''}{dashboard.financialSummary?.revenueChange || 0}% vs mois dernier
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>

                {/* Active Tenants */}
                <Card sx={{ border: '1px solid ' + alpha(theme.palette.info.main, 0.2), borderRadius: 2 }}>
                  <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, mb: 1 }}>
                      <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 } }}>
                        <PeopleIcon color="info" sx={{ fontSize: { xs: 18, sm: 24 } }} />
                      </Avatar>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>Locataires actifs</Typography>
                    </Box>
                    <Typography variant="h4" fontWeight="bold" sx={{ fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>
                      {dashboard.tenantSummary?.total || 0}
                    </Typography>
                    {dashboard.tenantSummary?.expiringIn90Days > 0 && (
                      <Chip
                        icon={<ScheduleIcon sx={{ fontSize: { xs: 12, sm: 14 } }} />}
                        label={isMobile ? `${dashboard.tenantSummary.expiringIn90Days} expire(nt)` : `${dashboard.tenantSummary.expiringIn90Days} contrat(s) expire(nt) bientôt`}
                        size="small"
                        color="warning"
                        sx={{ height: { xs: 20, sm: 22 }, fontSize: { xs: '0.6rem', sm: '0.65rem' }, mt: 0.5 }}
                      />
                    )}
                  </CardContent>
                </Card>

                {/* Pending Payments */}
                <Card sx={{ border: '1px solid ' + alpha(theme.palette.warning.main, 0.2), borderRadius: 2 }}>
                  <CardContent sx={{ p: { xs: 1.5, sm: 2 }, '&:last-child': { pb: { xs: 1.5, sm: 2 } } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, mb: 1 }}>
                      <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1), width: { xs: 32, sm: 40 }, height: { xs: 32, sm: 40 } }}>
                        <PaymentIcon color="warning" sx={{ fontSize: { xs: 18, sm: 24 } }} />
                      </Avatar>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>Paiements en attente</Typography>
                    </Box>
                    <Typography variant="h4" fontWeight="bold" color="warning.main" sx={{ fontSize: { xs: '1.5rem', sm: '2.125rem' } }}>
                      {dashboard.financialSummary?.pendingCount || 0}
                    </Typography>
                    {dashboard.financialSummary?.lateCount > 0 && (
                      <Chip
                        icon={<WarningIcon sx={{ fontSize: { xs: 12, sm: 14 } }} />}
                        label={`${dashboard.financialSummary.lateCount} en retard`}
                        size="small"
                        color="error"
                        sx={{ height: { xs: 20, sm: 22 }, fontSize: { xs: '0.6rem', sm: '0.65rem' }, mt: 0.5 }}
                      />
                    )}
                  </CardContent>
                </Card>
              </Box>

              {/* Two Column Layout - Financial + Maintenance */}
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
                gap: { xs: 1.5, sm: 2 },
                mb: 3,
              }}>
                {/* Financial Overview */}
                <Paper sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2 }}>
                  <Typography variant="h6" fontWeight="bold" sx={{ mb: { xs: 1.5, sm: 2 }, display: 'flex', alignItems: 'center', gap: 1, fontSize: { xs: '0.95rem', sm: '1.25rem' } }}>
                    <AccountBalanceIcon color="primary" sx={{ fontSize: { xs: 20, sm: 24 } }} /> Aperçu financier
                  </Typography>
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: { xs: 1, sm: 2 }, mb: 2 }}>
                    <Box sx={{ p: { xs: 1, sm: 1.5 }, bgcolor: alpha(theme.palette.success.main, 0.08), borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>Total perçu</Typography>
                      <Typography variant="h6" fontWeight="bold" color="success.main" sx={{ fontSize: { xs: '0.9rem', sm: '1.25rem' } }}>
                        ${dashboard.financialSummary?.totalRentPaid?.toLocaleString() || 0}
                      </Typography>
                    </Box>
                    <Box sx={{ p: { xs: 1, sm: 1.5 }, bgcolor: alpha(theme.palette.warning.main, 0.08), borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>Solde dû</Typography>
                      <Typography variant="h6" fontWeight="bold" color="warning.main" sx={{ fontSize: { xs: '0.9rem', sm: '1.25rem' } }}>
                        ${dashboard.financialSummary?.balance?.toLocaleString() || 0}
                      </Typography>
                    </Box>
                    <Box sx={{ p: { xs: 1, sm: 1.5 }, bgcolor: alpha(theme.palette.info.main, 0.08), borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>Loyer mensuel</Typography>
                      <Typography variant="h6" fontWeight="bold" color="info.main" sx={{ fontSize: { xs: '0.9rem', sm: '1.25rem' } }}>
                        ${dashboard.expectedMonthlyRent?.USD?.toLocaleString() || 0}
                      </Typography>
                    </Box>
                    <Box sx={{ p: { xs: 1, sm: 1.5 }, bgcolor: alpha(theme.palette.primary.main, 0.08), borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>Dépôts</Typography>
                      <Typography variant="h6" fontWeight="bold" sx={{ fontSize: { xs: '0.9rem', sm: '1.25rem' } }}>
                        ${dashboard.financialSummary?.totalDepositsCollected?.toLocaleString() || 0}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Revenue Trend */}
                  {dashboard.revenueTrend?.length > 0 && (
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                        Tendance des revenus (6 derniers mois)
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'flex-end', height: 80 }}>
                        {dashboard.revenueTrend.map((m, i) => {
                          const maxRev = Math.max(...dashboard.revenueTrend.map(t => t.revenue), 1);
                          const heightPct = (m.revenue / maxRev) * 100;
                          return (
                            <Tooltip key={i} title={`${m.label}: $${m.revenue.toLocaleString()}`}>
                              <Box
                                sx={{
                                  flex: 1,
                                  bgcolor: alpha(theme.palette.primary.main, 0.7),
                                  borderRadius: 1,
                                  height: `${Math.max(heightPct, 5)}%`,
                                  minHeight: 4,
                                  transition: 'height 0.3s',
                                  cursor: 'pointer',
                                  '&:hover': { bgcolor: theme.palette.primary.main },
                                }}
                              />
                            </Tooltip>
                          );
                        })}
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                        {dashboard.revenueTrend.map((m, i) => (
                          <Typography key={i} variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem' }}>
                            {m.label}
                          </Typography>
                        ))}
                      </Box>
                    </Box>
                  )}
                </Paper>

                {/* Maintenance Overview */}
                <Paper sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2 }}>
                  <Typography variant="h6" fontWeight="bold" sx={{ mb: { xs: 1.5, sm: 2 }, display: 'flex', alignItems: 'center', gap: 1, fontSize: { xs: '0.95rem', sm: '1.25rem' } }}>
                    <BuildIcon color="warning" sx={{ fontSize: { xs: 20, sm: 24 } }} /> Maintenance
                  </Typography>
                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: { xs: 1, sm: 2 }, mb: 2 }}>
                    <Box sx={{ p: { xs: 1, sm: 1.5 }, bgcolor: alpha(theme.palette.warning.main, 0.08), borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>Ouvertes</Typography>
                      <Typography variant="h6" fontWeight="bold" color="warning.main" sx={{ fontSize: { xs: '0.9rem', sm: '1.25rem' } }}>
                        {dashboard.maintenanceSummary?.open || 0}
                      </Typography>
                    </Box>
                    <Box sx={{ p: { xs: 1, sm: 1.5 }, bgcolor: alpha(theme.palette.error.main, 0.08), borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>Urgentes</Typography>
                      <Typography variant="h6" fontWeight="bold" color="error.main" sx={{ fontSize: { xs: '0.9rem', sm: '1.25rem' } }}>
                        {dashboard.maintenanceSummary?.urgent || 0}
                      </Typography>
                    </Box>
                    <Box sx={{ p: { xs: 1, sm: 1.5 }, bgcolor: alpha(theme.palette.info.main, 0.08), borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>En cours</Typography>
                      <Typography variant="h6" fontWeight="bold" color="info.main" sx={{ fontSize: { xs: '0.9rem', sm: '1.25rem' } }}>
                        {dashboard.maintenanceSummary?.inProgress || 0}
                      </Typography>
                    </Box>
                    <Box sx={{ p: { xs: 1, sm: 1.5 }, bgcolor: alpha(theme.palette.success.main, 0.08), borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>Terminées</Typography>
                      <Typography variant="h6" fontWeight="bold" color="success.main" sx={{ fontSize: { xs: '0.9rem', sm: '1.25rem' } }}>
                        {dashboard.maintenanceSummary?.completed || 0}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Recent Maintenance */}
                  {dashboard.recentMaintenance?.length > 0 ? (
                    <Box>
                      <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                        Dernières demandes
                      </Typography>
                      {dashboard.recentMaintenance.slice(0, 3).map((m, i) => (
                        <Box
                          key={i}
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            py: 1,
                            borderBottom: i < 2 ? '1px solid ' + theme.palette.divider : 'none',
                          }}
                        >
                          <Box>
                            <Typography variant="body2" fontWeight="medium" sx={{ fontSize: '0.85rem' }}>
                              {m.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {m.unit ? `Unité ${m.unit}` : ''} {m.tenant ? `• ${m.tenant}` : ''}
                            </Typography>
                          </Box>
                          {getStatusChip(m.status, maintenanceStatusMap)}
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                      Aucune demande récente
                    </Typography>
                  )}
                </Paper>
              </Box>

              {/* Unit Status Breakdown + Recent Payments */}
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', lg: '1fr 2fr' },
                gap: { xs: 1.5, sm: 2 },
              }}>
                {/* Unit Status */}
                <Paper sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2 }}>
                  <Typography variant="h6" fontWeight="bold" sx={{ mb: { xs: 1.5, sm: 2 }, display: 'flex', alignItems: 'center', gap: 1, fontSize: { xs: '0.95rem', sm: '1.25rem' } }}>
                    <ApartmentIcon color="primary" sx={{ fontSize: { xs: 20, sm: 24 } }} /> Statut des unités
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1, sm: 1.5 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: { xs: 10, sm: 12 }, height: { xs: 10, sm: 12 }, borderRadius: '50%', bgcolor: 'success.main' }} />
                        <Typography variant="body2" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>Occupées</Typography>
                      </Box>
                      <Typography variant="body2" fontWeight="bold" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>{dashboard.unitSummary?.occupied || 0}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: { xs: 10, sm: 12 }, height: { xs: 10, sm: 12 }, borderRadius: '50%', bgcolor: 'grey.400' }} />
                        <Typography variant="body2" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>Vacantes</Typography>
                      </Box>
                      <Typography variant="body2" fontWeight="bold" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>{dashboard.unitSummary?.vacant || 0}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: { xs: 10, sm: 12 }, height: { xs: 10, sm: 12 }, borderRadius: '50%', bgcolor: 'warning.main' }} />
                        <Typography variant="body2" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>En maintenance</Typography>
                      </Box>
                      <Typography variant="body2" fontWeight="bold" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>{dashboard.unitSummary?.maintenance || 0}</Typography>
                    </Box>
                  </Box>
                </Paper>

                {/* Recent Payments */}
                <Paper sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2 }}>
                  <Typography variant="h6" fontWeight="bold" sx={{ mb: { xs: 1.5, sm: 2 }, display: 'flex', alignItems: 'center', gap: 1, fontSize: { xs: '0.95rem', sm: '1.25rem' } }}>
                    <PaymentIcon color="success" sx={{ fontSize: { xs: 20, sm: 24 } }} /> Paiements récents
                  </Typography>
                  {dashboard.recentPayments?.length > 0 ? (
                    isMobile ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {dashboard.recentPayments.slice(0, 5).map((p, i) => (
                          <Box
                            key={i}
                            sx={{
                              p: 1.5,
                              borderRadius: 2,
                              border: '1px solid ' + alpha(theme.palette.divider, 0.12),
                              bgcolor: alpha(theme.palette.background.default, 0.5),
                            }}
                          >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                              <Typography variant="body2" fontWeight="bold" sx={{ fontSize: '0.85rem' }}>
                                {p.tenant || '-'}
                              </Typography>
                              {getStatusChip(p.status, paymentStatusMap)}
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography variant="caption" color="text.secondary">
                                {p.month} {p.year}
                              </Typography>
                              <Typography variant="body2" fontWeight="bold" color="success.main">
                                {p.paymentCurrency === 'CDF' ? `${p.amountPaid?.toLocaleString()} FC` : `$${p.amountPaid?.toLocaleString()}`}
                              </Typography>
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <TableContainer>
                        <Table size="small">
                          <TableHead>
                            <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                              <TableCell><strong>Locataire</strong></TableCell>
                              <TableCell><strong>Période</strong></TableCell>
                              <TableCell><strong>Montant</strong></TableCell>
                              <TableCell><strong>Statut</strong></TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {dashboard.recentPayments.slice(0, 5).map((p, i) => (
                              <TableRow key={i} hover>
                                <TableCell>
                                  <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                                    {p.tenant || '-'}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                                    {p.month} {p.year}
                                  </Typography>
                                </TableCell>
                                <TableCell>
                                  <Typography variant="body2" fontWeight="bold" sx={{ fontSize: '0.85rem' }}>
                                    {p.paymentCurrency === 'CDF' ? `${p.amountPaid?.toLocaleString()} FC` : `$${p.amountPaid?.toLocaleString()}`}
                                  </Typography>
                                </TableCell>
                                <TableCell>{getStatusChip(p.status, paymentStatusMap)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    )
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                      Aucun paiement récent
                    </Typography>
                  )}
                </Paper>
              </Box>

              {/* Deposits by Unit + Upcoming Payments */}
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
                gap: { xs: 1.5, sm: 2 },
                mt: { xs: 1.5, sm: 2 },
              }}>
                {/* Deposits by Unit */}
                <Paper sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2 }}>
                  <Typography variant="h6" fontWeight="bold" sx={{ mb: { xs: 1.5, sm: 2 }, display: 'flex', alignItems: 'center', gap: 1, fontSize: { xs: '0.95rem', sm: '1.25rem' } }}>
                    <AccountBalanceIcon color="info" sx={{ fontSize: { xs: 20, sm: 24 } }} /> Cautions par unité
                  </Typography>
                  {dashboard.depositsByUnit?.length > 0 ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 0.75, sm: 1 } }}>
                      {dashboard.depositsByUnit.map((d, i) => (
                        <Box
                          key={i}
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            p: { xs: 1, sm: 1.5 },
                            borderRadius: 2,
                            bgcolor: d.depositStatus === 'paid'
                              ? alpha(theme.palette.success.main, 0.08)
                              : d.depositStatus === 'partially_paid'
                              ? alpha(theme.palette.warning.main, 0.08)
                              : alpha(theme.palette.grey[500], 0.08),
                            border: '1px solid ' + (d.depositStatus === 'paid'
                              ? alpha(theme.palette.success.main, 0.3)
                              : d.depositStatus === 'partially_paid'
                              ? alpha(theme.palette.warning.main, 0.3)
                              : alpha(theme.palette.grey[500], 0.2)),
                          }}
                        >
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Typography variant="body2" fontWeight="bold" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                              Unité {d.unitNumber}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                              {d.tenant || 'Locataire inconnu'}
                            </Typography>
                          </Box>
                          <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                            <Typography variant="body2" fontWeight="bold" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                              {d.currency === 'CDF' ? `${d.depositAmount?.toLocaleString()} FC` : `$${d.depositAmount?.toLocaleString()}`}
                            </Typography>
                            <Chip
                              label={d.depositStatus === 'paid' ? 'Payée' : d.depositStatus === 'partially_paid' ? 'Partielle' : 'En attente'}
                              size="small"
                              color={d.depositStatus === 'paid' ? 'success' : d.depositStatus === 'partially_paid' ? 'warning' : 'default'}
                              sx={{ height: { xs: 18, sm: 20 }, fontSize: { xs: '0.6rem', sm: '0.65rem' }, mt: 0.5 }}
                            />
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                      Aucune caution enregistrée
                    </Typography>
                  )}
                </Paper>

                {/* Upcoming Payments */}
                <Paper sx={{ p: { xs: 1.5, sm: 2 }, borderRadius: 2 }}>
                  <Typography variant="h6" fontWeight="bold" sx={{ mb: { xs: 1.5, sm: 2 }, display: 'flex', alignItems: 'center', gap: 1, fontSize: { xs: '0.95rem', sm: '1.25rem' } }}>
                    <ScheduleIcon color="warning" sx={{ fontSize: { xs: 20, sm: 24 } }} /> Prochains paiements
                  </Typography>
                  {dashboard.upcomingPayments?.length > 0 ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 0.75, sm: 1 } }}>
                      {dashboard.upcomingPayments.slice(0, 5).map((p, i) => (
                        <Box
                          key={i}
                          sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            justifyContent: 'space-between',
                            alignItems: { xs: 'stretch', sm: 'center' },
                            gap: { xs: 1, sm: 0 },
                            p: { xs: 1, sm: 1.5 },
                            borderRadius: 2,
                            bgcolor: p.isOverdue
                              ? alpha(theme.palette.error.main, 0.08)
                              : p.daysUntilDue <= 7
                              ? alpha(theme.palette.warning.main, 0.08)
                              : alpha(theme.palette.grey[500], 0.04),
                            border: '1px solid ' + (p.isOverdue
                              ? alpha(theme.palette.error.main, 0.3)
                              : p.daysUntilDue <= 7
                              ? alpha(theme.palette.warning.main, 0.3)
                              : alpha(theme.palette.grey[500], 0.15)),
                          }}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant="body2" fontWeight="bold" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                                Unité {p.unitNumber}
                              </Typography>
                              <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                                {p.tenant || 'Locataire inconnu'}
                              </Typography>
                            </Box>
                            {/* Only show on mobile in the same row */}
                            <Box sx={{ display: { xs: 'block', sm: 'none' }, textAlign: 'right' }}>
                              <Typography variant="body2" fontWeight="bold" sx={{ fontSize: '0.85rem' }}>
                                {p.currency === 'CDF' ? `${p.monthlyRent?.toLocaleString()} FC` : `$${p.monthlyRent?.toLocaleString()}`}
                              </Typography>
                            </Box>
                          </Box>
                          {/* Desktop middle section */}
                          <Box sx={{ textAlign: 'center', flex: 1, mx: 2, display: { xs: 'none', sm: 'block' } }}>
                            <Typography variant="caption" color="text.secondary">
                              {p.nextPaymentMonth} {p.nextPaymentYear}
                            </Typography>
                            <Typography variant="body2" fontWeight="bold">
                              {p.currency === 'CDF' ? `${p.monthlyRent?.toLocaleString()} FC` : `$${p.monthlyRent?.toLocaleString()}`}
                            </Typography>
                          </Box>
                          {/* Mobile bottom row / Desktop right section */}
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'block', sm: 'none' }, fontSize: '0.7rem' }}>
                              {p.nextPaymentMonth} {p.nextPaymentYear}
                            </Typography>
                            <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                            {p.status === 'paid' ? (
                              <Box>
                                <Chip
                                  icon={<CheckCircleIcon sx={{ fontSize: { xs: 12, sm: 14 } }} />}
                                  label="Payé"
                                  size="small"
                                  color="success"
                                  sx={{ height: { xs: 20, sm: 22 }, fontSize: { xs: '0.6rem', sm: '0.65rem' }, mb: 0.5 }}
                                />
                                {p.monthsPaidInAdvance > 0 && (
                                  <Typography variant="caption" display="block" color="success.main" fontWeight="bold" sx={{ fontSize: { xs: '0.6rem', sm: '0.75rem' } }}>
                                    +{p.monthsPaidInAdvance} mois d'avance
                                  </Typography>
                                )}
                              </Box>
                            ) : p.isOverdue ? (
                              <Box>
                                <Typography variant="body2" fontWeight="bold" color="error.main" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                                  {Math.abs(p.daysUntilDue)} j. retard
                                </Typography>
                                <Chip
                                  icon={<WarningIcon sx={{ fontSize: { xs: 12, sm: 14 } }} />}
                                  label="En retard"
                                  size="small"
                                  color="error"
                                  sx={{ height: { xs: 20, sm: 22 }, fontSize: { xs: '0.6rem', sm: '0.65rem' } }}
                                />
                              </Box>
                            ) : (
                              <Box>
                                {p.monthsPaidInAdvance > 0 ? (
                                  <>
                                    <Chip
                                      icon={<CheckCircleIcon sx={{ fontSize: { xs: 12, sm: 14 } }} />}
                                      label={`${p.monthsPaidInAdvance} mois payés`}
                                      size="small"
                                      color="success"
                                      variant="outlined"
                                      sx={{ height: { xs: 20, sm: 22 }, fontSize: { xs: '0.6rem', sm: '0.65rem' } }}
                                    />
                                  </>
                                ) : (
                                  <>
                                    <Typography
                                      variant="body2"
                                      fontWeight="bold"
                                      color={p.daysUntilDue <= 7 ? 'warning.main' : 'text.primary'}
                                      sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}
                                    >
                                      {p.daysUntilDue} jours
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' } }}>
                                      restants
                                    </Typography>
                                  </>
                                )}
                              </Box>
                            )}
                            </Box>
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                      Aucun paiement à venir
                    </Typography>
                  )}
                </Paper>
              </Box>
            </>
          ) : (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
              <DashboardIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
              <Typography color="text.secondary">
                Impossible de charger le tableau de bord
              </Typography>
              <Button
                startIcon={<RefreshIcon />}
                onClick={() => dispatch(fetchBuildingDashboard(id))}
                sx={{ mt: 2 }}
              >
                Réessayer
              </Button>
            </Paper>
          )}
        </Box>
      )}

      {/* ==================== TAB 1 - Informations ==================== */}
      {tabValue === 1 && (
        <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
            Informations générales
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
            <Box>
              {[
                ['Nom du bâtiment', building.name],
                ['Type', building.type === 'apartment' ? 'Appartement' : building.type === 'commercial' ? 'Commercial' : 'Mixte'],
                ['Année de construction', building.yearBuilt || 'Non spécifié'],
              ].map(([label, value]) => (
                <Box key={label} sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{label}</Typography>
                  <Typography variant="body1" fontWeight="medium" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{value}</Typography>
                </Box>
              ))}
            </Box>
            <Box>
              {[
                ['Adresse complète', building.fullAddress || [building.street, building.commune, building.city].filter(Boolean).join(', ')],
                ['Propriétaire', building.ownerId?.companyName || 'Non spécifié'],
              ].map(([label, value]) => (
                <Box key={label} sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>{label}</Typography>
                  <Typography variant="body1" fontWeight="medium" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{value}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
          {building.description && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">Description</Typography>
              <Typography variant="body1" sx={{ mt: 0.5 }}>{building.description}</Typography>
            </Box>
          )}
          {building.amenities?.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>Commodités</Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                {building.amenities.map((a) => (
                  <Chip key={a} label={a} size="small" color="primary" variant="outlined" sx={{ fontSize: '0.75rem' }} />
                ))}
              </Box>
            </Box>
          )}
        </Paper>
      )}

      {/* ==================== TAB 2 - Unités ==================== */}
      {tabValue === 2 && (
        <Paper sx={{ borderRadius: 2 }}>
          {building.units?.length > 0 ? (
            isMobile ? (
              <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {building.units.map((unit) => (
                  <ClickableCard key={unit._id} onClick={() => navigate(`/units/${unit._id}`)}>
                    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), width: 32, height: 32 }}>
                            <ApartmentIcon color="primary" sx={{ fontSize: 16 }} />
                          </Avatar>
                          <Box>
                            <Typography variant="body1" fontWeight="bold" sx={{ fontSize: '0.9rem' }}>
                              Unité {unit.unitNumber}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                              {unit.type}
                            </Typography>
                          </Box>
                        </Box>
                        {getStatusChip(unit.status, unitStatusMap)}
                      </Box>
                      <Divider sx={{ my: 1 }} />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <AttachMoneyIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="body2" fontWeight="bold" sx={{ fontSize: '0.85rem' }}>
                            {unit.rentAmountUSD ? '$' + unit.rentAmountUSD : unit.rentAmountCDF ? unit.rentAmountCDF + ' FC' : '-'}
                          </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 140 }}>
                          {unit.currentTenant
                            ? ((unit.currentTenant.userId?.firstName || '') + ' ' + (unit.currentTenant.userId?.lastName || '')).trim() || 'Locataire'
                            : 'Libre'}
                        </Typography>
                      </Box>
                    </CardContent>
                  </ClickableCard>
                ))}
              </Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                      <TableCell><strong>Unité</strong></TableCell>
                      <TableCell><strong>Type</strong></TableCell>
                      <TableCell><strong>Statut</strong></TableCell>
                      <TableCell><strong>Loyer</strong></TableCell>
                      <TableCell><strong>Locataire</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {building.units.map((unit) => (
                      <TableRow key={unit._id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/units/${unit._id}`)}>
                        <TableCell>{unit.unitNumber}</TableCell>
                        <TableCell>{unit.type}</TableCell>
                        <TableCell>{getStatusChip(unit.status, unitStatusMap)}</TableCell>
                        <TableCell>{unit.rentAmountUSD ? '$' + unit.rentAmountUSD : unit.rentAmountCDF ? unit.rentAmountCDF + ' FC' : '-'}</TableCell>
                        <TableCell>
                          {unit.currentTenant
                            ? ((unit.currentTenant.userId?.firstName || '') + ' ' + (unit.currentTenant.userId?.lastName || '')).trim() || '-'
                            : '-'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )
          ) : (
            <EmptyTab icon={ApartmentIcon} message="Aucune unité enregistrée" />
          )}
        </Paper>
      )}

      {/* ==================== TAB 3 - Photos ==================== */}
      {tabValue === 3 && (
        <Paper sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
          {building.images?.length > 0 ? (
            <ImageList cols={isMobile ? 2 : 3} gap={isMobile ? 8 : 16}>
              {building.images.map((image, index) => (
                <ImageListItem key={index}>
                  <img
                    src={image}
                    alt={building.name + ' - Photo ' + (index + 1)}
                    loading="lazy"
                    style={{ borderRadius: 8, height: isMobile ? 120 : 200, objectFit: 'cover' }}
                  />
                </ImageListItem>
              ))}
            </ImageList>
          ) : (
            <EmptyTab icon={FolderIcon} message="Aucune photo disponible" />
          )}
        </Paper>
      )}

      {/* ==================== TAB 4 - Locataires ==================== */}
      {tabValue === 4 && (
        <Paper sx={{ borderRadius: 2 }}>
          {loadingTab ? <TabLoading /> : tenants.length > 0 ? (
            <>
              <Box sx={{ p: 2, display: 'flex', gap: 2, flexWrap: 'wrap', borderBottom: '1px solid ' + theme.palette.divider }}>
                <Chip icon={<PersonIcon />} label={tenants.length + ' locataire' + (tenants.length > 1 ? 's' : '')} color="primary" variant="outlined" size="small" />
              </Box>
              {isMobile ? (
                <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {tenants.map((tenant) => (
                    <ClickableCard key={tenant._id} onClick={() => navigate('/tenants/' + tenant._id)}>
                      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), width: 36, height: 36 }}>
                            <PersonIcon color="primary" sx={{ fontSize: 18 }} />
                          </Avatar>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body1" fontWeight="bold" sx={{ fontSize: '0.9rem' }}>
                              {tenant.userId?.firstName} {tenant.userId?.lastName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {tenant.userId?.email || tenant.userId?.phone || '-'}
                            </Typography>
                          </Box>
                          <Chip
                            label={tenant.unitId?.unitNumber ? 'Unité ' + tenant.unitId.unitNumber : 'N/A'}
                            size="small"
                            variant="outlined"
                            sx={{ height: 22, fontSize: '0.7rem' }}
                          />
                        </Box>
                      </CardContent>
                    </ClickableCard>
                  ))}
                </Box>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                        <TableCell><strong>Nom</strong></TableCell>
                        <TableCell><strong>Email</strong></TableCell>
                        <TableCell><strong>Téléphone</strong></TableCell>
                        <TableCell><strong>Unité</strong></TableCell>
                        <TableCell align="right"><strong>Action</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {tenants.map((tenant) => (
                        <TableRow key={tenant._id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate('/tenants/' + tenant._id)}>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), width: 28, height: 28 }}>
                                <PersonIcon sx={{ fontSize: 14 }} color="primary" />
                              </Avatar>
                              {tenant.userId?.firstName} {tenant.userId?.lastName}
                            </Box>
                          </TableCell>
                          <TableCell>{tenant.userId?.email || '-'}</TableCell>
                          <TableCell>{tenant.userId?.phone || '-'}</TableCell>
                          <TableCell>{tenant.unitId?.unitNumber ? 'Unité ' + tenant.unitId.unitNumber : '-'}</TableCell>
                          <TableCell align="right">
                            <IconButton size="small"><OpenInNewIcon sx={{ fontSize: 16 }} /></IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
              <Box sx={{ p: 1.5, borderTop: '1px solid ' + theme.palette.divider, textAlign: 'right' }}>
                <Button size="small" onClick={() => navigate('/tenants')} endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}>
                  Voir tous les locataires
                </Button>
              </Box>
            </>
          ) : (
            <EmptyTab icon={PersonIcon} message="Aucun locataire dans ce bâtiment" actionLabel="Gérer les locataires" actionPath="/tenants" />
          )}
        </Paper>
      )}

      {/* ==================== TAB 5 - Contrats ==================== */}
      {tabValue === 5 && (
        <Paper sx={{ borderRadius: 2 }}>
          {loadingTab ? <TabLoading /> : leases.length > 0 ? (
            <>
              <Box sx={{ p: 2, display: 'flex', gap: 1, flexWrap: 'wrap', borderBottom: '1px solid ' + theme.palette.divider }}>
                <Chip icon={<CheckCircleIcon />} label={leases.filter(l => l.status === 'active').length + ' actif(s)'} color="success" variant="outlined" size="small" />
                <Chip icon={<ScheduleIcon />} label={leases.filter(l => l.status === 'pending').length + ' en attente'} color="warning" variant="outlined" size="small" />
                <Chip label={leases.length + ' total'} variant="outlined" size="small" />
              </Box>
              {isMobile ? (
                <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {leases.map((lease) => (
                    <ClickableCard key={lease._id} onClick={() => navigate('/leases/' + lease._id)}>
                      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                          <Box>
                            <Typography variant="body1" fontWeight="bold" sx={{ fontSize: '0.9rem' }}>
                              {lease.tenantId?.userId?.firstName} {lease.tenantId?.userId?.lastName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                              Unité {lease.unitId?.unitNumber}
                            </Typography>
                          </Box>
                          {getStatusChip(lease.status, leaseStatusMap)}
                        </Box>
                        <Divider sx={{ my: 1 }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" fontWeight="bold" color="success.main" sx={{ fontSize: '0.85rem' }}>
                            ${lease.monthlyRentUSD || 0}/mois
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                            {new Date(lease.startDate).toLocaleDateString('fr-FR')} - {new Date(lease.endDate).toLocaleDateString('fr-FR')}
                          </Typography>
                        </Box>
                        {lease.isExpiringSoon && lease.status === 'active' && (
                          <Chip label="Expire bientôt" size="small" color="warning" icon={<WarningIcon />} sx={{ mt: 1, height: 22, fontSize: '0.7rem' }} />
                        )}
                      </CardContent>
                    </ClickableCard>
                  ))}
                </Box>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                        <TableCell><strong>Locataire</strong></TableCell>
                        <TableCell><strong>Unité</strong></TableCell>
                        <TableCell><strong>Période</strong></TableCell>
                        <TableCell><strong>Loyer</strong></TableCell>
                        <TableCell><strong>Statut</strong></TableCell>
                        <TableCell align="right"><strong>Action</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {leases.map((lease) => (
                        <TableRow key={lease._id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate('/leases/' + lease._id)}>
                          <TableCell>
                            <Typography variant="body2" fontWeight="bold">
                              {lease.tenantId?.userId?.firstName} {lease.tenantId?.userId?.lastName}
                            </Typography>
                          </TableCell>
                          <TableCell>Unité {lease.unitId?.unitNumber}</TableCell>
                          <TableCell>
                            <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                              {new Date(lease.startDate).toLocaleDateString('fr-FR')} - {new Date(lease.endDate).toLocaleDateString('fr-FR')}
                            </Typography>
                            {lease.isExpiringSoon && lease.status === 'active' && (
                              <Chip label="Expire bientôt" size="small" color="warning" icon={<WarningIcon />} sx={{ mt: 0.5, height: 20, fontSize: '0.65rem' }} />
                            )}
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight="bold" color="success.main">${lease.monthlyRentUSD || 0}</Typography>
                          </TableCell>
                          <TableCell>{getStatusChip(lease.status, leaseStatusMap)}</TableCell>
                          <TableCell align="right">
                            <IconButton size="small"><OpenInNewIcon sx={{ fontSize: 16 }} /></IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
              <Box sx={{ p: 1.5, borderTop: '1px solid ' + theme.palette.divider, textAlign: 'right' }}>
                <Button size="small" onClick={() => navigate('/leases')} endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}>
                  Voir tous les contrats
                </Button>
              </Box>
            </>
          ) : (
            <EmptyTab icon={DescriptionIcon} message="Aucun contrat pour ce bâtiment" actionLabel="Gérer les contrats" actionPath="/leases" />
          )}
        </Paper>
      )}

      {/* ==================== TAB 6 - Paiements ==================== */}
      {tabValue === 6 && (
        <Paper sx={{ borderRadius: 2 }}>
          {loadingTab ? <TabLoading /> : payments.length > 0 ? (
            <>
              <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, borderBottom: '1px solid ' + theme.palette.divider }}>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Chip icon={<CheckCircleIcon />} label={payments.filter(p => p.status === 'paid').length + ' payé(s)'} color="success" variant="outlined" size="small" />
                  <Chip icon={<ScheduleIcon />} label={payments.filter(p => p.status === 'pending').length + ' en attente'} color="warning" variant="outlined" size="small" />
                  <Chip icon={<WarningIcon />} label={payments.filter(p => p.status === 'overdue').length + ' en retard'} color="error" variant="outlined" size="small" />
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<PdfIcon />}
                    onClick={() => handleExportPayments('pdf')}
                    disabled={exporting || payments.length === 0}
                    sx={{ borderRadius: 2, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}
                  >
                    {isMobile ? 'PDF' : 'Exporter PDF'}
                  </Button>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<ExcelIcon />}
                    onClick={() => handleExportPayments('excel')}
                    disabled={exporting || payments.length === 0}
                    sx={{ borderRadius: 2, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}
                  >
                    {isMobile ? 'Excel' : 'Exporter Excel'}
                  </Button>
                </Box>
              </Box>
              {isMobile ? (
                <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {payments.map((payment) => (
                    <ClickableCard key={payment._id} onClick={() => navigate(`/payments/${payment._id}`)}>
                      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                          <Box>
                            <Typography variant="body1" fontWeight="bold" sx={{ fontSize: '0.9rem' }}>
                              {payment.tenantId?.userId?.firstName} {payment.tenantId?.userId?.lastName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                              {payment.month}/{payment.year} - Unité {payment.unitId?.unitNumber}
                            </Typography>
                          </Box>
                          {getStatusChip(payment.status, paymentStatusMap)}
                        </Box>
                        <Divider sx={{ my: 1 }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body1" fontWeight="bold" color="success.main" sx={{ fontSize: '0.95rem' }}>
                            ${payment.amountPaidUSD || payment.amountDue || 0}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                            {payment.dueDate ? new Date(payment.dueDate).toLocaleDateString('fr-FR') : '-'}
                          </Typography>
                        </Box>
                      </CardContent>
                    </ClickableCard>
                  ))}
                </Box>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                        <TableCell><strong>Locataire</strong></TableCell>
                        <TableCell><strong>Unité</strong></TableCell>
                        <TableCell><strong>Période</strong></TableCell>
                        <TableCell><strong>Montant</strong></TableCell>
                        <TableCell><strong>Échéance</strong></TableCell>
                        <TableCell><strong>Statut</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {payments.map((payment) => (
                        <TableRow key={payment._id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/payments/${payment._id}`)}>
                          <TableCell>
                            <Typography variant="body2" fontWeight="bold">
                              {payment.tenantId?.userId?.firstName} {payment.tenantId?.userId?.lastName}
                            </Typography>
                          </TableCell>
                          <TableCell>Unité {payment.unitId?.unitNumber}</TableCell>
                          <TableCell>{payment.month}/{payment.year}</TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight="bold" color="success.main">
                              ${payment.amountPaidUSD || payment.amountDue || 0}
                            </Typography>
                          </TableCell>
                          <TableCell>{payment.dueDate ? new Date(payment.dueDate).toLocaleDateString('fr-FR') : '-'}</TableCell>
                          <TableCell>{getStatusChip(payment.status, paymentStatusMap)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
              <Box sx={{ p: 1.5, borderTop: '1px solid ' + theme.palette.divider, textAlign: 'right' }}>
                <Button size="small" onClick={() => navigate('/payments')} endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}>
                  Voir tous les paiements
                </Button>
              </Box>
            </>
          ) : (
            <EmptyTab icon={PaymentIcon} message="Aucun paiement pour ce bâtiment" actionLabel="Gérer les paiements" actionPath="/payments" />
          )}
        </Paper>
      )}

      {/* ==================== TAB 7 - Maintenance ==================== */}
      {tabValue === 7 && (
        <Paper sx={{ borderRadius: 2 }}>
          {loadingTab ? <TabLoading /> : maintenance.length > 0 ? (
            <>
              <Box sx={{ p: 2, display: 'flex', gap: 1, flexWrap: 'wrap', borderBottom: '1px solid ' + theme.palette.divider }}>
                <Chip icon={<ScheduleIcon />} label={maintenance.filter(m => m.status === 'submitted').length + ' soumise(s)'} color="warning" variant="outlined" size="small" />
                <Chip icon={<BuildIcon />} label={maintenance.filter(m => m.status === 'in-progress').length + ' en cours'} color="info" variant="outlined" size="small" />
                <Chip icon={<CheckCircleIcon />} label={maintenance.filter(m => m.status === 'completed').length + ' terminée(s)'} color="success" variant="outlined" size="small" />
              </Box>
              {isMobile ? (
                <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {maintenance.map((req) => (
                    <ClickableCard key={req._id} onClick={() => navigate('/maintenance')}>
                      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body1" fontWeight="bold" sx={{ fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {req.title || req.category}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                              Unité {req.unitId?.unitNumber} - {new Date(req.createdAt).toLocaleDateString('fr-FR')}
                            </Typography>
                          </Box>
                          {getStatusChip(req.status, maintenanceStatusMap)}
                        </Box>
                        <Divider sx={{ my: 1 }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          {getStatusChip(req.priority, priorityMap)}
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                            {req.category}
                          </Typography>
                        </Box>
                      </CardContent>
                    </ClickableCard>
                  ))}
                </Box>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                        <TableCell><strong>Titre</strong></TableCell>
                        <TableCell><strong>Unité</strong></TableCell>
                        <TableCell><strong>Catégorie</strong></TableCell>
                        <TableCell><strong>Priorité</strong></TableCell>
                        <TableCell><strong>Date</strong></TableCell>
                        <TableCell><strong>Statut</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {maintenance.map((req) => (
                        <TableRow key={req._id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate('/maintenance')}>
                          <TableCell>
                            <Typography variant="body2" fontWeight="bold" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {req.title || req.category}
                            </Typography>
                          </TableCell>
                          <TableCell>Unité {req.unitId?.unitNumber}</TableCell>
                          <TableCell>{req.category}</TableCell>
                          <TableCell>{getStatusChip(req.priority, priorityMap)}</TableCell>
                          <TableCell>{new Date(req.createdAt).toLocaleDateString('fr-FR')}</TableCell>
                          <TableCell>{getStatusChip(req.status, maintenanceStatusMap)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
              <Box sx={{ p: 1.5, borderTop: '1px solid ' + theme.palette.divider, textAlign: 'right' }}>
                <Button size="small" onClick={() => navigate('/maintenance')} endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}>
                  Voir toute la maintenance
                </Button>
              </Box>
            </>
          ) : (
            <EmptyTab icon={BuildIcon} message="Aucune demande de maintenance" actionLabel="Gérer la maintenance" actionPath="/maintenance" />
          )}
        </Paper>
      )}

      {/* ==================== TAB 8 - Documents ==================== */}
      {tabValue === 8 && (
        <Paper sx={{ borderRadius: 2 }}>
          {loadingTab ? <TabLoading /> : documents.length > 0 ? (
            <>
              <Box sx={{ p: 2, display: 'flex', gap: 1, flexWrap: 'wrap', borderBottom: '1px solid ' + theme.palette.divider }}>
                <Chip icon={<FolderIcon />} label={documents.length + ' document' + (documents.length > 1 ? 's' : '')} variant="outlined" size="small" />
              </Box>
              {isMobile ? (
                <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {documents.map((doc) => (
                    <ClickableCard key={doc._id} onClick={() => doc.fileUrl && window.open(doc.fileUrl, '_blank')}>
                      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), width: 36, height: 36 }}>
                            <FolderIcon color="info" sx={{ fontSize: 18 }} />
                          </Avatar>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography variant="body1" fontWeight="bold" sx={{ fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {doc.title || doc.fileName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                              {doc.category} - {new Date(doc.createdAt).toLocaleDateString('fr-FR')}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </ClickableCard>
                  ))}
                </Box>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
                        <TableCell><strong>Titre</strong></TableCell>
                        <TableCell><strong>Catégorie</strong></TableCell>
                        <TableCell><strong>Ajouté par</strong></TableCell>
                        <TableCell><strong>Date</strong></TableCell>
                        <TableCell align="right"><strong>Action</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {documents.map((doc) => (
                        <TableRow key={doc._id} hover>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <FolderIcon color="info" sx={{ fontSize: 18 }} />
                              <Typography variant="body2" fontWeight="bold">{doc.title || doc.fileName}</Typography>
                            </Box>
                          </TableCell>
                          <TableCell>{doc.category}</TableCell>
                          <TableCell>{doc.uploadedBy?.firstName} {doc.uploadedBy?.lastName}</TableCell>
                          <TableCell>{new Date(doc.createdAt).toLocaleDateString('fr-FR')}</TableCell>
                          <TableCell align="right">
                            <Tooltip title="Ouvrir">
                              <IconButton size="small" onClick={() => doc.fileUrl && window.open(doc.fileUrl, '_blank')}>
                                <OpenInNewIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
              <Box sx={{ p: 1.5, borderTop: '1px solid ' + theme.palette.divider, textAlign: 'right' }}>
                <Button size="small" onClick={() => navigate('/documents')} endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}>
                  Voir tous les documents
                </Button>
              </Box>
            </>
          ) : (
            <EmptyTab icon={FolderIcon} message="Aucun document pour ce bâtiment" actionLabel="Gérer les documents" actionPath="/documents" />
          )}
        </Paper>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Supprimer le bâtiment"
        message={`Êtes-vous sûr de vouloir supprimer "${building.name}" ? Cette action supprimera également toutes les unités associées et ne peut pas être annulée.`}
        confirmText="Supprimer"
        confirmColor="error"
        loading={deleting}
      />
    </Box>
  );
};

export default BuildingDetails;
