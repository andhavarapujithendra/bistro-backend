const logger = require('../utils/logger');
const { APIError, ValidationError, UnauthorizedError } = require('../utils/errors');

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err.message;

  logger.error({
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    userId: req.user?.id,
    requestId: req.id
  });

  res.status(statusCode).json({
    error: message,
    requestId: req.id
  });
}

module.exports = {
  errorHandler
};
