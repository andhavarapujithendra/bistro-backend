const express = require('express');
const router = express.Router();
const { prisma } = require('../config/database');
const { asyncHandler } = require('../utils/errors');

// GET /api/menu
router.get('/', asyncHandler(async (req, res) => {
  const categories = await prisma.category.findMany({
    include: {
      menuItems: true
    }
  });
  res.json(categories);
}));

module.exports = router;
