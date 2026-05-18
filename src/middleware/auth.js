const { verifyToken } = require('../utils/jwt');
const { UnauthorizedError } = require('../utils/errors');

function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader?.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Missing or invalid token'));
  }

  const token = authHeader.slice(7); // Remove "Bearer "
  
  try {
    const decoded = verifyToken(token, 'access');
    req.user = { id: decoded.userId };
    next();
  } catch (err) {
    next(new UnauthorizedError('Invalid token'));
  }
}

module.exports = { authenticateJWT };
