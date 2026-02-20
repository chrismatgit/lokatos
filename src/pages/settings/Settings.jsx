import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Divider,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Card,
  CardContent,
  InputAdornment,
  Tabs,
  Tab,
  useTheme,
  useMediaQuery,
  Avatar,
  alpha,
} from '@mui/material';
import {
  Save as SaveIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Business as BusinessIcon,
  MonetizationOn as MoneyIcon,
  Notifications as NotificationsIcon,
  Category as CategoryIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material';
import { fetchSettings, updateSettings, clearSuccessMessage } from '../../redux/slices/settingsSlice';

const TabPanel = ({ children, value, index }) => (
  <div hidden={value !== index} role="tabpanel">
    {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
  </div>
);

const Settings = () => {
  const dispatch = useDispatch();
  const { settings, isLoading, error, successMessage } = useSelector((state) => state.settings);
  
  // Mobile detection
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [tabValue, setTabValue] = useState(0);
  
  const initialFormData = useMemo(() => ({
    exchangeRateUSDToCDF: settings?.exchangeRateUSDToCDF || 2500,
    rentReminderDaysBefore: settings?.rentReminderDaysBefore || 5,
    lateFeePercentage: settings?.lateFeePercentage || 5,
    lateFeeGracePeriodDays: settings?.lateFeeGracePeriodDays || 5,
    contractExpiryReminderDays: settings?.contractExpiryReminderDays || 30,
    systemEmail: settings?.systemEmail || '',
    smsProvider: settings?.smsProvider || 'none',
    emailProvider: settings?.emailProvider || 'nodemailer',
    companyName: settings?.companyName || 'Lokatos',
    companyAddress: settings?.companyAddress || '',
    companyPhone: settings?.companyPhone || '',
    defaultCurrency: settings?.defaultCurrency || 'USD',
    maintenanceCategories: settings?.maintenanceCategories || [],
    expenseCategories: settings?.expenseCategories || [],
  }), [settings]);

  const [formData, setFormData] = useState(initialFormData);

  const [newMaintenanceCategory, setNewMaintenanceCategory] = useState('');
  const [newExpenseCategory, setNewExpenseCategory] = useState('');

  useEffect(() => {
    dispatch(fetchSettings());
  }, [dispatch]);

  useEffect(() => {
    setFormData(initialFormData);
  }, [initialFormData]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        dispatch(clearSuccessMessage());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, dispatch]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddMaintenanceCategory = () => {
    if (newMaintenanceCategory.trim()) {
      setFormData((prev) => ({
        ...prev,
        maintenanceCategories: [...prev.maintenanceCategories, newMaintenanceCategory.trim()],
      }));
      setNewMaintenanceCategory('');
    }
  };

  const handleRemoveMaintenanceCategory = (index) => {
    setFormData((prev) => ({
      ...prev,
      maintenanceCategories: prev.maintenanceCategories.filter((_, i) => i !== index),
    }));
  };

  const handleAddExpenseCategory = () => {
    if (newExpenseCategory.trim()) {
      setFormData((prev) => ({
        ...prev,
        expenseCategories: [...prev.expenseCategories, newExpenseCategory.trim()],
      }));
      setNewExpenseCategory('');
    }
  };

  const handleRemoveExpenseCategory = (index) => {
    setFormData((prev) => ({
      ...prev,
      expenseCategories: prev.expenseCategories.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(updateSettings(formData));
  };

  const handleReset = () => {
    dispatch(fetchSettings());
  };

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      {/* Header */}
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'space-between', 
        alignItems: { xs: 'stretch', sm: 'center' }, 
        mb: { xs: 3, sm: 4 },
        gap: { xs: 2, sm: 0 }
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1.5, sm: 2 } }}>
          <Avatar sx={{ 
            bgcolor: alpha(theme.palette.primary.main, 0.1), 
            color: 'primary.main', 
            width: { xs: 40, sm: 48 }, 
            height: { xs: 40, sm: 48 } 
          }}>
            <SettingsIcon sx={{ fontSize: { xs: 24, sm: 28 } }} />
          </Avatar>
          <Typography 
            variant="h4" 
            fontWeight="bold"
            sx={{ fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' } }}
          >
            Paramètres du Système
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={!isMobile && <RefreshIcon />}
          onClick={handleReset}
          disabled={isLoading}
          size={isMobile ? 'small' : 'medium'}
          fullWidth={isMobile}
          sx={{ fontSize: { xs: '0.875rem', sm: '0.875rem' } }}
        >
          {isMobile ? 'Actualiser' : 'Actualiser'}
        </Button>
      </Box>

      {/* Alerts */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ 
            mb: { xs: 2, sm: 3 },
            fontSize: { xs: '0.8125rem', sm: '0.875rem' }
          }} 
          onClose={() => {}}
        >
          {error}
        </Alert>
      )}
      {successMessage && (
        <Alert 
          severity="success" 
          sx={{ 
            mb: { xs: 2, sm: 3 },
            fontSize: { xs: '0.8125rem', sm: '0.875rem' }
          }}
        >
          {successMessage}
        </Alert>
      )}

      {/* Tabs */}
      <Paper sx={{ mb: { xs: 2, sm: 3 } }}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          variant={isMobile ? "fullWidth" : "scrollable"}
          scrollButtons="auto"
          sx={{
            '& .MuiTab-root': {
              fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' },
              minHeight: { xs: 48, sm: 56 },
              py: { xs: 1, sm: 1.5 }
            },
            '& .MuiTab-iconWrapper': {
              fontSize: { xs: 18, sm: 20 }
            }
          }}
        >
          <Tab icon={<BusinessIcon />} label={isMobile ? "Entreprise" : "Entreprise"} />
          <Tab icon={<MoneyIcon />} label={isMobile ? "Monnaie" : "Monnaie & Taux"} />
          <Tab icon={<NotificationsIcon />} label={isMobile ? "Alertes" : "Notifications"} />
          <Tab icon={<CategoryIcon />} label={isMobile ? "Catégories" : "Catégories"} />
        </Tabs>
      </Paper>

      <form onSubmit={handleSubmit}>
        {/* Company Settings Tab */}
        <TabPanel value={tabValue} index={0}>
          <Paper sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
            <Typography 
              variant="h6" 
              gutterBottom 
              fontWeight="bold" 
              sx={{ 
                mb: { xs: 2, sm: 3 },
                fontSize: { xs: '1rem', sm: '1.125rem', md: '1.25rem' }
              }}
            >
              Informations de l'Entreprise
            </Typography>
            <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Nom de l'Entreprise"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  required
                  size={isMobile ? 'small' : 'medium'}
                  sx={{
                    '& .MuiInputLabel-root': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    },
                    '& .MuiInputBase-input': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Téléphone"
                  name="companyPhone"
                  value={formData.companyPhone}
                  onChange={handleChange}
                  size={isMobile ? 'small' : 'medium'}
                  sx={{
                    '& .MuiInputLabel-root': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    },
                    '& .MuiInputBase-input': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Adresse"
                  name="companyAddress"
                  value={formData.companyAddress}
                  onChange={handleChange}
                  multiline
                  rows={isMobile ? 2 : 2}
                  size={isMobile ? 'small' : 'medium'}
                  sx={{
                    '& .MuiInputLabel-root': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    },
                    '& .MuiInputBase-input': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    }
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Email Système"
                  name="systemEmail"
                  type="email"
                  value={formData.systemEmail}
                  onChange={handleChange}
                  helperText="Email utilisé pour les notifications système"
                  size={isMobile ? 'small' : 'medium'}
                  sx={{
                    '& .MuiInputLabel-root': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    },
                    '& .MuiInputBase-input': {
                      fontSize: { xs: '0.875rem', sm: '1rem' }
                    },
                    '& .MuiFormHelperText-root': {
                      fontSize: { xs: '0.7rem', sm: '0.75rem' }
                    }
                  }}
                />
              </Grid>
            </Grid>
          </Paper>
        </TabPanel>

        {/* Currency & Exchange Tab */}
        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card>
                <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 2.5 } }}>
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    fontWeight="bold"
                    sx={{ fontSize: { xs: '0.95rem', sm: '1.125rem', md: '1.25rem' } }}
                  >
                    Devise par Défaut
                  </Typography>
                  <FormControl fullWidth sx={{ mt: { xs: 1.5, sm: 2 } }} size={isMobile ? 'small' : 'medium'}>
                    <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      Devise
                    </InputLabel>
                    <Select
                      name="defaultCurrency"
                      value={formData.defaultCurrency}
                      onChange={handleChange}
                      label="Devise"
                      sx={{
                        '& .MuiSelect-select': {
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        }
                      }}
                    >
                      <MenuItem value="USD" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        USD - Dollar Américain
                      </MenuItem>
                      <MenuItem value="CDF" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                        CDF - Franc Congolais
                      </MenuItem>
                    </Select>
                  </FormControl>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card>
                <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 2.5 } }}>
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    fontWeight="bold"
                    sx={{ fontSize: { xs: '0.95rem', sm: '1.125rem', md: '1.25rem' } }}
                  >
                    Taux de Change
                  </Typography>
                  <TextField
                    fullWidth
                    label="USD vers CDF"
                    name="exchangeRateUSDToCDF"
                    type="number"
                    value={formData.exchangeRateUSDToCDF}
                    onChange={handleChange}
                    sx={{ 
                      mt: { xs: 1.5, sm: 2 },
                      '& .MuiInputLabel-root': {
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      },
                      '& .MuiInputBase-input': {
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      },
                      '& .MuiFormHelperText-root': {
                        fontSize: { xs: '0.7rem', sm: '0.75rem' }
                      }
                    }}
                    size={isMobile ? 'small' : 'medium'}
                    InputProps={{
                      startAdornment: <InputAdornment position="start" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>1 USD =</InputAdornment>,
                      endAdornment: <InputAdornment position="end" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>CDF</InputAdornment>,
                    }}
                    helperText="Taux de conversion USD vers Franc Congolais"
                  />
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <Card>
                <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 2.5 } }}>
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    fontWeight="bold"
                    sx={{ fontSize: { xs: '0.95rem', sm: '1.125rem', md: '1.25rem' } }}
                  >
                    Frais de Retard
                  </Typography>
                  <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }} sx={{ mt: { xs: 0.5, sm: 1 } }}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        label="Pourcentage de Pénalité"
                        name="lateFeePercentage"
                        type="number"
                        value={formData.lateFeePercentage}
                        onChange={handleChange}
                        size={isMobile ? 'small' : 'medium'}
                        sx={{
                          '& .MuiInputLabel-root': {
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          },
                          '& .MuiInputBase-input': {
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          },
                          '& .MuiFormHelperText-root': {
                            fontSize: { xs: '0.7rem', sm: '0.75rem' }
                          }
                        }}
                        InputProps={{
                          endAdornment: <InputAdornment position="end" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>%</InputAdornment>,
                        }}
                        helperText="Pourcentage appliqué sur le loyer en retard"
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        label="Période de Grâce"
                        name="lateFeeGracePeriodDays"
                        type="number"
                        value={formData.lateFeeGracePeriodDays}
                        onChange={handleChange}
                        size={isMobile ? 'small' : 'medium'}
                        sx={{
                          '& .MuiInputLabel-root': {
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          },
                          '& .MuiInputBase-input': {
                            fontSize: { xs: '0.875rem', sm: '1rem' }
                          },
                          '& .MuiFormHelperText-root': {
                            fontSize: { xs: '0.7rem', sm: '0.75rem' }
                          }
                        }}
                        InputProps={{
                          endAdornment: <InputAdornment position="end" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>jours</InputAdornment>,
                        }}
                        helperText="Nombre de jours avant application des frais"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Notifications Tab */}
        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card>
                <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 2.5 } }}>
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    fontWeight="bold"
                    sx={{ fontSize: { xs: '0.95rem', sm: '1.125rem', md: '1.25rem' } }}
                  >
                    Rappels de Loyer
                  </Typography>
                  <TextField
                    fullWidth
                    label="Rappel avant échéance"
                    name="rentReminderDaysBefore"
                    type="number"
                    value={formData.rentReminderDaysBefore}
                    onChange={handleChange}
                    sx={{ 
                      mt: { xs: 1.5, sm: 2 },
                      '& .MuiInputLabel-root': {
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      },
                      '& .MuiInputBase-input': {
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      },
                      '& .MuiFormHelperText-root': {
                        fontSize: { xs: '0.7rem', sm: '0.75rem' }
                      }
                    }}
                    size={isMobile ? 'small' : 'medium'}
                    InputProps={{
                      endAdornment: <InputAdornment position="end" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>jours avant</InputAdornment>,
                    }}
                    helperText="Envoyer un rappel X jours avant la date de paiement"
                  />
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card>
                <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 2.5 } }}>
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    fontWeight="bold"
                    sx={{ fontSize: { xs: '0.95rem', sm: '1.125rem', md: '1.25rem' } }}
                  >
                    Expiration des Contrats
                  </Typography>
                  <TextField
                    fullWidth
                    label="Rappel avant expiration"
                    name="contractExpiryReminderDays"
                    type="number"
                    value={formData.contractExpiryReminderDays}
                    onChange={handleChange}
                    sx={{ 
                      mt: { xs: 1.5, sm: 2 },
                      '& .MuiInputLabel-root': {
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      },
                      '& .MuiInputBase-input': {
                        fontSize: { xs: '0.875rem', sm: '1rem' }
                      },
                      '& .MuiFormHelperText-root': {
                        fontSize: { xs: '0.7rem', sm: '0.75rem' }
                      }
                    }}
                    size={isMobile ? 'small' : 'medium'}
                    InputProps={{
                      endAdornment: <InputAdornment position="end" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>jours avant</InputAdornment>,
                    }}
                    helperText="Envoyer un rappel X jours avant expiration du bail"
                  />
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card>
                <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 2.5 } }}>
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    fontWeight="bold"
                    sx={{ fontSize: { xs: '0.95rem', sm: '1.125rem', md: '1.25rem' } }}
                  >
                    Fournisseur Email
                  </Typography>
                  <FormControl fullWidth sx={{ mt: { xs: 1.5, sm: 2 } }} size={isMobile ? 'small' : 'medium'}>
                    <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      Fournisseur
                    </InputLabel>
                    <Select
                      name="emailProvider"
                      value={formData.emailProvider}
                      onChange={handleChange}
                      label="Fournisseur"
                      sx={{
                        '& .MuiSelect-select': {
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        }
                      }}
                    >
                      <MenuItem value="none" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Aucun</MenuItem>
                      <MenuItem value="nodemailer" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Nodemailer</MenuItem>
                      <MenuItem value="sendgrid" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>SendGrid</MenuItem>
                    </Select>
                  </FormControl>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card>
                <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 2.5 } }}>
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    fontWeight="bold"
                    sx={{ fontSize: { xs: '0.95rem', sm: '1.125rem', md: '1.25rem' } }}
                  >
                    Fournisseur SMS
                  </Typography>
                  <FormControl fullWidth sx={{ mt: { xs: 1.5, sm: 2 } }} size={isMobile ? 'small' : 'medium'}>
                    <InputLabel sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>
                      Fournisseur
                    </InputLabel>
                    <Select
                      name="smsProvider"
                      value={formData.smsProvider}
                      onChange={handleChange}
                      label="Fournisseur"
                      sx={{
                        '& .MuiSelect-select': {
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        }
                      }}
                    >
                      <MenuItem value="none" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Aucun</MenuItem>
                      <MenuItem value="twilio" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Twilio</MenuItem>
                      <MenuItem value="africas_talking" sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>Africa's Talking</MenuItem>
                    </Select>
                  </FormControl>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Categories Tab */}
        <TabPanel value={tabValue} index={3}>
          <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card>
                <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 2.5 } }}>
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    fontWeight="bold"
                    sx={{ fontSize: { xs: '0.95rem', sm: '1.125rem', md: '1.25rem' } }}
                  >
                    Catégories de Maintenance
                  </Typography>
                  <Box sx={{ display: 'flex', gap: { xs: 0.75, sm: 1 }, mt: { xs: 1.5, sm: 2 }, mb: { xs: 1.5, sm: 2 } }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Nouvelle catégorie"
                      value={newMaintenanceCategory}
                      onChange={(e) => setNewMaintenanceCategory(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddMaintenanceCategory();
                        }
                      }}
                      sx={{
                        '& .MuiInputLabel-root': {
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        },
                        '& .MuiInputBase-input': {
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        }
                      }}
                    />
                    <IconButton
                      color="primary"
                      onClick={handleAddMaintenanceCategory}
                      disabled={!newMaintenanceCategory.trim()}
                      size={isMobile ? 'small' : 'medium'}
                      sx={{ p: { xs: 0.75, sm: 1 } }}
                    >
                      <AddIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
                    </IconButton>
                  </Box>
                  <Divider sx={{ my: { xs: 1.5, sm: 2 } }} />
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 0.75, sm: 1 } }}>
                    {formData.maintenanceCategories.map((category, index) => (
                      <Chip
                        key={index}
                        label={category}
                        onDelete={() => handleRemoveMaintenanceCategory(index)}
                        color="primary"
                        variant="outlined"
                        size={isMobile ? 'small' : 'medium'}
                        sx={{ 
                          fontSize: { xs: '0.75rem', sm: '0.875rem' },
                          height: { xs: 24, sm: 32 }
                        }}
                      />
                    ))}
                    {formData.maintenanceCategories.length === 0 && (
                      <Typography 
                        color="text.secondary" 
                        variant="body2"
                        sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' } }}
                      >
                        Aucune catégorie définie
                      </Typography>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Card>
                <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 2.5 } }}>
                  <Typography 
                    variant="h6" 
                    gutterBottom 
                    fontWeight="bold"
                    sx={{ fontSize: { xs: '0.95rem', sm: '1.125rem', md: '1.25rem' } }}
                  >
                    Catégories de Dépenses
                  </Typography>
                  <Box sx={{ display: 'flex', gap: { xs: 0.75, sm: 1 }, mt: { xs: 1.5, sm: 2 }, mb: { xs: 1.5, sm: 2 } }}>
                    <TextField
                      fullWidth
                      size="small"
                      label="Nouvelle catégorie"
                      value={newExpenseCategory}
                      onChange={(e) => setNewExpenseCategory(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddExpenseCategory();
                        }
                      }}
                      sx={{
                        '& .MuiInputLabel-root': {
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        },
                        '& .MuiInputBase-input': {
                          fontSize: { xs: '0.875rem', sm: '1rem' }
                        }
                      }}
                    />
                    <IconButton
                      color="primary"
                      onClick={handleAddExpenseCategory}
                      disabled={!newExpenseCategory.trim()}
                      size={isMobile ? 'small' : 'medium'}
                      sx={{ p: { xs: 0.75, sm: 1 } }}
                    >
                      <AddIcon sx={{ fontSize: { xs: 20, sm: 24 } }} />
                    </IconButton>
                  </Box>
                  <Divider sx={{ my: { xs: 1.5, sm: 2 } }} />
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 0.75, sm: 1 } }}>
                    {formData.expenseCategories.map((category, index) => (
                      <Chip
                        key={index}
                        label={category}
                        onDelete={() => handleRemoveExpenseCategory(index)}
                        color="secondary"
                        variant="outlined"
                        size={isMobile ? 'small' : 'medium'}
                        sx={{ 
                          fontSize: { xs: '0.75rem', sm: '0.875rem' },
                          height: { xs: 24, sm: 32 }
                        }}
                      />
                    ))}
                    {formData.expenseCategories.length === 0 && (
                      <Typography 
                        color="text.secondary" 
                        variant="body2"
                        sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' } }}
                      >
                        Aucune catégorie définie
                      </Typography>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Save Button */}
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'flex-end', 
          gap: { xs: 1.5, sm: 2 }, 
          mt: { xs: 2, sm: 3 } 
        }}>
          <Button 
            variant="outlined" 
            onClick={handleReset} 
            disabled={isLoading}
            fullWidth={isMobile}
            size={isMobile ? 'small' : 'medium'}
            sx={{ fontSize: { xs: '0.875rem', sm: '0.875rem' } }}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            variant="contained"
            startIcon={isLoading ? <CircularProgress size={16} /> : (!isMobile && <SaveIcon />)}
            disabled={isLoading}
            fullWidth={isMobile}
            size={isMobile ? 'small' : 'medium'}
            sx={{ fontSize: { xs: '0.875rem', sm: '0.875rem' } }}
          >
            {isLoading ? 'Enregistrement...' : (isMobile ? 'Enregistrer' : 'Enregistrer les Paramètres')}
          </Button>
        </Box>
      </form>
    </Box>
  );
};

export default Settings;
