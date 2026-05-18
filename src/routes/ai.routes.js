const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');
const { asyncHandler } = require('../utils/errors');

router.post('/chat', asyncHandler(async (req, res) => {
  const { message } = req.body;
  const result = await aiService.processChatCommand(req.user.id, message);
  res.json(result);
}));

module.exports = router;
