import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Business,
  Apartment,
  People,
  Payment,
  Build,
  TrendingUp,
  Warning,
  CheckCircle,
} from '@mui/icons-material';
import { fetchDashboardStats } from '../../redux/slices/dashboardSlice';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { stats, isLoading, error } = useSelector((state) => state.dashboard);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      </Box>
    );
  }

  const statCards = stats ? [
    {
      title: 'Bâtiments',
      value: stats.buildings || 0,
      icon: <Business sx={{ fontSize: 40 }} />,
      color: '#667eea',
    },
    {
      title: 'Unités totales',
      value: stats.units?.total || 0,
      subtitle: `${stats.units?.occupied || 0} occupées, ${stats.units?.vacant || 0} libres`,
      icon: <Apartment sx={{ fontSize: 40 }} />,
      color: '#764ba2',
    },
    {
      title: 'Taux d\'occupation',
      value: `${stats.occupancyRate || 0}%`,
      icon: <TrendingUp sx={{ fontSize: 40 }} />,
      color: '#30cfd0',
    },
    {
      title: 'Locataires',
      value: stats.tenants || 0,
      icon: <People sx={{ fontSize: 40 }} />,
      color: '#f093fb',
    },
    {
      title: 'Revenus ce mois',
      value: `$${(stats.payments?.collectedRent || 0).toLocaleString()}`,
      subtitle: `Taux: ${stats.payments?.collectionRate || 0}%`,
      icon: <Payment sx={{ fontSize: 40 }} />,
      color: '#4facfe',
    },
    {
      title: 'Loyers impayés',
      value: `$${(stats.payments?.outstandingRent || 0).toLocaleString()}`,
      subtitle: `${stats.payments?.pendingCount || 0} en attente`,
      icon: <Warning sx={{ fontSize: 40 }} />,
      color: '#fa709a',
    },
    {
      title: 'Maintenance',
      value: stats.maintenance?.total || 0,
      subtitle: `${stats.maintenance?.['in-progress'] || 0} en cours, ${stats.maintenance?.completed || 0} terminées`,
      icon: <Build sx={{ fontSize: 40 }} />,
      color: '#ff6b6b',
    },
    {
      title: 'Baux expirant',
      value: stats.expiringLeases || 0,
      subtitle: 'Dans les 30 prochains jours',
      icon: <CheckCircle sx={{ fontSize: 40 }} />,
      color: '#feca57',
    },
  ] : [];

  return (
    <Box sx={{ px: { xs: 1, sm: 2, md: 0 } }}>
      <Box sx={{ mb: { xs: 2, md: 4 } }}>
        <Typography 
          variant="h4" 
          fontWeight={700}
          sx={{
            fontSize: { xs: '1.5rem', sm: '2rem', md: '2.125rem' },
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          Tableau de bord
        </Typography>
        <Typography 
          variant="body1" 
          color="text.secondary" 
          sx={{ 
            mt: 0.5,
            fontSize: { xs: '0.875rem', md: '1rem' },
          }}
        >
          Bienvenue, {user?.firstName} {user?.lastName} 👋
        </Typography>
      </Box>

      {!stats ? (
        <Alert severity="info" sx={{ mt: 3, borderRadius: 2 }}>
          Aucune donnée disponible
        </Alert>
      ) : (
        <>
          <Grid container spacing={{ xs: 1.5, sm: 2, md: 3 }}>
            {statCards.map((stat, index) => (
              <Grid size={{ xs: 6, sm: 6, md: 4, lg: 3 }} key={index}>
                <Card
                  sx={{
                    height: '100%',
                    background: `linear-gradient(135deg, ${stat.color} 0%, ${stat.color}dd 100%)`,
                    color: 'white',
                    borderRadius: { xs: 2, md: 3 },
                    boxShadow: `0 10px 40px -10px ${stat.color}80`,
                    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    '&:hover': {
                      transform: { xs: 'none', md: 'translateY(-4px)' },
                      boxShadow: `0 20px 50px -10px ${stat.color}99`,
                    },
                    '&:active': {
                      transform: { xs: 'scale(0.98)', md: 'translateY(-4px)' },
                    },
                  }}
                >
                  <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 } }}>
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: { xs: 'column', sm: 'row' },
                      justifyContent: 'space-between', 
                      alignItems: { xs: 'flex-start', sm: 'flex-start' },
                      gap: { xs: 1, sm: 1 },
                    }}>
                      <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
                        <Typography 
                          variant="h3" 
                          fontWeight="bold" 
                          sx={{ 
                            fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.2rem' },
                            lineHeight: 1.2,
                            mb: { xs: 0.25, sm: 0.5 },
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: { xs: 'nowrap', sm: 'normal' },
                          }}
                        >
                          {stat.value}
                        </Typography>
                        <Typography 
                          variant="body1" 
                          sx={{ 
                            fontWeight: 500, 
                            opacity: 0.95,
                            fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' },
                            lineHeight: 1.3,
                          }}
                        >
                          {stat.title}
                        </Typography>
                        {stat.subtitle && (
                          <Typography 
                            variant="caption" 
                            sx={{ 
                              mt: { xs: 0.25, sm: 0.5 }, 
                              opacity: 0.85, 
                              display: 'block',
                              fontSize: { xs: '0.65rem', sm: '0.7rem', md: '0.75rem' },
                              lineHeight: 1.3,
                            }}
                          >
                            {stat.subtitle}
                          </Typography>
                        )}
                      </Box>
                      <Box 
                        sx={{ 
                          opacity: 0.9,
                          background: 'rgba(255,255,255,0.2)',
                          borderRadius: { xs: 1.5, md: 2 },
                          p: { xs: 0.5, sm: 0.75, md: 1 },
                          display: { xs: 'none', sm: 'flex' },
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Box sx={{ 
                          '& svg': { 
                            fontSize: { xs: 24, sm: 28, md: 40 } 
                          } 
                        }}>
                          {stat.icon}
                        </Box>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}

            {/* Payment Summary Card - Integrated into main grid */}
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6 }}>
              <Paper 
                sx={{ 
                  p: { xs: 1.5, sm: 2, md: 3 }, 
                  height: '100%',
                  borderRadius: { xs: 2, md: 3 },
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography 
                  variant="h6" 
                  fontWeight={600} 
                  gutterBottom
                  sx={{ fontSize: { xs: '0.95rem', sm: '1rem', md: '1.25rem' } }}
                >
                  💰 Résumé des paiements
                </Typography>
                <Box sx={{ mt: { xs: 1.5, sm: 2 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: { xs: 1, sm: 1.5, md: 2 } }}>
                    <Typography
                      color="text.secondary"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      Loyer attendu
                    </Typography>
                    <Typography 
                      fontWeight="bold"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      ${(stats.payments?.expectedRent || 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: { xs: 1, sm: 1.5, md: 2 } }}>
                    <Typography 
                      color="text.secondary"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      Loyer collecté
                    </Typography>
                    <Typography 
                      fontWeight="bold" 
                      color="success.main"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      ${(stats.payments?.collectedRent || 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: { xs: 1, sm: 1.5, md: 2 } }}>
                    <Typography 
                      color="text.secondary"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      En retard
                    </Typography>
                    <Typography 
                      fontWeight="bold" 
                      color="error.main"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      ${(stats.payments?.outstandingRent || 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: { xs: 1, sm: 1.5, md: 2 } }}>
                    <Typography 
                      color="text.secondary"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      Frais de retard
                    </Typography>
                    <Typography 
                      fontWeight="bold" 
                      color="warning.main"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      ${(stats.payments?.lateFees || 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    mt: { xs: 1.5, sm: 2, md: 3 }, 
                    pt: { xs: 1, sm: 1.5, md: 2 }, 
                    borderTop: 1, 
                    borderColor: 'divider' 
                  }}>
                    <Typography 
                      variant="h6"
                      sx={{ fontSize: { xs: '0.95rem', sm: '1rem', md: '1.25rem' } }}
                    >
                      Taux de collecte
                    </Typography>
                    <Typography 
                      variant="h6" 
                      color="primary"
                      sx={{ fontSize: { xs: '0.95rem', sm: '1rem', md: '1.25rem' } }}
                    >
                      {stats.payments?.collectionRate || 0}%
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>

            {/* Unit Status Card - Integrated into main grid */}
            <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6 }}>
              <Paper 
                sx={{ 
                  p: { xs: 1.5, sm: 2, md: 3 }, 
                  height: '100%',
                  borderRadius: { xs: 2, md: 3 },
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography 
                  variant="h6" 
                  fontWeight={600} 
                  gutterBottom
                  sx={{ fontSize: { xs: '0.95rem', sm: '1rem', md: '1.25rem' } }}
                >
                  🏠 Statut des unités
                </Typography>
                <Box sx={{ mt: { xs: 1.5, sm: 2 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: { xs: 1, sm: 1.5, md: 2 } }}>
                    <Typography 
                      color="text.secondary"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      Total
                    </Typography>
                    <Typography 
                      fontWeight="bold"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      {stats.units?.total || 0}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: { xs: 1, sm: 1.5, md: 2 } }}>
                    <Typography 
                      color="text.secondary"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      Occupées
                    </Typography>
                    <Typography 
                      fontWeight="bold" 
                      color="success.main"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      {stats.units?.occupied || 0}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: { xs: 1, sm: 1.5, md: 2 } }}>
                    <Typography 
                      color="text.secondary"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      Libres
                    </Typography>
                    <Typography 
                      fontWeight="bold" 
                      color="info.main"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      {stats.units?.vacant || 0}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: { xs: 1, sm: 1.5, md: 2 } }}>
                    <Typography 
                      color="text.secondary"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      En maintenance
                    </Typography>
                    <Typography 
                      fontWeight="bold" 
                      color="warning.main"
                      sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem', md: '1rem' } }}
                    >
                      {stats.units?.maintenance || 0}
                    </Typography>
                  </Box>
                  <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    mt: { xs: 1.5, sm: 2, md: 3 }, 
                    pt: { xs: 1, sm: 1.5, md: 2 }, 
                    borderTop: 1, 
                    borderColor: 'divider' 
                  }}>
                    <Typography 
                      variant="h6"
                      sx={{ fontSize: { xs: '0.95rem', sm: '1rem', md: '1.25rem' } }}
                    >
                      Taux d'occupation
                    </Typography>
                    <Typography 
                      variant="h6" 
                      color="primary"
                      sx={{ fontSize: { xs: '0.95rem', sm: '1rem', md: '1.25rem' } }}
                    >
                      {stats.occupancyRate || 0}%
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
};

export default Dashboard;
