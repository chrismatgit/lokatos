import { useState, useEffect } from 'react';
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
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Menu,
  TablePagination,
  Card,
  CardContent,
  Snackbar,
  Alert,
  Avatar,
  alpha,
  useTheme,
  useMediaQuery,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Receipt as ReceiptIcon,
  TrendingUp,
  AttachMoney as MoneyIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Home as HomeIcon,
  MeetingRoom as UnitIcon,
  CalendarMonth as CalendarIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  fetchExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from '../../redux/slices/expenseSlice';
import { fetchBuildings } from '../../redux/slices/buildingSlice';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';
import ExpenseModal from '../../components/modals/ExpenseModal';
import { usePermissions } from '../../hooks/usePermissions';

const EXPENSE_TYPE_LABELS = {
  repair: 'Réparation',
  cleaning: 'Nettoyage',
  security: 'Sécurité',
  electricity: 'Électricité',
  water: 'Eau',
  insurance: 'Assurance',
  tax: 'Taxes',
  maintenance: 'Maintenance',
  deposit_refund: 'Remb. Dépôt',
  other: 'Autre',
};

const EXPENSE_TYPE_COLORS = {
  repair: '#ef4444',
  cleaning: '#10b981',
  security: '#6366f1',
  electricity: '#f59e0b',
  water: '#3b82f6',
  insurance: '#8b5cf6',
  tax: '#ec4899',
  maintenance: '#14b8a6',
  deposit_refund: '#f97316',
  other: '#6b7280',
};

const Expenses = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { expenses, isLoading, pagination } = useSelector((state) => state.expenses);
  const { buildings } = useSelector((state) => state.buildings);
  const { can, isAdmin, isManager, isAccountant } = usePermissions();

  const canManageExpenses = can?.createPayment || isAdmin || isManager || isAccountant;

  const [typeFilter, setTypeFilter] = useState('all');
  const [buildingFilter, setBuildingFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Fetch data
  useEffect(() => {
    dispatch(fetchBuildings({ limit: 100 }));
  }, [dispatch]);

  useEffect(() => {
    const params = {
      page: page + 1,
      limit: rowsPerPage,
    };
    if (typeFilter !== 'all') params.type = typeFilter;
    if (buildingFilter !== 'all') params.buildingId = buildingFilter;
    dispatch(fetchExpenses(params));
  }, [dispatch, page, rowsPerPage, typeFilter, buildingFilter]);

  const handleTypeFilterChange = (e) => {
    setTypeFilter(e.target.value);
    setPage(0);
  };

  const handleBuildingFilterChange = (e) => {
    setBuildingFilter(e.target.value);
    setPage(0);
  };

  const totalCount = pagination?.total || expenses.length;

  // Calculate stats
  const stats = {
    total: expenses.reduce((sum, e) => sum + (e.amount || 0), 0),
    thisMonth: expenses
      .filter((e) => {
        const expenseDate = new Date(e.date);
        const now = new Date();
        return (
          expenseDate.getMonth() === now.getMonth() &&
          expenseDate.getFullYear() === now.getFullYear()
        );
      })
      .reduce((sum, e) => sum + (e.amount || 0), 0),
    count: expenses.length,
    avgAmount: expenses.length > 0
      ? Math.round(expenses.reduce((sum, e) => sum + (e.amount || 0), 0) / expenses.length)
      : 0,
  };

  const handleMenuOpen = (event, expense) => {
    setAnchorEl(event.currentTarget);
    setSelectedExpense(expense);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedExpense(null);
  };

  const handleOpenModal = (expense = null) => {
    setEditingExpense(expense);
    setExpenseModalOpen(true);
  };

  const handleCloseModal = () => {
    setExpenseModalOpen(false);
    setEditingExpense(null);
  };

  const handleSubmitExpense = async (data) => {
    try {
      if (editingExpense) {
        await dispatch(updateExpense({ id: editingExpense._id, data })).unwrap();
        setSnackbar({ open: true, message: 'Dépense mise à jour', severity: 'success' });
      } else {
        await dispatch(createExpense(data)).unwrap();
        setSnackbar({ open: true, message: 'Dépense créée', severity: 'success' });
      }
      handleCloseModal();
      dispatch(fetchExpenses({ page: page + 1, limit: rowsPerPage }));
    } catch (error) {
      setSnackbar({
        open: true,
        message: error?.message || 'Erreur lors de l\'enregistrement',
        severity: 'error',
      });
      throw error;
    }
  };

  const handleEdit = () => {
    handleOpenModal(selectedExpense);
    handleMenuClose();
  };

  const handleDelete = async () => {
    if (!selectedExpense) return;
    try {
      await dispatch(deleteExpense(selectedExpense._id)).unwrap();
      setSnackbar({ open: true, message: 'Dépense supprimée', severity: 'success' });
    } catch (error) {
      setSnackbar({
        open: true,
        message: error?.message || 'Erreur lors de la suppression',
        severity: 'error',
      });
    }
    handleMenuClose();
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  if (isLoading && expenses.length === 0) {
    return <Loader />;
  }

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
          mb: 3,
          gap: { xs: 2, sm: 0 },
        }}
      >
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
          💸 Dépenses
        </Typography>
        {canManageExpenses && (
          <Button
            variant="contained"
            startIcon={!isMobile && <AddIcon />}
            onClick={() => handleOpenModal()}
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
            {isMobile ? 'Ajouter' : 'Ajouter une dépense'}
          </Button>
        )}
      </Box>

      {/* Stats Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
          gap: { xs: 1.5, sm: 2, md: 3 },
          mb: 3,
        }}
      >
        <Card
          sx={{
            borderRadius: 3,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 8px 25px rgba(239, 68, 68, 0.2)',
            },
          }}
        >
          <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <Box>
                <Typography
                  color="text.secondary"
                  variant="body2"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Total dépenses
                </Typography>
                <Typography
                  variant="h5"
                  fontWeight="bold"
                  color="error.main"
                  sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}
                >
                  ${stats.total.toLocaleString()}
                </Typography>
              </Box>
              <Avatar
                sx={{
                  bgcolor: alpha('#ef4444', 0.1),
                  color: '#ef4444',
                  width: { xs: 32, sm: 44 },
                  height: { xs: 32, sm: 44 },
                }}
              >
                <MoneyIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
              </Avatar>
            </Box>
          </CardContent>
        </Card>

        <Card
          sx={{
            borderRadius: 3,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 8px 25px rgba(245, 158, 11, 0.2)',
            },
          }}
        >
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
                  color="warning.main"
                  sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}
                >
                  ${stats.thisMonth.toLocaleString()}
                </Typography>
              </Box>
              <Avatar
                sx={{
                  bgcolor: alpha('#f59e0b', 0.1),
                  color: '#f59e0b',
                  width: { xs: 32, sm: 44 },
                  height: { xs: 32, sm: 44 },
                }}
              >
                <CalendarIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
              </Avatar>
            </Box>
          </CardContent>
        </Card>

        <Card
          sx={{
            borderRadius: 3,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 8px 25px rgba(99, 102, 241, 0.2)',
            },
          }}
        >
          <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <Box>
                <Typography
                  color="text.secondary"
                  variant="body2"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Nombre
                </Typography>
                <Typography
                  variant="h5"
                  fontWeight="bold"
                  color="primary.main"
                  sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}
                >
                  {stats.count}
                </Typography>
              </Box>
              <Avatar
                sx={{
                  bgcolor: alpha('#6366f1', 0.1),
                  color: '#6366f1',
                  width: { xs: 32, sm: 44 },
                  height: { xs: 32, sm: 44 },
                }}
              >
                <ReceiptIcon sx={{ fontSize: { xs: 18, sm: 24 } }} />
              </Avatar>
            </Box>
          </CardContent>
        </Card>

        <Card
          sx={{
            borderRadius: 3,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-4px)',
              boxShadow: '0 8px 25px rgba(16, 185, 129, 0.2)',
            },
          }}
        >
          <CardContent sx={{ p: { xs: 1.5, sm: 2 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <Box>
                <Typography
                  color="text.secondary"
                  variant="body2"
                  sx={{ fontSize: { xs: '0.7rem', sm: '0.875rem' } }}
                >
                  Moyenne
                </Typography>
                <Typography
                  variant="h5"
                  fontWeight="bold"
                  color="success.main"
                  sx={{ fontSize: { xs: '1.1rem', sm: '1.5rem' } }}
                >
                  ${stats.avgAmount.toLocaleString()}
                </Typography>
              </Box>
              <Avatar
                sx={{
                  bgcolor: alpha('#10b981', 0.1),
                  color: '#10b981',
                  width: { xs: 32, sm: 44 },
                  height: { xs: 32, sm: 44 },
                }}
              >
                <TrendingUp sx={{ fontSize: { xs: 18, sm: 24 } }} />
              </Avatar>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Filters */}
      <Paper
        sx={{
          p: { xs: 1.5, sm: 2 },
          mb: 3,
          borderRadius: 3,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
        }}
      >
        <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 180 } }}>
          <InputLabel>Type</InputLabel>
          <Select value={typeFilter} onChange={handleTypeFilterChange} label="Type">
            <MenuItem value="all">Tous</MenuItem>
            {Object.entries(EXPENSE_TYPE_LABELS).map(([value, label]) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 200 } }}>
          <InputLabel>Bâtiment</InputLabel>
          <Select
            value={buildingFilter}
            onChange={handleBuildingFilterChange}
            label="Bâtiment"
          >
            <MenuItem value="all">Tous les bâtiments</MenuItem>
            {buildings?.map((building) => (
              <MenuItem key={building._id} value={building._id}>
                {building.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Paper>

      {/* Table / Cards */}
      {expenses.length === 0 ? (
        <EmptyState
          icon={<MoneyIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />}
          message="Aucune dépense enregistrée"
          action={canManageExpenses ? () => handleOpenModal() : undefined}
          actionLabel={canManageExpenses ? "Ajouter une dépense" : undefined}
        />
      ) : isMobile ? (
        // Mobile: Cards
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {expenses.map((expense) => (
            <Card key={expense._id} sx={{ borderRadius: 2, p: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                <Box>
                  <Chip
                    label={EXPENSE_TYPE_LABELS[expense.type] || expense.type}
                    size="small"
                    sx={{
                      bgcolor: alpha(EXPENSE_TYPE_COLORS[expense.type] || '#6b7280', 0.1),
                      color: EXPENSE_TYPE_COLORS[expense.type] || '#6b7280',
                      fontSize: '0.7rem',
                      mb: 0.5,
                    }}
                  />
                  <Typography fontWeight={600} sx={{ fontSize: '0.95rem' }}>
                    ${expense.amount?.toLocaleString()} {expense.currency}
                  </Typography>
                </Box>
                <IconButton size="small" onClick={(e) => handleMenuOpen(e, expense)}>
                  <MoreVertIcon />
                </IconButton>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {expense.description?.substring(0, 80)}
                {expense.description?.length > 80 ? '...' : ''}
              </Typography>
              <Divider sx={{ my: 1 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <HomeIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                  <Typography variant="caption" color="text.secondary">
                    {expense.buildingId?.name || '-'}
                  </Typography>
                  {expense.unitId && (
                    <>
                      <UnitIcon sx={{ fontSize: 14, color: 'text.secondary', ml: 1 }} />
                      <Typography variant="caption" color="text.secondary">
                        {expense.unitId?.unitNumber}
                      </Typography>
                    </>
                  )}
                </Box>
                <Typography variant="caption" color="text.secondary">
                  {expense.date
                    ? format(new Date(expense.date), 'dd MMM yyyy', { locale: fr })
                    : '-'}
                </Typography>
              </Box>
            </Card>
          ))}
        </Box>
      ) : (
        // Desktop: Table
        <Paper sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: alpha('#667eea', 0.05) }}>
                  <TableCell sx={{ fontWeight: 600 }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Bâtiment / Unité</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>
                    Montant
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {expenses.map((expense) => (
                  <TableRow
                    key={expense._id}
                    hover
                    sx={{ '&:hover': { bgcolor: alpha('#667eea', 0.02) } }}
                  >
                    <TableCell>
                      <Typography variant="body2">
                        {expense.date
                          ? format(new Date(expense.date), 'dd MMM yyyy', { locale: fr })
                          : '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={EXPENSE_TYPE_LABELS[expense.type] || expense.type}
                        size="small"
                        sx={{
                          bgcolor: alpha(EXPENSE_TYPE_COLORS[expense.type] || '#6b7280', 0.1),
                          color: EXPENSE_TYPE_COLORS[expense.type] || '#6b7280',
                          fontSize: '0.75rem',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          maxWidth: 300,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {expense.description}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <HomeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2">
                          {expense.buildingId?.name || '-'}
                        </Typography>
                        {expense.unitId && (
                          <>
                            <Typography variant="body2" color="text.secondary">
                              /
                            </Typography>
                            <UnitIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                            <Typography variant="body2">
                              {expense.unitId?.unitNumber}
                            </Typography>
                          </>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <Typography fontWeight={600} color="error.main">
                        ${expense.amount?.toLocaleString()} {expense.currency}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, expense)}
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
            component="div"
            count={totalCount}
            page={page}
            onPageChange={handleChangePage}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[5, 10, 25, 50]}
            labelRowsPerPage="Lignes par page"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}-${to} sur ${count !== -1 ? count : `plus de ${to}`}`
            }
          />
        </Paper>
      )}

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {canManageExpenses ? (
          <MenuItem onClick={handleEdit}>
            <EditIcon sx={{ mr: 1, fontSize: 18 }} />
            Modifier
          </MenuItem>
        ) : null}
        {canManageExpenses ? (
          <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
            <DeleteIcon sx={{ mr: 1, fontSize: 18 }} />
            Supprimer
          </MenuItem>
        ) : null}
      </Menu>

      {/* Expense Modal */}
      <ExpenseModal
        open={expenseModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleSubmitExpense}
        initialData={editingExpense}
      />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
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

export default Expenses;
