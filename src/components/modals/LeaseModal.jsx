import { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  IconButton,
  Typography,
  Divider,
  InputAdornment,
  Alert,
  CircularProgress,
  Chip,
} from '@mui/material';
import { Close as CloseIcon, CalendarMonth as CalendarIcon, CheckCircle as CheckIcon } from '@mui/icons-material';
import { fetchAllUnits } from '../../redux/slices/unitSlice';
import { fetchAllTenants } from '../../redux/slices/tenantSlice';
import { fetchBuildings } from '../../redux/slices/buildingSlice';
import { paymentService } from '../../services/api';

const depositStatuses = [
  { value: 'pending', label: 'En attente' },
  { value: 'paid', label: 'Payé' },
  { value: 'partially_paid', label: 'Partiellement payé' },
  { value: 'refunded', label: 'Remboursé' },
];

const leaseStatuses = [
  { value: 'pending', label: 'En attente' },
  { value: 'active', label: 'Actif' },
  { value: 'ended', label: 'Terminé' },
  { value: 'terminated', label: 'Résilié' },
  { value: 'renewed', label: 'Renouvelé' },
];

const LeaseModal = ({ open, onClose, lease, onSubmit }) => {
  const dispatch = useDispatch();
  const { buildings } = useSelector((state) => state.buildings);
  const { allUnits } = useSelector((state) => state.units);
  const { allTenants } = useSelector((state) => state.tenants);
  const { isLoading } = useSelector((state) => state.leases);

  const units = useMemo(() => allUnits || [], [allUnits]);
  const tenants = useMemo(() => allTenants || [], [allTenants]);

  const [formData, setFormData] = useState({
    tenantId: '',
    buildingId: '',
    unitId: '',
    startDate: '',
    endDate: '',
    depositAmount: '',
    depositStatus: 'pending',
    depositPaidDate: '',
    monthlyRentUSD: '',
    monthlyRentCDF: '',
    currency: 'USD',
    status: 'pending',
    terms: '',
    notes: '',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [availableUnits, setAvailableUnits] = useState([]);
  const [durationMonths, setDurationMonths] = useState(0);
  const [existingDeposit, setExistingDeposit] = useState(null);
  const [loadingDeposit, setLoadingDeposit] = useState(false);
  const [existingRentPayments, setExistingRentPayments] = useState([]);
  const [rentPaymentPreview, setRentPaymentPreview] = useState(null);

  useEffect(() => {
    if (open) {
      dispatch(fetchBuildings());
      dispatch(fetchAllUnits());
      dispatch(fetchAllTenants());
    }
  }, [dispatch, open]);

  useEffect(() => {
    if (lease) {
      setFormData({
        tenantId: lease.tenantId?._id || lease.tenantId || '',
        buildingId: lease.buildingId?._id || lease.buildingId || '',
        unitId: lease.unitId?._id || lease.unitId || '',
        startDate: lease.startDate ? new Date(lease.startDate).toISOString().split('T')[0] : '',
        endDate: lease.endDate ? new Date(lease.endDate).toISOString().split('T')[0] : '',
        depositAmount: lease.depositAmount || '',
        depositStatus: lease.depositStatus || 'pending',
        depositPaidDate: lease.depositPaidDate ? new Date(lease.depositPaidDate).toISOString().split('T')[0] : '',
        monthlyRentUSD: lease.monthlyRentUSD || '',
        monthlyRentCDF: lease.monthlyRentCDF || '',
        currency: lease.currency || 'USD',
        status: lease.status || 'pending',
        terms: lease.terms || '',
        notes: lease.notes || '',
      });
    } else {
      setFormData({
        tenantId: '',
        buildingId: '',
        unitId: '',
        startDate: '',
        endDate: '',
        depositAmount: '',
        depositStatus: 'pending',
        depositPaidDate: '',
        monthlyRentUSD: '',
        monthlyRentCDF: '',
        currency: 'USD',
        status: 'pending',
        terms: '',
        notes: '',
      });
    }
    setErrors({});
    setServerError('');
  }, [lease, open]);

  // Find the unit assigned to the currently selected tenant
  const selectedTenantUnitId = useMemo(() => {
    if (!formData.tenantId) return null;
    const tenant = tenants.find((t) => t._id === formData.tenantId);
    return tenant?.unitId?._id || tenant?.unitId || null;
  }, [formData.tenantId, tenants]);

  useEffect(() => {
    if (formData.buildingId) {
      const filtered = units.filter(
        (unit) => 
          (unit.buildingId?._id || unit.buildingId) === formData.buildingId &&
          (unit.status === 'vacant' || unit._id === formData.unitId || unit._id === selectedTenantUnitId)
      );
      setAvailableUnits(filtered);
    } else {
      setAvailableUnits([]);
    }
  }, [formData.buildingId, units, formData.unitId, selectedTenantUnitId]);

  useEffect(() => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const diffTime = Math.abs(end - start);
      const diffMonths = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 30));
      setDurationMonths(diffMonths);
    } else {
      setDurationMonths(0);
    }
  }, [formData.startDate, formData.endDate]);

  useEffect(() => {
    if (formData.unitId && !lease) {
      const selectedUnit = units.find((u) => u._id === formData.unitId);
      if (selectedUnit) {
        setFormData((prev) => ({
          ...prev,
          monthlyRentUSD: selectedUnit.rentAmountUSD || '',
          currency: selectedUnit.currentCurrency || 'USD',
        }));
      }
    }
  }, [formData.unitId, units, lease]);

  // Fetch existing deposit payment when tenant is selected
  useEffect(() => {
    const fetchTenantDeposit = async () => {
      if (!formData.tenantId || lease) {
        setExistingDeposit(null);
        return;
      }
      
      setLoadingDeposit(true);
      try {
        const response = await paymentService.getAll({
          tenantId: formData.tenantId,
          type: 'deposit',
          status: 'paid',
          limit: 1,
        });
        
        const deposits = response.data?.data || [];
        if (deposits.length > 0) {
          const deposit = deposits[0];
          setExistingDeposit(deposit);
          // Auto-fill deposit info from the payment
          setFormData((prev) => ({
            ...prev,
            depositAmount: deposit.amountPaid || deposit.amountDue || prev.depositAmount,
            depositStatus: 'paid',
            depositPaidDate: deposit.paidDate 
              ? new Date(deposit.paidDate).toISOString().split('T')[0] 
              : new Date().toISOString().split('T')[0],
          }));
        } else {
          setExistingDeposit(null);
        }
      } catch (err) {
        console.error('Error fetching deposit:', err);
        setExistingDeposit(null);
      } finally {
        setLoadingDeposit(false);
      }
    };

    fetchTenantDeposit();
  }, [formData.tenantId, lease]);

  // Fetch existing rent payments when tenant is selected
  useEffect(() => {
    const fetchTenantRentPayments = async () => {
      if (!formData.tenantId || lease) {
        setExistingRentPayments([]);
        setRentPaymentPreview(null);
        return;
      }
      
      try {
        const response = await paymentService.getAll({
          tenantId: formData.tenantId,
          type: 'rent',
          status: 'paid',
          limit: 100,
        });
        
        const rentPayments = response.data?.data || [];
        setExistingRentPayments(rentPayments);
      } catch (err) {
        console.error('Error fetching rent payments:', err);
        setExistingRentPayments([]);
      }
    };

    fetchTenantRentPayments();
  }, [formData.tenantId, lease]);

  // Calculate rent payment preview based on existing payments and monthly rent
  useEffect(() => {
    const monthlyRent = formData.currency === 'USD' 
      ? parseFloat(formData.monthlyRentUSD) || 0
      : parseFloat(formData.monthlyRentCDF) || 0;

    if (existingRentPayments.length === 0 || monthlyRent <= 0 || !formData.startDate) {
      setRentPaymentPreview(null);
      return;
    }

    // Calculate total rent paid
    const totalPaid = existingRentPayments.reduce((sum, p) => sum + (p.amountPaid || 0), 0);
    const fullMonths = Math.floor(totalPaid / monthlyRent);
    const remainder = totalPaid % monthlyRent;

    // Generate month labels from start date
    const MONTHS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 
                       'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const startDate = new Date(formData.startDate);
    const months = [];
    let curMonth = startDate.getMonth();
    let curYear = startDate.getFullYear();

    for (let i = 0; i < fullMonths; i++) {
      months.push({
        label: `${MONTHS_FR[curMonth]} ${curYear}`,
        amount: monthlyRent,
        status: 'paid',
      });
      curMonth++;
      if (curMonth > 11) {
        curMonth = 0;
        curYear++;
      }
    }

    // Add partial month if remainder
    if (remainder > 0) {
      months.push({
        label: `${MONTHS_FR[curMonth]} ${curYear}`,
        amount: remainder,
        status: 'partial',
        remaining: monthlyRent - remainder,
      });
    }

    setRentPaymentPreview({
      totalPaid,
      fullMonths,
      remainder,
      months,
      monthlyRent,
      currency: formData.currency,
    });
  }, [existingRentPayments, formData.monthlyRentUSD, formData.monthlyRentCDF, formData.currency, formData.startDate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    
    // When tenant is selected, auto-fill building and unit from their assignment
    if (name === 'tenantId' && value && !lease) {
      const tenant = tenants.find((t) => t._id === value);
      if (tenant) {
        const tenantUnit = units.find(
          (u) => u._id === (tenant.unitId?._id || tenant.unitId)
        );
        if (tenantUnit) {
          const bId = tenantUnit.buildingId?._id || tenantUnit.buildingId;
          setFormData((prev) => ({
            ...prev,
            tenantId: value,
            buildingId: bId || prev.buildingId,
            unitId: tenantUnit._id || prev.unitId,
          }));
        }
      }
    }

    if (name === 'buildingId') {
      setFormData((prev) => ({
        ...prev,
        unitId: '',
      }));
    }
    
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.tenantId) {
      newErrors.tenantId = 'Le locataire est requis';
    }
    if (!formData.buildingId) {
      newErrors.buildingId = 'L\'immeuble est requis';
    }
    if (!formData.unitId) {
      newErrors.unitId = 'L\'unité est requise';
    }
    if (!formData.startDate) {
      newErrors.startDate = 'La date de début est requise';
    }
    if (!formData.endDate) {
      newErrors.endDate = 'La date de fin est requise';
    }
    
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      if (end <= start) {
        newErrors.endDate = 'La date de fin doit être après la date de début';
      }
    }

    if (formData.depositAmount && formData.depositAmount < 0) {
      newErrors.depositAmount = 'Le dépôt ne peut pas être négatif';
    }
    
    if (formData.currency === 'USD') {
      if (!formData.monthlyRentUSD || formData.monthlyRentUSD <= 0) {
        newErrors.monthlyRentUSD = 'Le loyer mensuel est requis et doit être supérieur à 0';
      }
    } else {
      if (!formData.monthlyRentCDF || formData.monthlyRentCDF <= 0) {
        newErrors.monthlyRentCDF = 'Le loyer mensuel est requis et doit être supérieur à 0';
      }
    }

    if (formData.depositStatus === 'paid' && !formData.depositPaidDate) {
      newErrors.depositPaidDate = 'La date de paiement du dépôt est requise';
    }

    if (formData.terms && formData.terms.length > 2000) {
      newErrors.terms = 'Les termes ne peuvent pas dépasser 2000 caractères';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (validate()) {
      setServerError('');
      const submitData = { ...formData };
      
      if (submitData.monthlyRentUSD === '' || submitData.monthlyRentUSD === null) {
        delete submitData.monthlyRentUSD;
      }
      if (submitData.monthlyRentCDF === '' || submitData.monthlyRentCDF === null) {
        delete submitData.monthlyRentCDF;
      }
      if (submitData.depositAmount === '' || submitData.depositAmount === null) {
        delete submitData.depositAmount;
      }
      
      try {
        await onSubmit(submitData);
      } catch (error) {
        if (error?.errors && Array.isArray(error.errors)) {
          const fieldErrors = {};
          error.errors.forEach(err => {
            if (err.path) {
              fieldErrors[err.path] = err.msg;
            }
          });
          setErrors(prev => ({ ...prev, ...fieldErrors }));
        }
        setServerError(error?.message || 'Une erreur est survenue');
      }
    }
  };

  const getTenantName = (tenantId) => {
    const tenant = tenants.find((t) => t._id === tenantId);
    if (tenant && tenant.userId) {
      return `${tenant.userId.firstName} ${tenant.userId.lastName}`;
    }
    return '';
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
            {lease ? 'Modifier le contrat' : 'Nouveau contrat de location'}
          </Typography>
          <IconButton onClick={onClose} size="small" sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            fullWidth
            select
            label="Locataire"
            name="tenantId"
            value={formData.tenantId}
            onChange={handleChange}
            error={!!errors.tenantId}
            helperText={errors.tenantId}
            required
            InputLabelProps={{ shrink: true }}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="" disabled>Sélectionner un locataire</MenuItem>
            {tenants.map((tenant) => (
              <MenuItem key={tenant._id} value={tenant._id}>
                {getTenantName(tenant._id)} - {tenant.unitId?.unitNumber || 'Aucune unité'}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            select
            label="Immeuble"
            name="buildingId"
            value={formData.buildingId}
            onChange={handleChange}
            error={!!errors.buildingId}
            helperText={errors.buildingId}
            required
            InputLabelProps={{ shrink: true }}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="" disabled>Sélectionner un immeuble</MenuItem>
            {buildings.map((building) => (
              <MenuItem key={building._id} value={building._id}>
                {building.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            select
            label="Unité"
            name="unitId"
            value={availableUnits.some(u => u._id === formData.unitId) ? formData.unitId : ''}
            onChange={handleChange}
            error={!!errors.unitId}
            helperText={errors.unitId}
            required
            disabled={!formData.buildingId}
            InputLabelProps={{ shrink: true }}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="" disabled>Sélectionner une unité</MenuItem>
            {availableUnits.map((unit) => (
              <MenuItem key={unit._id} value={unit._id}>
                {unit.unitNumber} - {unit.type} - ${unit.rentAmountUSD || 0}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            type="date"
            label="Date de début"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
            error={!!errors.startDate}
            helperText={errors.startDate}
            required
            InputLabelProps={{ shrink: true }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <CalendarIcon />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            type="date"
            label="Date de fin"
            name="endDate"
            value={formData.endDate}
            onChange={handleChange}
            error={!!errors.endDate}
            helperText={errors.endDate}
            required
            InputLabelProps={{ shrink: true }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <CalendarIcon />
                </InputAdornment>
              ),
            }}
          />

          {durationMonths > 0 && (
            <Alert severity="info">
              Durée du contrat: <strong>{durationMonths} mois</strong>
            </Alert>
          )}

          <TextField
            fullWidth
            select
            label="Devise"
            name="currency"
            value={formData.currency}
            onChange={handleChange}
            required
            InputLabelProps={{ shrink: true }}
          >
            <MenuItem value="USD">USD ($)</MenuItem>
            <MenuItem value="CDF">CDF (FC)</MenuItem>
          </TextField>

          <TextField
            fullWidth
            type="number"
            label={formData.currency === 'USD' ? 'Loyer mensuel (USD)' : 'Loyer mensuel (CDF)'}
            name={formData.currency === 'USD' ? 'monthlyRentUSD' : 'monthlyRentCDF'}
            value={formData.currency === 'USD' ? formData.monthlyRentUSD : formData.monthlyRentCDF}
            onChange={handleChange}
            error={!!errors.monthlyRentUSD || !!errors.monthlyRentCDF}
            helperText={errors.monthlyRentUSD || errors.monthlyRentCDF}
            required
            InputLabelProps={{ shrink: true }}
            InputProps={{
              startAdornment: <InputAdornment position="start">{formData.currency === 'USD' ? '$' : 'FC'}</InputAdornment>,
              inputProps: { min: 0, step: 0.01 }
            }}
          />

          <Box>
            <TextField
              fullWidth
              type="number"
              label="Montant du dépôt"
              name="depositAmount"
              value={formData.depositAmount}
              onChange={handleChange}
              error={!!errors.depositAmount}
              helperText={
                existingDeposit
                  ? `Pré-rempli depuis le paiement du ${new Date(existingDeposit.paidDate || existingDeposit.createdAt).toLocaleDateString('fr-FR')}`
                  : errors.depositAmount
              }
              InputLabelProps={{ shrink: true }}
              InputProps={{
                startAdornment: <InputAdornment position="start">{formData.currency === 'USD' ? '$' : 'FC'}</InputAdornment>,
                endAdornment: loadingDeposit ? (
                  <InputAdornment position="end">
                    <CircularProgress size={20} />
                  </InputAdornment>
                ) : existingDeposit ? (
                  <InputAdornment position="end">
                    <Chip
                      icon={<CheckIcon sx={{ fontSize: 14 }} />}
                      label="Payé"
                      size="small"
                      color="success"
                      sx={{ height: 24, fontSize: '0.7rem' }}
                    />
                  </InputAdornment>
                ) : null,
                inputProps: { min: 0, step: 0.01 }
              }}
              sx={existingDeposit ? {
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'success.50',
                  '& fieldset': { borderColor: 'success.main' },
                },
              } : {}}
            />
          </Box>

          <TextField
            fullWidth
            select
            label="Statut du dépôt"
            name="depositStatus"
            value={formData.depositStatus}
            onChange={handleChange}
            InputLabelProps={{ shrink: true }}
          >
            {depositStatuses.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            type="date"
            label="Date de paiement du dépôt"
            name="depositPaidDate"
            value={formData.depositPaidDate}
            onChange={handleChange}
            error={!!errors.depositPaidDate}
            helperText={errors.depositPaidDate}
            InputLabelProps={{ shrink: true }}
            disabled={formData.depositStatus !== 'paid'}
          />

          {/* Rent Payment Preview */}
          {rentPaymentPreview && rentPaymentPreview.months.length > 0 && (
            <Box sx={{ 
              p: 2, 
              bgcolor: 'success.50', 
              borderRadius: 2, 
              border: '1px solid',
              borderColor: 'success.main',
              gridColumn: '1 / -1',
            }}>
              <Typography variant="subtitle2" color="success.dark" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CheckIcon sx={{ fontSize: 18 }} />
                Loyers existants détectés
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                Ce locataire a déjà payé <strong>{rentPaymentPreview.currency === 'USD' ? '$' : 'FC'} {rentPaymentPreview.totalPaid.toLocaleString()}</strong> en loyer.
                {rentPaymentPreview.fullMonths > 0 && (
                  <> Cela couvre <strong>{rentPaymentPreview.fullMonths} mois</strong> complet{rentPaymentPreview.fullMonths > 1 ? 's' : ''}.</>
                )}
                {rentPaymentPreview.remainder > 0 && (
                  <> Reste partiel: <strong>{rentPaymentPreview.currency === 'USD' ? '$' : 'FC'} {rentPaymentPreview.remainder.toLocaleString()}</strong>.</>
                )}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {rentPaymentPreview.months.map((m, idx) => (
                  <Chip
                    key={idx}
                    label={m.status === 'paid' ? m.label : `${m.label} (partiel)`}
                    size="small"
                    color={m.status === 'paid' ? 'success' : 'warning'}
                    variant={m.status === 'paid' ? 'filled' : 'outlined'}
                    sx={{ fontSize: '0.7rem' }}
                  />
                ))}
              </Box>
            </Box>
          )}

          <TextField
            fullWidth
            select
            label="Statut du contrat"
            name="status"
            value={formData.status}
            onChange={handleChange}
            required
            InputLabelProps={{ shrink: true }}
          >
            {leaseStatuses.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            multiline
            rows={4}
            label="Termes et conditions"
            name="terms"
            value={formData.terms}
            onChange={handleChange}
            error={!!errors.terms}
            helperText={errors.terms || `${formData.terms.length}/2000 caractères`}
            placeholder="Définissez les termes du contrat, les règles, les responsabilités..."
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            fullWidth
            multiline
            rows={2}
            label="Notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Notes additionnelles..."
            InputLabelProps={{ shrink: true }}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        {serverError && (
          <Alert severity="error" sx={{ flex: 1, mr: 2, borderRadius: 2 }}>
            {serverError}
          </Alert>
        )}
        <Button 
          onClick={onClose} 
          disabled={isLoading}
          variant="outlined"
          sx={{ borderRadius: 2, px: 3 }}
        >
          Annuler
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant="contained"
          disabled={isLoading}
          startIcon={isLoading ? <CircularProgress size={20} /> : null}
          sx={{
            borderRadius: 2,
            px: 3,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #5a6fd6 0%, #6a4192 100%)',
            },
          }}
        >
          {isLoading ? 'Chargement...' : (lease ? 'Mettre à jour' : 'Créer le contrat')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default LeaseModal;
