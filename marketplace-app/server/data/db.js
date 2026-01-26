const { v4: uuidv4 } = require('uuid');

// Catégories disponibles
const categories = [
  { id: '1', name: 'Restaurants', icon: 'utensils', color: '#FF6B6B', description: 'Réservez une table' },
  { id: '2', name: 'Coiffeurs', icon: 'scissors', color: '#4ECDC4', description: 'Prenez rendez-vous' },
  { id: '3', name: 'Bien-être & Spa', icon: 'sparkles', color: '#A78BFA', description: 'Détente et relaxation' },
  { id: '4', name: 'Médecins', icon: 'stethoscope', color: '#60A5FA', description: 'Consultations' },
  { id: '5', name: 'Sport & Fitness', icon: 'dumbbell', color: '#F59E0B', description: 'Activités sportives' },
  { id: '6', name: 'Beauté & Esthétique', icon: 'heart', color: '#EC4899', description: 'Soins beauté' },
  { id: '7', name: 'Auto & Moto', icon: 'car', color: '#6B7280', description: 'Entretien véhicule' },
  { id: '8', name: 'Événements', icon: 'calendar', color: '#8B5CF6', description: 'Sorties et loisirs' },
];

// Utilisateurs (clients gratuits)
const users = [
  { id: '1', email: 'user@test.com', password: '$2a$10$XQxBtPH9Jl8o0H3jqE5qOuKAT8YxLpVJ0Xt9G0tZdPGzR1qE8v5Ry', name: 'Jean Dupont', phone: '0612345678', createdAt: new Date('2024-01-15') },
];

// Partenaires (professionnels payants)
const partners = [
  {
    id: '1',
    email: 'restaurant@test.com',
    password: '$2a$10$XQxBtPH9Jl8o0H3jqE5qOuKAT8YxLpVJ0Xt9G0tZdPGzR1qE8v5Ry',
    businessName: 'Le Petit Bistrot',
    categoryId: '1',
    description: 'Restaurant français traditionnel avec une cuisine raffinée et un service chaleureux.',
    address: '12 Rue de la Paix, 75002 Paris',
    phone: '0145678901',
    rating: 4.7,
    reviewCount: 234,
    images: ['https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800'],
    priceRange: '€€',
    openingHours: { lundi: '12:00-14:30, 19:00-22:30', mardi: '12:00-14:30, 19:00-22:30', mercredi: '12:00-14:30, 19:00-22:30', jeudi: '12:00-14:30, 19:00-22:30', vendredi: '12:00-14:30, 19:00-23:00', samedi: '19:00-23:00', dimanche: 'Fermé' },
    services: [
      { id: 's1', name: 'Déjeuner', duration: 90, price: 0 },
      { id: 's2', name: 'Dîner', duration: 120, price: 0 },
      { id: 's3', name: 'Brunch Weekend', duration: 120, price: 35 }
    ],
    commissionRate: 2.5,
    subscriptionPlan: 'premium',
    verified: true,
    createdAt: new Date('2023-06-01')
  },
  {
    id: '2',
    email: 'coiffeur@test.com',
    password: '$2a$10$XQxBtPH9Jl8o0H3jqE5qOuKAT8YxLpVJ0Xt9G0tZdPGzR1qE8v5Ry',
    businessName: 'Hair Studio Paris',
    categoryId: '2',
    description: 'Salon de coiffure moderne spécialisé dans les colorations et coupes tendance.',
    address: '45 Avenue des Champs-Élysées, 75008 Paris',
    phone: '0156789012',
    rating: 4.9,
    reviewCount: 567,
    images: ['https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800'],
    priceRange: '€€€',
    openingHours: { lundi: 'Fermé', mardi: '10:00-19:00', mercredi: '10:00-19:00', jeudi: '10:00-20:00', vendredi: '10:00-20:00', samedi: '09:00-18:00', dimanche: 'Fermé' },
    services: [
      { id: 's1', name: 'Coupe Femme', duration: 45, price: 55 },
      { id: 's2', name: 'Coupe Homme', duration: 30, price: 35 },
      { id: 's3', name: 'Coloration', duration: 90, price: 85 },
      { id: 's4', name: 'Balayage', duration: 120, price: 120 },
      { id: 's5', name: 'Brushing', duration: 30, price: 30 }
    ],
    commissionRate: 3.0,
    subscriptionPlan: 'premium',
    verified: true,
    createdAt: new Date('2023-03-15')
  },
  {
    id: '3',
    email: 'spa@test.com',
    password: '$2a$10$XQxBtPH9Jl8o0H3jqE5qOuKAT8YxLpVJ0Xt9G0tZdPGzR1qE8v5Ry',
    businessName: 'Zen Spa & Wellness',
    categoryId: '3',
    description: 'Espace bien-être luxueux proposant massages, soins du corps et rituels relaxants.',
    address: '8 Place Vendôme, 75001 Paris',
    phone: '0167890123',
    rating: 4.8,
    reviewCount: 189,
    images: ['https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800'],
    priceRange: '€€€€',
    openingHours: { lundi: '10:00-20:00', mardi: '10:00-20:00', mercredi: '10:00-20:00', jeudi: '10:00-21:00', vendredi: '10:00-21:00', samedi: '10:00-19:00', dimanche: '11:00-18:00' },
    services: [
      { id: 's1', name: 'Massage Relaxant 60min', duration: 60, price: 90 },
      { id: 's2', name: 'Massage Deep Tissue 90min', duration: 90, price: 130 },
      { id: 's3', name: 'Soin Visage Premium', duration: 75, price: 110 },
      { id: 's4', name: 'Rituel Corps Complet', duration: 120, price: 180 },
      { id: 's5', name: 'Accès Spa + Hammam', duration: 180, price: 65 }
    ],
    commissionRate: 4.0,
    subscriptionPlan: 'enterprise',
    verified: true,
    createdAt: new Date('2023-01-10')
  },
  {
    id: '4',
    email: 'fitness@test.com',
    password: '$2a$10$XQxBtPH9Jl8o0H3jqE5qOuKAT8YxLpVJ0Xt9G0tZdPGzR1qE8v5Ry',
    businessName: 'FitClub Premium',
    categoryId: '5',
    description: 'Salle de sport moderne avec coaching personnalisé et cours collectifs variés.',
    address: '23 Rue du Faubourg Saint-Honoré, 75008 Paris',
    phone: '0178901234',
    rating: 4.6,
    reviewCount: 412,
    images: ['https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800'],
    priceRange: '€€',
    openingHours: { lundi: '06:00-23:00', mardi: '06:00-23:00', mercredi: '06:00-23:00', jeudi: '06:00-23:00', vendredi: '06:00-22:00', samedi: '08:00-20:00', dimanche: '09:00-18:00' },
    services: [
      { id: 's1', name: 'Séance découverte', duration: 60, price: 0 },
      { id: 's2', name: 'Coaching Personnel 1h', duration: 60, price: 70 },
      { id: 's3', name: 'Cours Yoga', duration: 60, price: 25 },
      { id: 's4', name: 'Cours CrossFit', duration: 45, price: 20 },
      { id: 's5', name: 'Pack 10 séances', duration: 60, price: 150 }
    ],
    commissionRate: 2.0,
    subscriptionPlan: 'standard',
    verified: true,
    createdAt: new Date('2023-09-20')
  },
  {
    id: '5',
    email: 'beaute@test.com',
    password: '$2a$10$XQxBtPH9Jl8o0H3jqE5qOuKAT8YxLpVJ0Xt9G0tZdPGzR1qE8v5Ry',
    businessName: 'Beauty Corner',
    categoryId: '6',
    description: 'Institut de beauté proposant manucure, pédicure, épilation et soins du visage.',
    address: '67 Boulevard Haussmann, 75008 Paris',
    phone: '0189012345',
    rating: 4.5,
    reviewCount: 298,
    images: ['https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800'],
    priceRange: '€€',
    openingHours: { lundi: '10:00-19:00', mardi: '10:00-19:00', mercredi: '10:00-19:00', jeudi: '10:00-20:00', vendredi: '10:00-20:00', samedi: '10:00-18:00', dimanche: 'Fermé' },
    services: [
      { id: 's1', name: 'Manucure classique', duration: 30, price: 25 },
      { id: 's2', name: 'Manucure semi-permanent', duration: 45, price: 40 },
      { id: 's3', name: 'Pédicure complète', duration: 45, price: 35 },
      { id: 's4', name: 'Épilation jambes', duration: 30, price: 30 },
      { id: 's5', name: 'Soin visage express', duration: 30, price: 45 }
    ],
    commissionRate: 3.5,
    subscriptionPlan: 'standard',
    verified: true,
    createdAt: new Date('2023-07-05')
  }
];

// Réservations
const bookings = [
  { id: '1', partnerId: '1', userId: '1', serviceId: 's2', date: '2024-01-20', time: '19:30', status: 'completed', guests: 2, totalPrice: 0, commissionAmount: 5, createdAt: new Date('2024-01-18') },
  { id: '2', partnerId: '2', userId: '1', serviceId: 's1', date: '2024-01-22', time: '14:00', status: 'completed', guests: 1, totalPrice: 55, commissionAmount: 1.65, createdAt: new Date('2024-01-20') },
  { id: '3', partnerId: '3', userId: '1', serviceId: 's1', date: '2024-01-25', time: '11:00', status: 'completed', guests: 1, totalPrice: 90, commissionAmount: 3.60, createdAt: new Date('2024-01-23') },
  { id: '4', partnerId: '1', userId: '1', serviceId: 's1', date: '2024-02-05', time: '12:30', status: 'completed', guests: 4, totalPrice: 0, commissionAmount: 10, createdAt: new Date('2024-02-01') },
  { id: '5', partnerId: '2', userId: '1', serviceId: 's3', date: '2024-02-10', time: '10:00', status: 'completed', guests: 1, totalPrice: 85, commissionAmount: 2.55, createdAt: new Date('2024-02-08') },
];

// Plans d'abonnement partenaires
const subscriptionPlans = [
  { id: 'starter', name: 'Starter', price: 0, features: ['Visibilité basique', 'Jusqu\'à 50 réservations/mois', 'Commission 5%'], commissionRate: 5.0 },
  { id: 'standard', name: 'Standard', price: 49, features: ['Visibilité améliorée', 'Réservations illimitées', 'Commission 3%', 'Statistiques basiques', 'Support email'], commissionRate: 3.0 },
  { id: 'premium', name: 'Premium', price: 99, features: ['Visibilité prioritaire', 'Réservations illimitées', 'Commission 2%', 'Statistiques avancées', 'Support prioritaire', 'Badge vérifié'], commissionRate: 2.0 },
  { id: 'enterprise', name: 'Enterprise', price: 199, features: ['Visibilité maximale', 'Réservations illimitées', 'Commission 1.5%', 'Analytics complet', 'Account manager dédié', 'API access', 'Multi-établissements'], commissionRate: 1.5 },
];

// Fonctions utilitaires
const generateId = () => uuidv4();

const addUser = (user) => {
  const newUser = { ...user, id: generateId(), createdAt: new Date() };
  users.push(newUser);
  return newUser;
};

const addPartner = (partner) => {
  const newPartner = { ...partner, id: generateId(), createdAt: new Date(), rating: 0, reviewCount: 0, verified: false };
  partners.push(newPartner);
  return newPartner;
};

const addBooking = (booking) => {
  const partner = partners.find(p => p.id === booking.partnerId);
  const service = partner?.services.find(s => s.id === booking.serviceId);
  const commissionAmount = service ? (service.price * (partner.commissionRate / 100)) : 2.5;

  const newBooking = {
    ...booking,
    id: generateId(),
    createdAt: new Date(),
    status: 'confirmed',
    totalPrice: service?.price || 0,
    commissionAmount: Math.max(commissionAmount, 0.50) // Minimum 0.50€ de commission
  };
  bookings.push(newBooking);
  return newBooking;
};

const getPartnerStats = (partnerId) => {
  const partnerBookings = bookings.filter(b => b.partnerId === partnerId);
  const completedBookings = partnerBookings.filter(b => b.status === 'completed');

  const totalRevenue = completedBookings.reduce((sum, b) => sum + b.totalPrice, 0);
  const totalCommission = completedBookings.reduce((sum, b) => sum + b.commissionAmount, 0);
  const pendingCommission = partnerBookings.filter(b => b.status === 'confirmed').reduce((sum, b) => sum + b.commissionAmount, 0);

  // Statistiques par mois
  const monthlyStats = {};
  completedBookings.forEach(b => {
    const month = new Date(b.date).toLocaleString('fr-FR', { month: 'short', year: '2-digit' });
    if (!monthlyStats[month]) {
      monthlyStats[month] = { bookings: 0, revenue: 0, commission: 0 };
    }
    monthlyStats[month].bookings += 1;
    monthlyStats[month].revenue += b.totalPrice;
    monthlyStats[month].commission += b.commissionAmount;
  });

  return {
    totalBookings: partnerBookings.length,
    completedBookings: completedBookings.length,
    cancelledBookings: partnerBookings.filter(b => b.status === 'cancelled').length,
    upcomingBookings: partnerBookings.filter(b => b.status === 'confirmed').length,
    totalRevenue,
    totalCommission,
    pendingCommission,
    monthlyStats: Object.entries(monthlyStats).map(([month, data]) => ({ month, ...data })),
    averageBookingValue: completedBookings.length > 0 ? totalRevenue / completedBookings.length : 0
  };
};

module.exports = {
  categories,
  users,
  partners,
  bookings,
  subscriptionPlans,
  generateId,
  addUser,
  addPartner,
  addBooking,
  getPartnerStats
};
