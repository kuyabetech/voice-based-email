/**
 * Password Hashing Utility
 */

const bcrypt = require('bcryptjs');
const { logger } = require('./logger');

const SALT_ROUNDS = 12;

/**
 * Hash password
 * @param {string} password - Plain text password
 * @returns {Promise<string>} Hashed password
 */
async function hashPassword(password) {
  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(password, salt);
    return hashedPassword;
  } catch (error) {
    logger.error('Error hashing password:', error.message);
    throw error;
  }
}

/**
 * Compare password with hash
 * @param {string} password - Plain text password
 * @param {string} passwordHash - Hashed password
 * @returns {Promise<boolean>} Password match result
 */
async function comparePassword(password, passwordHash) {
  try {
    const isMatch = await bcrypt.compare(password, passwordHash);
    return isMatch;
  } catch (error) {
    logger.error('Error comparing password:', error.message);
    throw error;
  }
}

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {object} Validation result
 */
function validatePasswordStrength(password) {
  const errors = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/[!@#$%^&*]/.test(password)) {
    errors.push('Password must contain at least one special character (!@#$%^&*)');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

module.exports = {
  hashPassword,
  comparePassword,
  validatePasswordStrength
};
