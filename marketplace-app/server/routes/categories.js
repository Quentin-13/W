const express = require('express');
const { categories, partners } = require('../data/db');

const router = express.Router();

// Récupérer toutes les catégories
router.get('/', (req, res) => {
  const categoriesWithCount = categories.map(cat => ({
    ...cat,
    partnerCount: partners.filter(p => p.categoryId === cat.id).length
  }));

  res.json(categoriesWithCount);
});

// Récupérer une catégorie par ID
router.get('/:id', (req, res) => {
  const category = categories.find(c => c.id === req.params.id);

  if (!category) {
    return res.status(404).json({ error: 'Catégorie non trouvée' });
  }

  const categoryPartners = partners
    .filter(p => p.categoryId === req.params.id)
    .map(({ password, ...p }) => p);

  res.json({ ...category, partners: categoryPartners });
});

module.exports = router;
