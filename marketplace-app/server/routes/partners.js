const express = require('express');
const { partners, categories, subscriptionPlans, getPartnerStats } = require('../data/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Récupérer tous les partenaires (avec filtres)
router.get('/', (req, res) => {
  const { categoryId, search, rating, priceRange } = req.query;

  let filteredPartners = partners.map(({ password, ...p }) => p);

  if (categoryId) {
    filteredPartners = filteredPartners.filter(p => p.categoryId === categoryId);
  }

  if (search) {
    const searchLower = search.toLowerCase();
    filteredPartners = filteredPartners.filter(p =>
      p.businessName.toLowerCase().includes(searchLower) ||
      p.description.toLowerCase().includes(searchLower) ||
      p.address.toLowerCase().includes(searchLower)
    );
  }

  if (rating) {
    filteredPartners = filteredPartners.filter(p => p.rating >= parseFloat(rating));
  }

  if (priceRange) {
    filteredPartners = filteredPartners.filter(p => p.priceRange === priceRange);
  }

  // Ajouter la catégorie à chaque partenaire
  filteredPartners = filteredPartners.map(p => ({
    ...p,
    category: categories.find(c => c.id === p.categoryId)
  }));

  res.json(filteredPartners);
});

// Partenaires populaires (pour la page d'accueil)
router.get('/popular', (req, res) => {
  const popularPartners = partners
    .map(({ password, ...p }) => ({
      ...p,
      category: categories.find(c => c.id === p.categoryId)
    }))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 6);

  res.json(popularPartners);
});

// Récupérer un partenaire par ID
router.get('/:id', (req, res) => {
  const partner = partners.find(p => p.id === req.params.id);

  if (!partner) {
    return res.status(404).json({ error: 'Partenaire non trouvé' });
  }

  const { password, ...partnerData } = partner;
  const category = categories.find(c => c.id === partner.categoryId);

  res.json({ ...partnerData, category });
});

// Dashboard partenaire - Statistiques
router.get('/:id/stats', authenticateToken, (req, res) => {
  if (req.user.type !== 'partner' || req.user.id !== req.params.id) {
    return res.status(403).json({ error: 'Accès non autorisé' });
  }

  const stats = getPartnerStats(req.params.id);
  res.json(stats);
});

// Mettre à jour le profil partenaire
router.put('/:id', authenticateToken, (req, res) => {
  if (req.user.type !== 'partner' || req.user.id !== req.params.id) {
    return res.status(403).json({ error: 'Accès non autorisé' });
  }

  const partnerIndex = partners.findIndex(p => p.id === req.params.id);
  if (partnerIndex === -1) {
    return res.status(404).json({ error: 'Partenaire non trouvé' });
  }

  const allowedUpdates = ['businessName', 'description', 'address', 'phone', 'services', 'images', 'priceRange', 'openingHours'];
  const updates = {};

  allowedUpdates.forEach(field => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  partners[partnerIndex] = { ...partners[partnerIndex], ...updates };

  const { password, ...partnerData } = partners[partnerIndex];
  res.json({ message: 'Profil mis à jour', partner: partnerData });
});

// Récupérer les plans d'abonnement
router.get('/subscription/plans', (req, res) => {
  res.json(subscriptionPlans);
});

// Changer de plan d'abonnement
router.post('/:id/subscription', authenticateToken, (req, res) => {
  if (req.user.type !== 'partner' || req.user.id !== req.params.id) {
    return res.status(403).json({ error: 'Accès non autorisé' });
  }

  const { planId } = req.body;
  const plan = subscriptionPlans.find(p => p.id === planId);

  if (!plan) {
    return res.status(400).json({ error: 'Plan invalide' });
  }

  const partnerIndex = partners.findIndex(p => p.id === req.params.id);
  if (partnerIndex === -1) {
    return res.status(404).json({ error: 'Partenaire non trouvé' });
  }

  partners[partnerIndex].subscriptionPlan = planId;
  partners[partnerIndex].commissionRate = plan.commissionRate;

  res.json({
    message: `Abonnement changé vers ${plan.name}`,
    subscriptionPlan: planId,
    commissionRate: plan.commissionRate
  });
});

module.exports = router;
