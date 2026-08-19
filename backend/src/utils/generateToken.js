import jwt from 'jsonwebtoken';

/**
 * Generate JWT Token
 * @param {string} userId - User ID
 * @param {string} role - User role (manager or agent)
 * @returns {string} JWT token
 */
const generateToken = (userId, role) => {
  const payload = {
    id: userId,
    role,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  return token;
};

export default generateToken;
