const bcrypt = require('bcrypt');
const validator = require('validator');
const { prisma } = require('../config/database');
const { ValidationError, ConflictError } = require('../utils/errors');
const { signAccessToken, signRefreshToken } = require('../utils/jwt');

async function hashPassword(plaintext) {
  return bcrypt.hash(plaintext, 12);
}

async function verifyPassword(plaintext, hash) {
  return bcrypt.compare(plaintext, hash);
}

function validatePassword(pwd) {
  if (pwd.length < 8) throw new ValidationError('Min 8 characters');
  if (!/[A-Z]/.test(pwd)) throw new ValidationError('Need 1 uppercase letter');
  if (!/\d/.test(pwd)) throw new ValidationError('Need 1 digit');
  if (!/[@$!%*?&]/.test(pwd)) throw new ValidationError('Need 1 special char');
}

async function register(email, password, name) {
  email = email.toLowerCase().trim();
  
  if (!validator.isEmail(email)) throw new ValidationError('Invalid email');
  validatePassword(password);
  if (name.trim().length < 2) throw new ValidationError('Name too short');

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new ConflictError('Email already registered');

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, passwordHash, name }
  });

  const accessToken = signAccessToken(user.id);
  const refreshToken = signRefreshToken(user.id);

  return {
    user: { id: user.id, email: user.email, name: user.name },
    accessToken,
    refreshToken
  };
}

async function login(email, password) {
  email = email.toLowerCase().trim();
  
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new ValidationError('Invalid email or password');

  const isValid = await verifyPassword(password, user.passwordHash);
  if (!isValid) throw new ValidationError('Invalid email or password');

  const accessToken = signAccessToken(user.id);
  const refreshToken = signRefreshToken(user.id);

  return {
    user: { id: user.id, email: user.email, name: user.name },
    accessToken,
    refreshToken
  };
}

module.exports = {
  register,
  login,
  hashPassword,
  verifyPassword
};
