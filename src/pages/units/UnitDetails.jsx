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
  ImageList,
  ImageListItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  useTheme,
  useMediaQuery,
  alpha,
  Avatar,
  LinearProgress,
  Tooltip,
  Skeleton,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Apartment as ApartmentIcon,
  AttachMoney as AttachMoneyIcon,
  Person as PersonIcon,
  Assignment as AssignmentIcon,
  CalendarToday as CalendarIcon,
  CheckCircle as CheckCircleIcon,
  Payment as PaymentIcon,
  TrendingUp as TrendingUpIcon,
  AccountBalance as DepositIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Receipt as ReceiptIcon,
  Timeline as TimelineIcon,
  Inventory2 as AssetIcon,
  Category as CategoryIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  PictureAsPdf as PdfIcon,
} from '@mui/icons-material';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { fetchUnitById, fetchUnitDashboard } from '../../redux/slices/unitSlice';
import { fetchAssets, createAsset, updateAsset, deleteAsset } from '../../redux/slices/assetSlice';
import AssetModal from '../../components/modals/AssetModal';
import ConfirmModal from '../../components/common/ConfirmModal';
import { usePermissions } from '../../hooks/usePermissions';
import { toast } from 'react-hot-toast';
import Loader from '../../components/common/Loader';

const CATEGORY_LABELS = {
  furniture: 'Mobilier', appliance: 'Électroménager', electronics: 'Électronique',
  plumbing: 'Plomberie', electrical: 'Électricité', security: 'Sécurité',
  tools: 'Outils', other: 'Autre',
};
const CATEGORY_COLORS = {
  furniture: '#8b5cf6', appliance: '#3b82f6', electronics: '#6366f1',
  plumbing: '#14b8a6', electrical: '#f59e0b', security: '#ef4444',
  tools: '#10b981', other: '#6b7280',
};
const STATUS_LABELS = {
  good: 'Bon état', fair: 'Moyen', poor: 'Mauvais',
  damaged: 'Endommagé', out_of_service: 'Hors service',
};
const STATUS_COLORS = {
  good: 'success', fair: 'info', poor: 'warning',
  damaged: 'error', out_of_service: 'default',
};

// ── Helpers ──────────────────────────────────────────────────────────────────

const MONTH_LABELS = [
  'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin',
  'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc',
];

const MONTH_FR_TO_SHORT = {
  janvier: 'Jan', février: 'Fév', mars: 'Mar', avril: 'Avr',
  mai: 'Mai', juin: 'Juin', juillet: 'Juil', août: 'Août',
  septembre: 'Sep', octobre: 'Oct', novembre: 'Nov', décembre: 'Déc',
};

const displayMonth = (month, year) => {
  if (!month && !year) return '—';
  // month can be a number (1-12) or French name string
  if (typeof month === 'number') {
    return `${MONTH_LABELS[month - 1] || month} ${year || ''}`;
  }
  const short = MONTH_FR_TO_SHORT[(month || '').toLowerCase()] || month;
  return `${short} ${year || ''}`;
};

const formatCurrency = (amount, currency = 'USD') => {
  if (amount == null) return '—';
  const num = Number(amount);
  const parts = num.toFixed(num % 1 === 0 ? 0 : 2).split('.');
  const intPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const formatted = parts[1] ? `${intPart},${parts[1]}` : intPart;
  return currency === 'CDF' ? `${formatted} FC` : `$${formatted}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

const getPaymentStatusConfig = (status) => {
  switch (status) {
    case 'paid': return { label: 'Payé', color: 'success', icon: <CheckCircleIcon fontSize="small" /> };
    case 'pending': return { label: 'En attente', color: 'warning', icon: <ScheduleIcon fontSize="small" /> };
    case 'late': return { label: 'En retard', color: 'error', icon: <WarningIcon fontSize="small" /> };
    case 'overdue': return { label: 'Impayé', color: 'error', icon: <ErrorIcon fontSize="small" /> };
    case 'partial': return { label: 'Partiel', color: 'info', icon: <InfoIcon fontSize="small" /> };
    case 'future': return { label: 'À venir', color: 'default', icon: <CalendarIcon fontSize="small" /> };
    case 'not_generated': return { label: 'Non généré', color: 'default', icon: <ScheduleIcon fontSize="small" /> };
    case 'no-payment': return { label: 'Aucun paiement', color: 'default', icon: null };
    default: return { label: status || '—', color: 'default', icon: null };
  }
};

const getPaymentTypeLabel = (type) => {
  switch (type) {
    case 'rent': return 'Loyer';
    case 'deposit': return 'Garantie';
    case 'deposit_deduction': return 'Déduction';
    case 'deposit_refund': return 'Remboursement';
    case 'utility': return 'Services';
    case 'maintenance': return 'Maintenance';
    default: return type || '—';
  }
};

const getDepositStatusLabel = (status) => {
  switch (status) {
    case 'held': return 'Retenu';
    case 'partially_deducted': return 'Part. déduit';
    case 'fully_deducted': return 'Ent. déduit';
    case 'refunded': return 'Remboursé';
    case 'pending': return 'En attente';
    default: return status || '—';
  }
};

const getDepositStatusColor = (status) => {
  switch (status) {
    case 'held': return 'success';
    case 'partially_deducted': return 'warning';
    case 'fully_deducted': return 'error';
    case 'refunded': return 'info';
    default: return 'default';
  }
};

// ── Summary Card ─────────────────────────────────────────────────────────────

const SummaryCard = ({ icon, iconColor, title, value, subtitle, chip }) => {
  const theme = useTheme();
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Avatar sx={{
            bgcolor: alpha(theme.palette[iconColor]?.main || theme.palette.primary.main, 0.1),
            width: { xs: 36, sm: 44 }, height: { xs: 36, sm: 44 }, mr: 1.5,
          }}>
            {icon}
          </Avatar>
          <Typography variant="body2" color="text.secondary"
            sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' }, fontWeight: 500 }}>
            {title}
          </Typography>
        </Box>
        <Typography variant="h5" fontWeight="bold"
          sx={{ fontSize: { xs: '1rem', sm: '1.4rem' }, mt: 0.5 }}>
          {value}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary"
            sx={{ mt: 0.5, fontSize: { xs: '0.65rem', sm: '0.8rem' } }}>
            {subtitle}
          </Typography>
        )}
        {chip && <Box sx={{ mt: 1 }}>{chip}</Box>}
      </CardContent>
    </Card>
  );
};

// ── Timeline Cell ────────────────────────────────────────────────────────────

const TimelineCell = ({ entry, isMobile }) => {
  const theme = useTheme();
  const now = new Date();
  const isCurrent = entry.month === now.getMonth() + 1 && entry.year === now.getFullYear();

  const bgColor = {
    paid: theme.palette.success.main,
    pending: theme.palette.warning.main,
    late: theme.palette.error.main,
    overdue: theme.palette.error.dark,
    partial: theme.palette.info.main,
    future: theme.palette.grey[300],
    'no-payment': theme.palette.grey[200],
  }[entry.status] || theme.palette.grey[200];

  const textColor = entry.status === 'future' || entry.status === 'no-payment'
    ? theme.palette.text.secondary : '#fff';

  return (
    <Tooltip arrow title={
      <Box>
        <Typography variant="body2" fontWeight="bold">{entry.label}</Typography>
        <Typography variant="caption">{getPaymentStatusConfig(entry.status).label}</Typography>
        {entry.autoSplit && (
          <Typography variant="caption" display="block" color="info.light">⚡ Paiement automatique</Typography>
        )}
        {entry.amountPaid != null && (
          <Typography variant="caption" display="block">Payé: {formatCurrency(entry.amountPaid)}</Typography>
        )}
        {entry.amountDue != null && (
          <Typography variant="caption" display="block">Dû: {formatCurrency(entry.amountDue)}</Typography>
        )}
      </Box>
    }>
      <Box sx={{
        width: isMobile ? 36 : 52, height: isMobile ? 36 : 52, borderRadius: 1.5,
        bgcolor: alpha(bgColor, entry.status === 'future' ? 0.4 : 0.85),
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer',
        border: isCurrent ? `2px solid ${theme.palette.primary.main}` : 'none',
        boxShadow: isCurrent ? `0 0 0 2px ${alpha(theme.palette.primary.main, 0.3)}` : 'none',
        transition: 'transform 0.15s', '&:hover': { transform: 'scale(1.1)' },
        position: 'relative',
      }}>
        <Typography variant="caption" sx={{
          color: textColor, fontWeight: isCurrent ? 700 : 600,
          fontSize: isMobile ? '0.55rem' : '0.7rem', lineHeight: 1.2,
        }}>
          {MONTH_LABELS[entry.month - 1]}
        </Typography>
        <Typography variant="caption" sx={{
          color: textColor, fontSize: isMobile ? '0.5rem' : '0.6rem', lineHeight: 1, opacity: 0.85,
        }}>
          {entry.year}
        </Typography>
        {entry.autoSplit && (
          <Box sx={{
            position: 'absolute', top: -4, right: -4,
            width: 14, height: 14, borderRadius: '50%',
            bgcolor: theme.palette.info.main,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.5rem', color: '#fff',
          }}>
            ⚡
          </Box>
        )}
      </Box>
    </Tooltip>
  );
};

// ── Main Component ───────────────────────────────────────────────────────────

const UnitDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentUnit, dashboard, dashboardLoading, isLoading } = useSelector((state) => state.units);
  const { assets: unitAssets, isLoading: assetsLoading } = useSelector((state) => state.assets);
  const { isAdmin, isManager } = usePermissions();
  const canManageAssets = isAdmin || isManager;
  const [tabValue, setTabValue] = useState(0);
  const [assetModalOpen, setAssetModalOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, asset: null });
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  useEffect(() => {
    if (id) {
      dispatch(fetchUnitById(id));
      dispatch(fetchUnitDashboard(id));
      dispatch(fetchAssets({ unitId: id, limit: 100 }));
    }
  }, [dispatch, id]);

  const [assetSaving, setAssetSaving] = useState(false);

  const handleAssetSubmit = async (formData) => {
    setAssetSaving(true);
    try {
      if (editingAsset) {
        await dispatch(updateAsset({ id: editingAsset._id, data: formData })).unwrap();
        toast.success('Actif mis à jour');
      } else {
        await dispatch(createAsset(formData)).unwrap();
        toast.success('Actif créé');
      }
      setAssetModalOpen(false);
      setEditingAsset(null);
      dispatch(fetchAssets({ unitId: id, limit: 100 }));
    } catch (err) {
      toast.error(err || 'Erreur lors de la sauvegarde');
      throw err; // let the modal handle errors too
    } finally {
      setAssetSaving(false);
    }
  };

  const handleExportAssetsPdf = () => {
    if (!unitAssets?.length) return;
    const doc = new jsPDF('l');  // landscape
    const pageW = doc.internal.pageSize.getWidth();   // 297
    const pageH = doc.internal.pageSize.getHeight();  // 210
    const unitNum = unit?.unitNumber || '—';
    const buildingName = unit?.buildingId?.name || '';
    const today = new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

    const primary = [102, 126, 234];
    const darkText = [26, 32, 44];
    const gray = [100, 100, 100];

    // ── Header bar ──
    doc.setFillColor(...primary);
    doc.rect(0, 0, pageW, 28, 'F');

    doc.setFillColor(255, 255, 255);
    doc.circle(18, 14, 6, 'F');
    doc.setTextColor(...primary);
    doc.setFontSize(8);
    doc.setFont(undefined, 'bold');
    doc.text('L', 15.8, 16.2);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('LOKATOS', 27, 12);
    doc.setFontSize(7);
    doc.setFont(undefined, 'normal');
    doc.text('Gestion Immobilière', 27, 17.5);

    doc.setFontSize(13);
    doc.setFont(undefined, 'bold');
    doc.text('INVENTAIRE DES ACTIFS', pageW - 14, 12, { align: 'right' });
    doc.setFontSize(7);
    doc.setFont(undefined, 'normal');
    doc.text(today, pageW - 14, 17.5, { align: 'right' });

    // ── Info line ──
    let y = 36;
    doc.setTextColor(...darkText);
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.text(`Bâtiment: `, 14, y);
    doc.setFont(undefined, 'bold');
    doc.text(buildingName || '—', 14 + doc.getTextWidth('Bâtiment: '), y);

    const unitLabel = `Unité: `;
    doc.setFont(undefined, 'normal');
    doc.text(unitLabel, 100, y);
    doc.setFont(undefined, 'bold');
    doc.text(unitNum, 100 + doc.getTextWidth(unitLabel), y);

    const totalLabel = `Total: `;
    doc.setFont(undefined, 'normal');
    doc.text(totalLabel, 160, y);
    doc.setFont(undefined, 'bold');
    doc.text(`${unitAssets.length} actif(s)`, 160 + doc.getTextWidth(totalLabel), y);

    // ── Simple table ──
    y = 44;

    autoTable(doc, {
      startY: y,
      head: [['#', 'Nom', 'Catégorie', 'État', 'Marque / Modèle', 'N° Série', 'Qté', 'Valeur']],
      body: unitAssets.map((a, i) => [
        i + 1,
        a.name || '—',
        CATEGORY_LABELS[a.category] || a.category || '—',
        STATUS_LABELS[a.status] || a.status || '—',
        [a.brand, a.model].filter(Boolean).join(' ') || '—',
        a.serialNumber || '—',
        a.quantity ?? 1,
        a.purchasePrice ? formatCurrency(a.purchasePrice, a.currency) : '—',
      ]),
      theme: 'striped',
      styles: { fontSize: 8, cellPadding: 2.5, textColor: darkText },
      headStyles: { fillColor: primary, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        6: { cellWidth: 12, halign: 'center' },
        7: { halign: 'right' },
      },
      margin: { left: 14, right: 14 },
    });

    // ── Total value ──
    const totalValue = unitAssets.reduce((sum, a) => sum + (a.purchasePrice || 0), 0);
    const tableEndY = (doc.lastAutoTable?.finalY || y + 30) + 6;
    const rightEdge = pageW - 14;

    if (totalValue > 0) {
      doc.setTextColor(...gray);
      doc.setFontSize(9);
      doc.setFont(undefined, 'normal');
      doc.text('Valeur totale:', rightEdge - 50, tableEndY);
      doc.setTextColor(...darkText);
      doc.setFont(undefined, 'bold');
      doc.text(formatCurrency(totalValue, unitAssets[0]?.currency), rightEdge, tableEndY, { align: 'right' });
    }

    // ── Footer ──
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.2);
      doc.line(14, pageH - 12, rightEdge, pageH - 12);
      doc.setFontSize(6.5);
      doc.setTextColor(150, 150, 150);
      doc.setFont(undefined, 'normal');
      doc.text('LOKATOS — Gestion Immobilière', 14, pageH - 7);
      doc.text(`Page ${i}/${pageCount}`, rightEdge, pageH - 7, { align: 'right' });
    }

    doc.save(`actifs_unite_${unitNum}_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handleDeleteAsset = async () => {
    if (!deleteConfirm.asset) return;
    try {
      await dispatch(deleteAsset(deleteConfirm.asset._id)).unwrap();
      toast.success('Actif supprimé');
      dispatch(fetchAssets({ unitId: id, limit: 100 }));
    } catch (err) {
      toast.error(err || 'Erreur de suppression');
    } finally {
      setDeleteConfirm({ open: false, asset: null });
    }
  };

  const handleTabChange = (_, newValue) => setTabValue(newValue);
  const handleEdit = () => navigate('/units', { state: { editUnit: currentUnit } });

  const getUnitStatusColor = (s) => ({ occupied: 'success', vacant: 'primary', maintenance: 'warning', reserved: 'info' }[s] || 'default');
  const getUnitStatusLabel = (s) => ({ occupied: 'Occupé', vacant: 'Vacant', maintenance: 'Maintenance', reserved: 'Réservé' }[s] || s);

  if (isLoading && !currentUnit) return <Loader message="Chargement des détails de l'unité..." />;
  if (!currentUnit) return (
    <Box sx={{ p: 3 }}>
      <Typography>Unité non trouvée</Typography>
      <Button onClick={() => navigate('/units')} sx={{ mt: 2 }}>Retour</Button>
    </Box>
  );

  const unit = currentUnit;
  const db = dashboard || {};
  const deposit = db.deposit || {};
  const lease = db.lease || unit.currentLease;
  const tenant = db.tenant || unit.currentTenant;
  const ps = db.paymentSummary || {};
  const remaining = db.leaseRemaining || {};
  const timeline = db.paymentTimeline || [];
  const recentPayments = db.recentPayments || [];
  const currency = lease?.currency || unit.currentCurrency || 'USD';
  const currentMonthCfg = getPaymentStatusConfig(ps.currentMonthStatus);
  const paymentProgress = ps.totalDue > 0 ? Math.round((ps.totalPaid / ps.totalDue) * 100) : 0;

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      {/* ─── Header ────────────────────────────────────────────────────── */}
      <Box sx={{
        display: 'flex', flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' },
        mb: 3, gap: { xs: 2, sm: 0 },
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton onClick={() => navigate('/units')} sx={{ p: { xs: 0.5, sm: 1 } }}>
            <ArrowBackIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
          </IconButton>
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography variant="h4" fontWeight="bold"
                sx={{ fontSize: { xs: '1.4rem', sm: '1.8rem', md: '2.125rem' } }}>
                Unité {unit.unitNumber}
              </Typography>
              <Chip label={getUnitStatusLabel(unit.status)} color={getUnitStatusColor(unit.status)}
                size="small" sx={{ fontWeight: 600 }} />
            </Box>
            <Typography variant="body2" color="text.secondary"
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
              {unit.buildingId?.name} — Étage {unit.floor} — {unit.type}
              {unit.size ? ` — ${unit.size}` : ''}
            </Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={!isMobile && <EditIcon />}
          onClick={handleEdit} fullWidth={isMobile}>
          Modifier
        </Button>
      </Box>

      {/* ─── Summary Cards ─────────────────────────────────────────────── */}
      <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <SummaryCard
            icon={<PaymentIcon sx={{ color: theme.palette.info.main, fontSize: { xs: 18, sm: 24 } }} />}
            iconColor="info" title="Mois en cours" value={currentMonthCfg.label}
            subtitle={ps.currentMonthStatus === 'paid' ? 'Loyer payé ce mois'
              : ps.currentMonthStatus === 'pending' ? 'Paiement en attente'
              : (ps.currentMonthStatus === 'late' || ps.currentMonthStatus === 'overdue') ? 'Paiement en retard !'
              : lease ? 'Bail actif' : 'Aucun bail'}
            chip={<Chip label={currentMonthCfg.label} color={currentMonthCfg.color} size="small"
              sx={{ fontWeight: 600, fontSize: { xs: '0.65rem', sm: '0.75rem' } }} />}
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <SummaryCard
            icon={<DepositIcon sx={{ color: theme.palette.success.main, fontSize: { xs: 18, sm: 24 } }} />}
            iconColor="success" title="Garantie / Caution"
            value={formatCurrency(deposit.balance, currency)}
            subtitle={`Initial: ${formatCurrency(deposit.amount, currency)}`}
            chip={deposit.status && (
              <Chip label={getDepositStatusLabel(deposit.status)}
                color={getDepositStatusColor(deposit.status)} size="small" variant="outlined"
                sx={{ fontWeight: 600, fontSize: { xs: '0.6rem', sm: '0.7rem' } }} />
            )}
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <SummaryCard
            icon={<TrendingUpIcon sx={{ color: theme.palette.warning.main, fontSize: { xs: 18, sm: 24 } }} />}
            iconColor="warning" title="Mois payés d'avance"
            value={ps.monthsPaidInAdvance != null ? `${ps.monthsPaidInAdvance} mois` : '—'}
            subtitle={ps.monthsPaidInAdvance > 0 ? 'Locataire en avance' : "Aucun mois payé d'avance"}
          />
        </Grid>
        <Grid size={{ xs: 6, sm: 6, md: 3 }}>
          <SummaryCard
            icon={<CalendarIcon sx={{
              color: remaining.isExpiringSoon ? theme.palette.error.main : theme.palette.primary.main,
              fontSize: { xs: 18, sm: 24 },
            }} />}
            iconColor={remaining.isExpiringSoon ? 'error' : 'primary'} title="Bail restant"
            value={remaining.isExpired ? 'Expiré' : remaining.months != null ? `${remaining.months} mois` : '—'}
            subtitle={remaining.isExpired ? 'Bail expiré' : remaining.days != null ? `${remaining.days} jours restants` : 'Aucun bail actif'}
            chip={remaining.isExpiringSoon && !remaining.isExpired ? (
              <Chip icon={<WarningIcon sx={{ fontSize: 14 }} />} label="Expire bientôt"
                color="error" size="small" variant="outlined"
                sx={{ fontWeight: 600, fontSize: { xs: '0.6rem', sm: '0.7rem' } }} />
            ) : null}
          />
        </Grid>
      </Grid>

      {/* ─── Tabs ──────────────────────────────────────────────────────── */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}
          variant={isMobile ? 'scrollable' : 'standard'} scrollButtons={isMobile ? 'auto' : false}
          sx={{ '& .MuiTab-root': {
            fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.9rem' },
            minHeight: { xs: 40, sm: 48 }, py: { xs: 1, sm: 1.5 },
          } }}>
          <Tab label="Tableau de bord" />
          <Tab label="Paiements récents" />
          <Tab label="Actifs" />
          <Tab label="Informations" />
          <Tab label="Photos" />
        </Tabs>
      </Paper>

      {/* ═══ TAB 0 — Dashboard ═══════════════════════════════════════════ */}
      {tabValue === 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
          {dashboardLoading ? (
            <Paper sx={{ p: 3 }}>
              <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
            </Paper>
          ) : (
            <>
              {/* Payment progress */}
              {lease && (
                <Paper sx={{ p: { xs: 2, sm: 3 } }}>
                  <Typography variant="h6" gutterBottom sx={{ fontSize: { xs: '1rem', sm: '1.15rem' } }}>
                    Progression des paiements
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        {formatCurrency(ps.totalPaid, currency)} payé
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatCurrency(ps.totalDue, currency)} total dû
                      </Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={Math.min(paymentProgress, 100)}
                      sx={{
                        height: 12, borderRadius: 6,
                        bgcolor: alpha(theme.palette.success.main, 0.12),
                        '& .MuiLinearProgress-bar': {
                          borderRadius: 6,
                          bgcolor: paymentProgress >= 80 ? theme.palette.success.main
                            : paymentProgress >= 50 ? theme.palette.warning.main
                            : theme.palette.error.main,
                        },
                      }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                      <Typography variant="caption" color="text.secondary">{paymentProgress}% payé</Typography>
                      <Typography variant="caption" color="text.secondary">
                        Solde: {formatCurrency(ps.balance, currency)}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Payment counts */}
                  <Grid container spacing={2} sx={{ mt: 2 }}>
                    {[
                      { label: 'Payés', count: ps.paidCount, color: 'success' },
                      { label: 'En attente', count: ps.pendingCount, color: 'warning' },
                      { label: 'En retard', count: ps.lateCount, color: 'error' },
                      { label: 'Impayés', count: ps.overdueCount, color: 'error' },
                    ].map((item) => (
                      <Grid size={{ xs: 3 }} key={item.label}>
                        <Box sx={{ textAlign: 'center' }}>
                          <Typography variant="h5" fontWeight="bold" color={`${item.color}.main`}
                            sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}>
                            {item.count ?? 0}
                          </Typography>
                          <Typography variant="caption" color="text.secondary"
                            sx={{ fontSize: { xs: '0.6rem', sm: '0.75rem' } }}>
                            {item.label}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Paper>
              )}

              {/* Payment Timeline */}
              {timeline.length > 0 && (
                <Paper sx={{ p: { xs: 2, sm: 3 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <TimelineIcon color="primary" />
                    <Typography variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.15rem' } }}>
                      Chronologie des paiements
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 0.5, sm: 1 }, mb: 2 }}>
                    {timeline.map((entry, idx) => (
                      <TimelineCell key={idx} entry={entry} isMobile={isMobile} />
                    ))}
                  </Box>
                  {/* Legend */}
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 1, sm: 2 }, mt: 1 }}>
                    {[
                      { status: 'paid', label: 'Payé', bg: theme.palette.success.main },
                      { status: 'pending', label: 'En attente', bg: theme.palette.warning.main },
                      { status: 'late', label: 'En retard', bg: theme.palette.error.main },
                      { status: 'future', label: 'À venir', bg: theme.palette.grey[300] },
                    ].map((item) => (
                      <Box key={item.status} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Box sx={{ width: 12, height: 12, borderRadius: 0.5, bgcolor: item.bg }} />
                        <Typography variant="caption" color="text.secondary"
                          sx={{ fontSize: { xs: '0.6rem', sm: '0.75rem' } }}>
                          {item.label}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Paper>
              )}

              {/* Deposit + Lease info */}
              <Grid container spacing={{ xs: 2, sm: 3 }}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Paper sx={{ p: { xs: 2, sm: 3 }, height: '100%' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <DepositIcon color="success" />
                      <Typography variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.15rem' } }}>
                        Garantie / Caution
                      </Typography>
                    </Box>
                    {deposit.amount != null ? (
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 6 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                            Montant initial
                          </Typography>
                          <Typography variant="body1" fontWeight="bold" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                            {formatCurrency(deposit.amount, currency)}
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 6 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                            Solde actuel
                          </Typography>
                          <Typography variant="body1" fontWeight="bold" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                            {formatCurrency(deposit.balance, currency)}
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 6 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                            Statut
                          </Typography>
                          <Chip label={getDepositStatusLabel(deposit.status)}
                            color={getDepositStatusColor(deposit.status)} size="small"
                            sx={{ mt: 0.5, fontWeight: 600, fontSize: { xs: '0.65rem', sm: '0.75rem' } }} />
                        </Grid>
                        <Grid size={{ xs: 6 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                            Remboursé
                          </Typography>
                          <Typography variant="body1" fontWeight="bold" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                            {formatCurrency(deposit.refund || 0, currency)}
                          </Typography>
                        </Grid>
                        {deposit.deductions > 0 && (
                          <Grid size={{ xs: 12 }}>
                            <Divider sx={{ my: 1 }} />
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                              Nombre de déductions: {deposit.deductions}
                            </Typography>
                          </Grid>
                        )}
                      </Grid>
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        Aucune garantie enregistrée
                      </Typography>
                    )}
                  </Paper>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Paper sx={{ p: { xs: 2, sm: 3 }, height: '100%' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <AssignmentIcon color="primary" />
                      <Typography variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.15rem' } }}>
                        Bail & Locataire
                      </Typography>
                    </Box>
                    {lease ? (
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 6 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                            Locataire
                          </Typography>
                          <Typography variant="body1" fontWeight="bold" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                            {tenant?.userId?.firstName} {tenant?.userId?.lastName}
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 6 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                            Téléphone
                          </Typography>
                          <Typography variant="body1" fontWeight="bold" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                            {tenant?.userId?.phone || '—'}
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 6 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                            Début du bail
                          </Typography>
                          <Typography variant="body1" fontWeight="bold" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                            {formatDate(lease.startDate)}
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 6 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                            Fin du bail
                          </Typography>
                          <Typography variant="body1" fontWeight="bold" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                            {formatDate(lease.endDate)}
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 6 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                            Loyer mensuel
                          </Typography>
                          <Typography variant="body1" fontWeight="bold" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                            {formatCurrency(currency === 'CDF' ? lease.monthlyRentCDF : lease.monthlyRentUSD, currency)}
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 6 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                            Restant
                          </Typography>
                          {remaining.isExpired ? (
                            <Chip label="Expiré" color="error" size="small" sx={{ mt: 0.5, fontWeight: 600 }} />
                          ) : remaining.months != null ? (
                            <Box>
                              <Typography variant="body1" fontWeight="bold" sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                                {remaining.months} mois ({remaining.days} j)
                              </Typography>
                              <LinearProgress variant="determinate"
                                value={Math.max(0, 100 - (remaining.percentage || 0))}
                                sx={{ mt: 0.5, height: 6, borderRadius: 3,
                                  bgcolor: alpha(theme.palette.primary.main, 0.1) }} />
                            </Box>
                          ) : (
                            <Typography variant="body2" color="text.secondary">—</Typography>
                          )}
                        </Grid>
                      </Grid>
                    ) : (
                      <Box sx={{ textAlign: 'center', py: 2 }}>
                        <Typography variant="body2" color="text.secondary">Aucun bail actif</Typography>
                        <Button size="small" sx={{ mt: 1 }} onClick={() => navigate('/leases')}>
                          Créer un bail
                        </Button>
                      </Box>
                    )}
                  </Paper>
                </Grid>
              </Grid>

              {/* No lease fallback */}
              {!lease && (
                <Paper sx={{ p: { xs: 3, sm: 4 }, textAlign: 'center' }}>
                  <ApartmentIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                  <Typography variant="h6" color="text.secondary">
                    Cette unité n&apos;a pas de bail actif
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Créez un bail pour commencer à suivre les paiements et les garanties.
                  </Typography>
                </Paper>
              )}
            </>
          )}
        </Box>
      )}

      {/* ═══ TAB 1 — Recent Payments ═════════════════════════════════════ */}
      {tabValue === 1 && (
        <Paper sx={{ p: { xs: 1.5, sm: 2, md: 0 } }}>
          {dashboardLoading ? (
            <Box sx={{ p: 3 }}>
              <Skeleton variant="rectangular" height={250} sx={{ borderRadius: 2 }} />
            </Box>
          ) : recentPayments.length > 0 ? (
            isMobile ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {recentPayments.map((payment) => {
                  const cfg = getPaymentStatusConfig(payment.status);
                  return (
                    <Card key={payment._id} variant="outlined">
                      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                          <Typography variant="body2" fontWeight="bold" sx={{ fontSize: '0.85rem' }}>
                            {getPaymentTypeLabel(payment.type)}
                          </Typography>
                          <Chip label={cfg.label} color={cfg.color} size="small"
                            sx={{ fontWeight: 600, fontSize: '0.65rem' }} />
                        </Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                            {displayMonth(payment.month, payment.year)}
                          </Typography>
                          <Typography variant="body2" fontWeight="bold" sx={{ fontSize: '0.85rem' }}>
                            {formatCurrency(payment.amountPaid || payment.amountDue, payment.paymentCurrency)}
                          </Typography>
                        </Box>
                        {payment.method && (
                          <Typography variant="caption" color="text.secondary">{payment.method}</Typography>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Période</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                      <TableCell sx={{ fontWeight: 700 }} align="right">Montant dû</TableCell>
                      <TableCell sx={{ fontWeight: 700 }} align="right">Montant payé</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Méthode</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Statut</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Date paiement</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recentPayments.map((payment) => {
                      const cfg = getPaymentStatusConfig(payment.status);
                      return (
                        <TableRow key={payment._id} hover>
                          <TableCell>
                            {displayMonth(payment.month, payment.year)}
                          </TableCell>
                          <TableCell>{getPaymentTypeLabel(payment.type)}</TableCell>
                          <TableCell align="right">
                            {formatCurrency(payment.amountDue, payment.paymentCurrency)}
                          </TableCell>
                          <TableCell align="right">
                            {formatCurrency(payment.amountPaid, payment.paymentCurrency)}
                          </TableCell>
                          <TableCell>{payment.method || '—'}</TableCell>
                          <TableCell>
                            <Chip label={cfg.label} color={cfg.color} size="small"
                              sx={{ fontWeight: 600, fontSize: '0.7rem' }} />
                          </TableCell>
                          <TableCell>{formatDate(payment.paidDate)}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <ReceiptIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                Aucun paiement enregistré
              </Typography>
            </Box>
          )}
        </Paper>
      )}

      {/* ═══ TAB 2 — Actifs ═════════════════════════════════════════ */}
      {tabValue === 2 && (
        <Paper sx={{ p: { xs: 1.5, sm: 2, md: 3 }, borderRadius: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight={700} sx={{ fontSize: { xs: '1rem', sm: '1.15rem' } }}>
              <AssetIcon sx={{ mr: 1, verticalAlign: 'middle', color: '#667eea' }} />
              Actifs de l'unité ({unitAssets?.length || 0})
            </Typography>
            {unitAssets?.length > 0 && (
              <Button variant="outlined" size="small" startIcon={<PdfIcon />}
                onClick={handleExportAssetsPdf}
                sx={{ borderRadius: 2, textTransform: 'none', fontSize: { xs: '0.75rem', sm: '0.85rem' } }}>
                {isMobile ? 'PDF' : 'Exporter PDF'}
              </Button>
            )}
          </Box>

          {assetsLoading ? (
            <Skeleton variant="rectangular" height={150} sx={{ borderRadius: 2 }} />
          ) : unitAssets?.length > 0 ? (
            isMobile ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {unitAssets.map((asset) => (
                  <Card key={asset._id} elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                    <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                        {asset.image?.url ? (
                          <Avatar src={asset.image.url} variant="rounded" sx={{ width: 44, height: 44 }} />
                        ) : (
                          <Avatar variant="rounded" sx={{ width: 44, height: 44, bgcolor: alpha(CATEGORY_COLORS[asset.category] || '#6b7280', 0.12) }}>
                            <AssetIcon sx={{ color: CATEGORY_COLORS[asset.category] || '#6b7280' }} />
                          </Avatar>
                        )}
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography fontWeight={600} noWrap>{asset.name}</Typography>
                          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
                            <Chip label={CATEGORY_LABELS[asset.category] || asset.category} size="small"
                              sx={{ fontSize: '0.7rem', height: 20, bgcolor: alpha(CATEGORY_COLORS[asset.category] || '#6b7280', 0.1),
                                color: CATEGORY_COLORS[asset.category] || '#6b7280' }} />
                            <Chip label={STATUS_LABELS[asset.status] || asset.status} size="small"
                              color={STATUS_COLORS[asset.status] || 'default'} sx={{ fontSize: '0.7rem', height: 20 }} />
                          </Box>
                        </Box>
                        {canManageAssets && (
                          <Box sx={{ display: 'flex', gap: 0.5 }}>
                            <IconButton size="small" onClick={() => { setEditingAsset(asset); setAssetModalOpen(true); }}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small" color="error" onClick={() => setDeleteConfirm({ open: true, asset })}>
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        )}
                      </Box>
                      {asset.purchasePrice && (
                        <Typography variant="body2" color="text.secondary">
                          Valeur: {formatCurrency(asset.purchasePrice, asset.currency)}
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ '& th': { fontWeight: 700, color: 'text.secondary', fontSize: '0.8rem' } }}>
                      <TableCell>Actif</TableCell>
                      <TableCell>Catégorie</TableCell>
                      <TableCell>État</TableCell>
                      <TableCell>Marque / Modèle</TableCell>
                      <TableCell align="right">Valeur</TableCell>
                      {canManageAssets && <TableCell align="center">Actions</TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {unitAssets.map((asset) => (
                      <TableRow key={asset._id} hover sx={{ '&:last-child td': { border: 0 } }}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            {asset.image?.url ? (
                              <Avatar src={asset.image.url} variant="rounded" sx={{ width: 36, height: 36 }} />
                            ) : (
                              <Avatar variant="rounded" sx={{ width: 36, height: 36, bgcolor: alpha(CATEGORY_COLORS[asset.category] || '#6b7280', 0.12) }}>
                                <AssetIcon sx={{ fontSize: 18, color: CATEGORY_COLORS[asset.category] || '#6b7280' }} />
                              </Avatar>
                            )}
                            <Box>
                              <Typography fontWeight={600} fontSize="0.875rem">{asset.name}</Typography>
                              {asset.serialNumber && (
                                <Typography variant="caption" color="text.secondary">S/N: {asset.serialNumber}</Typography>
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip label={CATEGORY_LABELS[asset.category] || asset.category} size="small"
                            sx={{ fontSize: '0.75rem', bgcolor: alpha(CATEGORY_COLORS[asset.category] || '#6b7280', 0.1),
                              color: CATEGORY_COLORS[asset.category] || '#6b7280' }} />
                        </TableCell>
                        <TableCell>
                          <Chip label={STATUS_LABELS[asset.status] || asset.status} size="small"
                            color={STATUS_COLORS[asset.status] || 'default'} sx={{ fontSize: '0.75rem' }} />
                        </TableCell>
                        <TableCell>
                          <Typography fontSize="0.85rem">
                            {[asset.brand, asset.model].filter(Boolean).join(' ') || '—'}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography fontWeight={600} fontSize="0.85rem">
                            {asset.purchasePrice ? formatCurrency(asset.purchasePrice, asset.currency) : '—'}
                          </Typography>
                        </TableCell>
                        {canManageAssets && (
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                              <Tooltip title="Modifier">
                                <IconButton size="small" onClick={() => { setEditingAsset(asset); setAssetModalOpen(true); }}>
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Supprimer">
                                <IconButton size="small" color="error" onClick={() => setDeleteConfirm({ open: true, asset })}>
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <AssetIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
              <Typography color="text.secondary">Aucun actif assigné à cette unité</Typography>
            </Box>
          )}
        </Paper>
      )}

      {/* ═══ TAB 2 — Actifs Modal & Confirm ════════════════════════════ */}
      <AssetModal
        open={assetModalOpen}
        onClose={() => { setAssetModalOpen(false); setEditingAsset(null); }}
        onSubmit={handleAssetSubmit}
        initialData={editingAsset ? { ...editingAsset, unitId: id, buildingId: unit?.buildingId?._id || unit?.buildingId } : { unitId: id, buildingId: unit?.buildingId?._id || unit?.buildingId }}
        loading={assetSaving}
      />
      <ConfirmModal
        open={deleteConfirm.open}
        onClose={() => setDeleteConfirm({ open: false, asset: null })}
        onConfirm={handleDeleteAsset}
        title="Supprimer l'actif"
        message={`Voulez-vous vraiment supprimer l'actif « ${deleteConfirm.asset?.name || ''} » ?`}
      />

      {/* ═══ TAB 3 — Informations ════════════════════════════════════════ */}
      {tabValue === 3 && (
        <Paper sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
          <Typography variant="h6" gutterBottom
            sx={{ fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' } }}>
            Informations générales
          </Typography>
          <Divider sx={{ my: { xs: 1.5, sm: 2 } }} />
          <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              {[
                { label: "Numéro d'unité", value: unit.unitNumber },
                { label: 'Bâtiment', value: unit.buildingId?.name },
                { label: 'Étage', value: unit.floor },
                { label: 'Type', value: unit.type },
              ].map((f) => (
                <Box key={f.label} sx={{ mb: { xs: 1.5, sm: 2 } }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    {f.label}
                  </Typography>
                  <Typography variant="body1" fontWeight="medium" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    {f.value}
                  </Typography>
                </Box>
              ))}
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box sx={{ mb: { xs: 1.5, sm: 2 } }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  Superficie
                </Typography>
                <Typography variant="body1" fontWeight="medium" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                  {unit.size}
                </Typography>
              </Box>
              <Box sx={{ mb: { xs: 1.5, sm: 2 } }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  Loyer mensuel
                </Typography>
                <Typography variant="body1" fontWeight="medium" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                  ${unit.rentAmountUSD} {unit.currentCurrency}
                </Typography>
              </Box>
              <Box sx={{ mb: { xs: 1.5, sm: 2 } }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  Statut
                </Typography>
                <Chip label={getUnitStatusLabel(unit.status)} color={getUnitStatusColor(unit.status)}
                  size="small" sx={{ fontSize: { xs: '0.7rem', sm: '0.8125rem' } }} />
              </Box>
            </Grid>
            {unit.description && (
              <Grid size={{ xs: 12 }}>
                <Box sx={{ mb: { xs: 1.5, sm: 2 } }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Description
                  </Typography>
                  <Typography variant="body1" sx={{ mt: 1, fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                    {unit.description}
                  </Typography>
                </Box>
              </Grid>
            )}
            {unit.amenities?.length > 0 && (
              <Grid size={{ xs: 12 }}>
                <Box sx={{ mb: { xs: 1.5, sm: 2 } }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom
                    sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    Commodités
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 0.75, sm: 1 }, mt: 1 }}>
                    {unit.amenities.map((a) => (
                      <Chip key={a} label={a.replace(/_/g, ' ')} size="small" color="primary"
                        variant="outlined" sx={{ fontSize: { xs: '0.65rem', sm: '0.8125rem' } }} />
                    ))}
                  </Box>
                </Box>
              </Grid>
            )}
          </Grid>
        </Paper>
      )}

      {/* ═══ TAB 4 — Photos ══════════════════════════════════════════ */}
      {tabValue === 4 && (
        <Paper sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
          {unit.images?.length > 0 ? (
            <ImageList cols={isMobile ? 2 : 3} gap={isMobile ? 8 : 16}
              sx={{ mb: 0, '& .MuiImageListItem-root': { overflow: 'hidden', borderRadius: 1 } }}>
              {unit.images.map((image, index) => (
                <ImageListItem key={index}>
                  <img src={image} alt={`Unité ${unit.unitNumber} - Photo ${index + 1}`}
                    loading="lazy" style={{ borderRadius: 8, height: isMobile ? 120 : 200, objectFit: 'cover' }} />
                </ImageListItem>
              ))}
            </ImageList>
          ) : (
            <Box sx={{ textAlign: 'center', py: { xs: 3, sm: 4 } }}>
              <Typography variant="body2" color="text.secondary"
                sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                Aucune photo disponible
              </Typography>
            </Box>
          )}
        </Paper>
      )}
    </Box>
  );
};

export default UnitDetails;
