const jwt = require('jsonwebtoken');
const { JWT_SECRET } = process.env;

const JWT_EXPIRY = '7d';
const REFRESH_EXPIRY = '30d';

function signAccessToken(userId) {
  return jwt.sign(
    { userId, type: 'access' },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRY }
  );
}

function signRefreshToken(userId) {
  return jwt.sign(
    { userId, type: 'refresh' },
    JWT_SECRET,
    { expiresIn: REFRESH_EXPIRY }
  );
}

function verifyToken(token, type = 'access') {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.type !== type) throw new Error('Invalid token type');
    return decoded;
  } catch (err) {
    throw new Error(`Token verification failed: ${err.message}`);
  }
}

module.exports = { signAccessToken, signRefreshToken, verifyToken };
