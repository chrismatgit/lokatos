export { default as FR } from './translations';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', name: 'Dollar américain' },
  CDF: { code: 'CDF', symbol: 'FC', name: 'Franc congolais' },
};

export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  LANDLORD: 'landlord',
  TENANT: 'tenant',
  ACCOUNTANT: 'accountant',
};

export const ROLE_LABELS = {
  admin: 'Administrateur',
  manager: 'Gestionnaire',
  landlord: 'Propriétaire',
  tenant: 'Locataire',
  accountant: 'Comptable',
};

export const UNIT_TYPES = {
  apartment: 'Appartement',
  shop: 'Boutique',
  office: 'Bureau',
  warehouse: 'Entrepôt',
};

export const UNIT_STATUSES = {
  available: 'Disponible',
  occupied: 'Occupé',
  maintenance: 'En maintenance',
  reserved: 'Réservé',
};

export const PAYMENT_METHODS = {
  cash: 'Espèces',
  bank_transfer: 'Virement bancaire',
  mobile_money: 'Mobile Money',
  check: 'Chèque',
};

export const PAYMENT_STATUSES = {
  pending: 'En attente',
  completed: 'Complété',
  failed: 'Échoué',
  cancelled: 'Annulé',
  partial: 'Partiel',
};

export const PAYMENT_TYPES = {
  rent: 'Loyer',
  deposit: 'Caution',
  late_fee: 'Frais de retard',
  maintenance: 'Maintenance',
  other: 'Autre',
};

export const LEASE_STATUSES = {
  active: 'Actif',
  expired: 'Expiré',
  terminated: 'Résilié',
  pending: 'En attente',
};

export const MAINTENANCE_PRIORITIES = {
  low: 'Basse',
  medium: 'Moyenne',
  high: 'Haute',
  urgent: 'Urgente',
};

export const MAINTENANCE_STATUSES = {
  pending: 'En attente',
  in_progress: 'En cours',
  completed: 'Terminé',
  cancelled: 'Annulé',
};

export const MAINTENANCE_CATEGORIES = {
  plumbing: 'Plomberie',
  electrical: 'Électricité',
  hvac: 'Climatisation',
  appliances: 'Appareils',
  structural: 'Structure',
  other: 'Autre',
};

export const BUILDING_TYPES = {
  residential: 'Résidentiel',
  commercial: 'Commercial',
  mixed: 'Mixte',
};

export const AMENITIES = {
  parking: 'Parking',
  security: 'Sécurité 24h',
  elevator: 'Ascenseur',
  generator: 'Groupe électrogène',
  air_conditioning: 'Climatisation',
  hot_water: 'Eau chaude',
  balcony: 'Balcon',
  storage: 'Réserve',
  garden: 'Jardin',
  pool: 'Piscine',
  gym: 'Salle de sport',
};
