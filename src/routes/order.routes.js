const express = require('express');
const router = express.Router();
const { prisma } = require('../config/database');
const { asyncHandler, ValidationError } = require('../utils/errors');

// GET /api/orders
router.get('/', asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    include: { items: { include: { menuItem: true } } },
    orderBy: { createdAt: 'desc' }
  });
  res.json(orders);
}));

// POST /api/orders
router.post('/', asyncHandler(async (req, res) => {
  const cart = await prisma.cart.findUnique({
    where: { userId: req.user.id },
    include: { items: { include: { menuItem: true } } }
  });

  if (!cart || cart.items.length === 0) {
    throw new ValidationError('Cart is empty');
  }

  let total = 0;
  cart.items.forEach(item => {
    total += item.quantity * item.priceAtAddTime;
  });

  const order = await prisma.order.create({
    data: {
      userId: req.user.id,
      total,
      status: 'PENDING',
      items: {
        create: cart.items.map(item => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          priceAtOrderTime: item.priceAtAddTime
        }))
      }
    },
    include: { items: { include: { menuItem: true } } }
  });

  // Clear cart
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

  res.status(201).json(order);
}));

module.exports = router;
