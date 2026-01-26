const express = require('express');
const { bookings, partners, addBooking } = require('../data/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Créer une réservation (utilisateur)
router.post('/', authenticateToken, (req, res) => {
  if (req.user.type !== 'user') {
    return res.status(403).json({ error: 'Seuls les utilisateurs peuvent faire des réservations' });
  }

  const { partnerId, serviceId, date, time, guests, notes } = req.body;

  if (!partnerId || !serviceId || !date || !time) {
    return res.status(400).json({ error: 'Partenaire, service, date et heure requis' });
  }

  const partner = partners.find(p => p.id === partnerId);
  if (!partner) {
    return res.status(404).json({ error: 'Partenaire non trouvé' });
  }

  const service = partner.services.find(s => s.id === serviceId);
  if (!service) {
    return res.status(404).json({ error: 'Service non trouvé' });
  }

  const booking = addBooking({
    partnerId,
    userId: req.user.id,
    serviceId,
    date,
    time,
    guests: guests || 1,
    notes: notes || ''
  });

  res.status(201).json({
    message: 'Réservation confirmée',
    booking: {
      ...booking,
      partner: { businessName: partner.businessName, address: partner.address },
      service
    }
  });
});

// Récupérer les réservations d'un utilisateur
router.get('/user', authenticateToken, (req, res) => {
  if (req.user.type !== 'user') {
    return res.status(403).json({ error: 'Accès non autorisé' });
  }

  const userBookings = bookings
    .filter(b => b.userId === req.user.id)
    .map(b => {
      const partner = partners.find(p => p.id === b.partnerId);
      const service = partner?.services.find(s => s.id === b.serviceId);
      return {
        ...b,
        partner: partner ? { id: partner.id, businessName: partner.businessName, address: partner.address, images: partner.images } : null,
        service
      };
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  res.json(userBookings);
});

// Récupérer les réservations d'un partenaire
router.get('/partner', authenticateToken, (req, res) => {
  if (req.user.type !== 'partner') {
    return res.status(403).json({ error: 'Accès non autorisé' });
  }

  const partnerBookings = bookings
    .filter(b => b.partnerId === req.user.id)
    .map(b => {
      const partner = partners.find(p => p.id === b.partnerId);
      const service = partner?.services.find(s => s.id === b.serviceId);
      return { ...b, service };
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  res.json(partnerBookings);
});

// Mettre à jour le statut d'une réservation (partenaire)
router.put('/:id/status', authenticateToken, (req, res) => {
  const { status } = req.body;
  const validStatuses = ['confirmed', 'completed', 'cancelled', 'no-show'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Statut invalide' });
  }

  const bookingIndex = bookings.findIndex(b => b.id === req.params.id);
  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Réservation non trouvée' });
  }

  const booking = bookings[bookingIndex];

  // Vérifier les permissions
  if (req.user.type === 'partner' && booking.partnerId !== req.user.id) {
    return res.status(403).json({ error: 'Accès non autorisé' });
  }
  if (req.user.type === 'user' && booking.userId !== req.user.id) {
    return res.status(403).json({ error: 'Accès non autorisé' });
  }

  bookings[bookingIndex].status = status;

  res.json({ message: 'Statut mis à jour', booking: bookings[bookingIndex] });
});

// Annuler une réservation
router.delete('/:id', authenticateToken, (req, res) => {
  const bookingIndex = bookings.findIndex(b => b.id === req.params.id);
  if (bookingIndex === -1) {
    return res.status(404).json({ error: 'Réservation non trouvée' });
  }

  const booking = bookings[bookingIndex];

  // Vérifier les permissions
  if (req.user.type === 'user' && booking.userId !== req.user.id) {
    return res.status(403).json({ error: 'Accès non autorisé' });
  }
  if (req.user.type === 'partner' && booking.partnerId !== req.user.id) {
    return res.status(403).json({ error: 'Accès non autorisé' });
  }

  bookings[bookingIndex].status = 'cancelled';

  res.json({ message: 'Réservation annulée' });
});

module.exports = router;
