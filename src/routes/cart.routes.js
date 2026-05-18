const express = require('express');
const router = express.Router();
const { prisma } = require('../config/database');
const { asyncHandler } = require('../utils/errors');

// GET /api/cart
router.get('/', asyncHandler(async (req, res) => {
  let cart = await prisma.cart.findUnique({
    where: { userId: req.user.id },
    include: {
      items: {
        include: { menuItem: true }
      }
    }
  });
  
  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId: req.user.id },
      include: { items: { include: { menuItem: true } } }
    });
  }
  
  res.json(cart);
}));

// POST /api/cart/items
router.post('/items', asyncHandler(async (req, res) => {
  const { menuItemId, quantity } = req.body;
  
  let cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { userId: req.user.id } });
  }

  const menuItem = await prisma.menuItem.findUnique({ where: { id: menuItemId } });
  
  const cartItem = await prisma.cartItem.upsert({
    where: {
      cartId_menuItemId: { cartId: cart.id, menuItemId }
    },
    update: { quantity },
    create: {
      cartId: cart.id,
      menuItemId,
      quantity,
      priceAtAddTime: menuItem.price
    }
  });

  res.json(cartItem);
}));

// DELETE /api/cart/items/:menuItemId
router.delete('/items/:menuItemId', asyncHandler(async (req, res) => {
  const cart = await prisma.cart.findUnique({ where: { userId: req.user.id } });
  if (cart) {
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id, menuItemId: req.params.menuItemId }
    });
  }
  res.status(204).send();
}));

module.exports = router;
