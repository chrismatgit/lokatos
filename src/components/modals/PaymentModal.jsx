import { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  IconButton,
  Typography,
  Alert,
  Autocomplete,
  MenuItem,
  Chip,
  Divider,
  Paper,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Close as CloseIcon,
  SplitscreenRounded as SplitIcon,
  CheckCircle as CheckIcon,
  Schedule as PendingIcon,
  PieChart as PartialIcon,
} from '@mui/icons-material';
import { fetchAllTenants } from '../../redux/slices/tenantSlice';
import LoadingButton from '../common/LoadingButton';

const paymentTypes = [
  { value: 'rent', label: 'Loyer' },
  { value: 'deposit', label: 'Dépôt de garantie' },
  { value: 'utility', label: 'Services publics' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'other', label: 'Autre' },
];

const paymentMethods = [
  { value: 'cash', label: 'Espèces' },
  { value: 'bank_transfer', label: 'Virement bancaire' },
  { value: 'mobile_money', label: 'Mobile Money' },
  { value: 'check', label: 'Chèque' },
  { value: 'card', label: 'Carte bancaire' },
];

const currencies = [
  { value: 'USD', label: 'USD ($)' },
  { value: 'CDF', label: 'CDF (FC)' },
];

const paymentStatuses = [
  { value: 'paid', label: 'Payé' },
  { value: 'pending', label: 'En attente' },
  { value: 'partial', label: 'Partiel' },
  { value: 'late', label: 'En retard' },
  { value: 'cancelled', label: 'Annulé' },
];

const MONTH_NAMES_FR = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

const MONTH_SHORT = [
  'Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin',
  'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc',
];

const monthNameToIndex = (name) => {
  const idx = MONTH_NAMES_FR.indexOf((name || '').toLowerCase());
  return idx >= 0 ? idx : new Date().getMonth();
};

const formatCurrency = (amount, cur = 'USD') =>
  cur === 'CDF'
    ? `${Number(amount).toLocaleString('fr-FR')} FC`
    : `$${Number(amount).toLocaleString('fr-FR')}`;

const PaymentModal = ({ open, onClose, payment, onSubmit, onSubmitBulk, tenant, loading = false }) => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const { allTenants } = useSelector((state) => state.tenants);
  const [selectedTenant, setSelectedTenant] = useState(tenant || null);
  const [formData, setFormData] = useState({
    type: 'rent',
    amount: '',
    currency: 'USD',
    paymentMethod: 'cash',
    paymentDate: new Date().toISOString().split('T')[0],
    status: 'paid',
    transactionReference: '',
    notes: '',
    month: new Date().toLocaleString('fr-FR', { month: 'long' }),
    year: new Date().getFullYear(),
  });

  const [errors, setErrors] = useState({});

  // Fetch all tenants when modal opens
  useEffect(() => {
    if (open) {
      dispatch(fetchAllTenants());
    }
  }, [dispatch, open]);

  useEffect(() => {
    if (open) {
      if (payment) {
        setFormData({
          type: payment.type || 'rent',
          amount: payment.amountPaid || payment.amount || '',
          currency: payment.paymentCurrency || payment.currency || 'USD',
          paymentMethod: payment.method || payment.paymentMethod || 'cash',
          paymentDate: payment.paidDate || payment.paymentDate ? new Date(payment.paidDate || payment.paymentDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          status: payment.status === 'paid' ? 'paid' : 'pending',
          transactionReference: payment.referenceNumber || payment.transactionReference || '',
          notes: payment.notes || '',
          month: payment.month || new Date().toLocaleString('fr-FR', { month: 'long' }),
          year: payment.year || new Date().getFullYear(),
        });
        if (payment.tenantId) {
          setSelectedTenant(payment.tenantId);
        }
      } else {
        setFormData({
          type: 'rent',
          amount: '',
          currency: 'USD',
          paymentMethod: 'cash',
          paymentDate: new Date().toISOString().split('T')[0],
          status: 'paid',
          transactionReference: '',
          notes: '',
          month: new Date().toLocaleString('fr-FR', { month: 'long' }),
          year: new Date().getFullYear(),
        });
        setSelectedTenant(tenant || null);
      }
      setErrors({});
    }
  }, [payment, tenant, open]);

  // ── Resolve lease and monthly rent ──────────────────────────────────────
  const leaseInfo = useMemo(() => {
    if (!selectedTenant) return null;
    const activeLease = selectedTenant?.activeLease;
    const leaseObj = Array.isArray(activeLease) ? activeLease[0] : activeLease;
    if (!leaseObj) return null;
    const cur = formData.currency || leaseObj.currency || 'USD';
    const rent = cur === 'CDF'
      ? (leaseObj.monthlyRentCDF || 0)
      : (leaseObj.monthlyRentUSD || 0);
    return { lease: leaseObj, rent, currency: cur };
  }, [selectedTenant, formData.currency]);

  // ── Split calculation ───────────────────────────────────────────────────
  const splitPreview = useMemo(() => {
    if (!leaseInfo || formData.type !== 'rent' || payment) return null;
    const { rent, currency: cur } = leaseInfo;
    if (rent <= 0) return null;
    const amount = parseFloat(formData.amount) || 0;
    if (amount <= rent) return null; // single month — no split

    const fullMonths = Math.floor(amount / rent);
    const remainder = Math.round((amount - fullMonths * rent) * 100) / 100;
    const totalMonths = remainder > 0 ? fullMonths + 1 : fullMonths;

    // Build month entries starting from formData.month / year
    let mIdx = monthNameToIndex(formData.month);
    let yr = parseInt(formData.year) || new Date().getFullYear();
    const months = [];

    for (let i = 0; i < totalMonths; i++) {
      const isPartial = i === fullMonths && remainder > 0;
      months.push({
        idx: mIdx,
        year: yr,
        label: `${MONTH_SHORT[mIdx]} ${yr}`,
        fullLabel: `${MONTH_NAMES_FR[mIdx]} ${yr}`,
        amount: isPartial ? remainder : rent,
        isPartial,
      });
      mIdx++;
      if (mIdx > 11) { mIdx = 0; yr++; }
    }

    return { fullMonths, remainder, totalMonths, months, monthlyRent: rent, currency: cur };
  }, [leaseInfo, formData.type, formData.amount, formData.month, formData.year, payment]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!selectedTenant) {
      newErrors.tenant = 'Le locataire est requis';
    }
    if (!formData.type) {
      newErrors.type = 'Le type de paiement est requis';
    }
    if (!formData.amount || formData.amount <= 0) {
      newErrors.amount = 'Le montant doit être supérieur à 0';
    }
    if (!formData.currency) {
      newErrors.currency = 'La devise est requise';
    }
    if (!formData.paymentMethod) {
      newErrors.paymentMethod = 'La méthode de paiement est requise';
    }
    if (!formData.paymentDate) {
      newErrors.paymentDate = 'La date de paiement est requise';
    }
    if (!formData.status) {
      newErrors.status = 'Le statut est requis';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const activeLease = selectedTenant?.activeLease;
    const leaseObj = Array.isArray(activeLease) ? activeLease[0] : activeLease;
    const tenantLeaseId = selectedTenant?.leaseId?._id || selectedTenant?.leaseId
      || leaseObj?._id || leaseObj || null;

    // ── Bulk split path ──────────────────────────────────────────────────
    if (splitPreview && onSubmitBulk) {
      const bulkData = {
        tenantId: selectedTenant?._id,
        unitId: selectedTenant?.unitId?._id || selectedTenant?.unitId,
        buildingId: selectedTenant?.buildingId?._id || selectedTenant?.buildingId,
        leaseId: tenantLeaseId,
        totalAmount: parseFloat(formData.amount),
        startMonth: formData.month,
        startYear: formData.year,
        currency: formData.currency,
        method: formData.paymentMethod,
        referenceNumber: formData.transactionReference,
        notes: formData.notes,
        paymentDate: formData.paymentDate,
        status: formData.status,
      };
      onSubmitBulk(bulkData);
      return;
    }

    // ── Single payment path ──────────────────────────────────────────────
    const submitData = {
      tenantId: selectedTenant?._id,
      unitId: selectedTenant?.unitId?._id || selectedTenant?.unitId,
      buildingId: selectedTenant?.buildingId?._id || selectedTenant?.buildingId,
      ...(tenantLeaseId ? { leaseId: tenantLeaseId } : {}),
      type: formData.type,
      amountDue: parseFloat(formData.amount),
      amountPaid: formData.status === 'paid' ? parseFloat(formData.amount) : 0,
      paymentCurrency: formData.currency,
      method: formData.paymentMethod,
      referenceNumber: formData.transactionReference,
      month: formData.month,
      year: formData.year,
      dueDate: new Date(formData.paymentDate),
      paidDate: formData.status === 'paid' ? new Date(formData.paymentDate) : null,
      status: formData.status,
      notes: formData.notes,
    };
    onSubmit(submitData);
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        }
      }}
    >
      <DialogTitle 
        sx={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          py: 2,
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" fontWeight={600}>
            {payment ? 'Modifier le paiement' : 'Nouveau paiement'}
          </Typography>
          <IconButton onClick={onClose} size="small" sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {!tenant && (
            <Autocomplete
              options={allTenants || []}
              getOptionLabel={(option) => 
                `${option.userId?.firstName} ${option.userId?.lastName} - ${option.unitId?.unitNumber || 'Pas d\'unité'}`
              }
              value={selectedTenant}
              onChange={(e, newValue) => {
                setSelectedTenant(newValue);
                if (errors.tenant) {
                  setErrors((prev) => ({ ...prev, tenant: '' }));
                }
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Sélectionner un locataire"
                  error={!!errors.tenant}
                  helperText={errors.tenant}
                  required
                />
              )}
            />
          )}

          {tenant && (
            <Alert severity="info">
              <Typography variant="body2">
                <strong>Locataire:</strong> {tenant.userId?.firstName} {tenant.userId?.lastName}
                {tenant.unitId?.unitNumber && (
                  <> - <strong>Unité:</strong> {tenant.unitId.unitNumber}</>
                )}
              </Typography>
            </Alert>
          )}

          <TextField
            fullWidth
            select
            label="Type de paiement"
            name="type"
            value={formData.type}
            onChange={handleChange}
            error={!!errors.type}
            helperText={errors.type}
            required
            InputLabelProps={{ shrink: true }}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="" disabled>Sélectionner un type</MenuItem>
            {paymentTypes.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            type="number"
            label="Montant"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            error={!!errors.amount}
            helperText={
              errors.amount
                ? errors.amount
                : leaseInfo && formData.type === 'rent'
                ? `Loyer mensuel: ${formatCurrency(leaseInfo.rent, leaseInfo.currency)} — saisissez un montant supérieur pour répartir sur plusieurs mois`
                : undefined
            }
            required
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            select
            label="Devise"
            name="currency"
            value={formData.currency}
            onChange={handleChange}
            error={!!errors.currency}
            helperText={errors.currency}
            required
            InputLabelProps={{ shrink: true }}
          >
            {currencies.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            select
            label="Méthode de paiement"
            name="paymentMethod"
            value={formData.paymentMethod}
            onChange={handleChange}
            error={!!errors.paymentMethod}
            helperText={errors.paymentMethod}
            required
            InputLabelProps={{ shrink: true }}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="" disabled>Sélectionner une méthode</MenuItem>
            {paymentMethods.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            label="Date de paiement"
            name="paymentDate"
            type="date"
            value={formData.paymentDate}
            onChange={handleChange}
            error={!!errors.paymentDate}
            helperText={errors.paymentDate}
            required
            InputLabelProps={{
              shrink: true,
            }}
          />

          <TextField
            fullWidth
            select
            label="Statut"
            name="status"
            value={formData.status}
            onChange={handleChange}
            error={!!errors.status}
            helperText={errors.status}
            required
            InputLabelProps={{ shrink: true }}
          >
            {paymentStatuses.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            label="Référence de transaction"
            name="transactionReference"
            value={formData.transactionReference}
            onChange={handleChange}
            placeholder="Ex: TRX123456, Chèque n°..."
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            label="Notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            multiline
            rows={3}
            placeholder="Notes additionnelles..."
            InputLabelProps={{ shrink: true }}
          />

          {/* ── Split Preview ─────────────────────────────────────── */}
          {splitPreview && (
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: 2,
                border: `2px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                bgcolor: alpha(theme.palette.primary.main, 0.03),
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <SplitIcon sx={{ color: theme.palette.primary.main }} />
                <Typography variant="subtitle2" fontWeight={700} color="primary">
                  Répartition sur {splitPreview.totalMonths} mois
                </Typography>
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Le montant de {formatCurrency(parseFloat(formData.amount), splitPreview.currency)} sera réparti
                en <strong>{splitPreview.fullMonths}</strong> mois complet{'(s)'}
                {splitPreview.remainder > 0 && (
                  <> + <strong>1</strong> mois partiel ({formatCurrency(splitPreview.remainder, splitPreview.currency)})</>
                )}
              </Typography>

              {/* Visual month boxes */}
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
                {splitPreview.months.map((m, i) => (
                  <Box
                    key={i}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      px: 1.5,
                      py: 1,
                      borderRadius: 2,
                      bgcolor: m.isPartial
                        ? alpha(theme.palette.warning.main, 0.12)
                        : alpha(theme.palette.success.main, 0.12),
                      border: `1px solid ${m.isPartial
                        ? alpha(theme.palette.warning.main, 0.4)
                        : alpha(theme.palette.success.main, 0.4)
                      }`,
                      minWidth: 80,
                      transition: 'transform 0.15s',
                      '&:hover': { transform: 'scale(1.05)' },
                    }}
                  >
                    <Typography
                      variant="caption"
                      fontWeight={700}
                      sx={{ fontSize: '0.75rem', color: m.isPartial ? 'warning.dark' : 'success.dark' }}
                    >
                      {m.label}
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      sx={{ fontSize: '0.85rem', mt: 0.25 }}
                    >
                      {formatCurrency(m.amount, splitPreview.currency)}
                    </Typography>
                    <Chip
                      icon={m.isPartial ? <PartialIcon sx={{ fontSize: 14 }} /> : <CheckIcon sx={{ fontSize: 14 }} />}
                      label={m.isPartial ? 'Partiel' : 'Complet'}
                      size="small"
                      color={m.isPartial ? 'warning' : 'success'}
                      variant="outlined"
                      sx={{ mt: 0.5, height: 22, fontSize: '0.65rem', fontWeight: 600 }}
                    />
                  </Box>
                ))}
              </Box>

              <Divider sx={{ my: 1 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="caption" color="text.secondary">
                  Loyer mensuel: {formatCurrency(splitPreview.monthlyRent, splitPreview.currency)}
                </Typography>
                <Typography variant="body2" fontWeight={700}>
                  Total: {formatCurrency(parseFloat(formData.amount), splitPreview.currency)}
                </Typography>
              </Box>
            </Paper>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button 
          onClick={onClose}
          variant="outlined"
          disabled={loading}
          sx={{ borderRadius: 2, px: 3 }}
        >
          Annuler
        </Button>
        <LoadingButton 
          onClick={handleSubmit} 
          variant="contained"
          loading={loading}
          startIcon={splitPreview ? <SplitIcon /> : undefined}
          sx={{
            borderRadius: 2,
            px: 3,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4192 100%)',
            },
          }}
        >
          {payment
            ? 'Mettre à jour'
            : splitPreview
            ? `Répartir sur ${splitPreview.totalMonths} mois`
            : 'Enregistrer'}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
};

export default PaymentModal;
