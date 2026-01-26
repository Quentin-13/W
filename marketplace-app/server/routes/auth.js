const express = require('express');
const bcrypt = require('bcryptjs');
const { users, partners, addUser, addPartner } = require('../data/db');
const { generateToken, authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Inscription utilisateur (gratuit)
router.post('/register/user', async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, mot de passe et nom requis' });
    }

    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'Cet email est déjà utilisé' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = addUser({ email, password: hashedPassword, name, phone });

    const token = generateToken({ id: user.id, email: user.email, type: 'user' });

    res.status(201).json({
      message: 'Compte créé avec succès',
      user: { id: user.id, email: user.email, name: user.name },
      token
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de l\'inscription' });
  }
});

// Inscription partenaire (professionnel)
router.post('/register/partner', async (req, res) => {
  try {
    const { email, password, businessName, categoryId, description, address, phone, services } = req.body;

    if (!email || !password || !businessName || !categoryId) {
      return res.status(400).json({ error: 'Email, mot de passe, nom commercial et catégorie requis' });
    }

    const existingPartner = partners.find(p => p.email === email);
    if (existingPartner) {
      return res.status(400).json({ error: 'Cet email est déjà utilisé' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const partner = addPartner({
      email,
      password: hashedPassword,
      businessName,
      categoryId,
      description: description || '',
      address: address || '',
      phone: phone || '',
      services: services || [],
      images: [],
      priceRange: '€€',
      openingHours: {},
      commissionRate: 5.0,
      subscriptionPlan: 'starter'
    });

    const token = generateToken({ id: partner.id, email: partner.email, type: 'partner' });

    res.status(201).json({
      message: 'Compte partenaire créé avec succès',
      partner: { id: partner.id, email: partner.email, businessName: partner.businessName },
      token
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de l\'inscription' });
  }
});

// Connexion utilisateur
router.post('/login/user', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const token = generateToken({ id: user.id, email: user.email, type: 'user' });

    res.json({
      message: 'Connexion réussie',
      user: { id: user.id, email: user.email, name: user.name },
      token
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la connexion' });
  }
});

// Connexion partenaire
router.post('/login/partner', async (req, res) => {
  try {
    const { email, password } = req.body;

    const partner = partners.find(p => p.email === email);
    if (!partner) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const validPassword = await bcrypt.compare(password, partner.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const token = generateToken({ id: partner.id, email: partner.email, type: 'partner' });

    res.json({
      message: 'Connexion réussie',
      partner: {
        id: partner.id,
        email: partner.email,
        businessName: partner.businessName,
        subscriptionPlan: partner.subscriptionPlan
      },
      token
    });
  } catch (error) {
    res.status(500).json({ error: 'Erreur lors de la connexion' });
  }
});

// Vérifier le token et récupérer le profil
router.get('/me', authenticateToken, (req, res) => {
  if (req.user.type === 'user') {
    const user = users.find(u => u.id === req.user.id);
    if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
    res.json({ type: 'user', user: { id: user.id, email: user.email, name: user.name, phone: user.phone } });
  } else {
    const partner = partners.find(p => p.id === req.user.id);
    if (!partner) return res.status(404).json({ error: 'Partenaire non trouvé' });
    const { password, ...partnerData } = partner;
    res.json({ type: 'partner', partner: partnerData });
  }
});

module.exports = router;
