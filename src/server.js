require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { validateEnv } = require('./config/environment');
const { errorHandler } = require('./middleware/errorHandler');
const { authenticateJWT } = require('./middleware/auth');
const { asyncHandler } = require('./utils/errors');

// Validate environment on startup
validateEnv();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request ID for tracking
app.use((req, res, next) => {
  req.id = Math.random().toString(36).substr(2, 9);
  next();
});

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/menu', require('./routes/menu.routes'));
app.use('/api/cart', authenticateJWT, require('./routes/cart.routes'));
app.use('/api/orders', authenticateJWT, require('./routes/order.routes'));
app.use('/api/ai', authenticateJWT, require('./routes/ai.routes'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Docs: http://localhost:${PORT}/api/docs`);
});

module.exports = app;
