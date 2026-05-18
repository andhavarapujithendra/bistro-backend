const express = require('express');
const router = express.Router();
const { asyncHandler } = require('../utils/errors');
const authService = require('../services/authService');
const { signAccessToken, verifyToken } = require('../utils/jwt');
const { ValidationError } = require('../utils/errors');

// POST /api/auth/register
router.post('/register', asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;
  const result = await authService.register(email, password, name);
  res.status(201).json(result);
}));

// POST /api/auth/login
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login(email, password);
  res.json(result);
}));

// POST /api/auth/refresh
router.post('/refresh', asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ValidationError('Refresh token required');
  
  const { userId } = verifyToken(refreshToken, 'refresh');
  const newAccessToken = signAccessToken(userId);
  const newRefreshToken = signRefreshToken(userId);

  res.json({
    accessToken: newAccessToken,
    refreshToken: newRefreshToken
  });
}));

module.exports = router;
