/**
 * Authentication Controller
 * Handles user registration, login, and password management
 */

const { executeQuery, executeQuerySingle } = require('../utils/database');
const { hashPassword, comparePassword, validatePasswordStrength } = require('../utils/password');
const { generateToken, generateRefreshToken } = require('../utils/jwt');
const { sendPasswordResetEmail, sendWelcomeEmail } = require('../utils/email');
const { logger } = require('../utils/logger');
const { v4: uuidv4 } = require('uuid');

/**
 * Register new user
 */
exports.register = async (req, res, next) => {
  try {
    const { username, email, password, first_name, last_name, phone, language } = req.body;

    // Validate input
    if (!username || !email || !password || !first_name || !last_name) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Validate password strength
    const passwordValidation = validatePasswordStrength(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Password does not meet security requirements',
        errors: passwordValidation.errors
      });
    }

    // Check if user already exists
    const existingUser = await executeQuerySingle(
      'SELECT user_id FROM users WHERE email = ? OR username = ?',
      [email, username]
    );

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email or username already exists'
      });
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const result = await executeQuery(
      `INSERT INTO users (username, email, password_hash, first_name, last_name, phone, language, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`,
      [username, email, passwordHash, first_name, last_name, phone || null, language || 'English']
    );

    const userId = result.insertId;

    // Send welcome email
    try {
      await sendWelcomeEmail(email, first_name);
    } catch (error) {
      logger.warn('Failed to send welcome email:', error.message);
    }

    // Log activity
    await executeQuery(
      `INSERT INTO activity_logs (user_id, action_type, description, status)
       VALUES (?, 'login', 'User registered', 'success')`,
      [userId]
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user_id: userId,
        username,
        email,
        first_name,
        last_name,
        created_at: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Registration error:', error.message);
    next(error);
  }
};

/**
 * Login user
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find user
    const user = await executeQuerySingle(
      'SELECT * FROM users WHERE email = ? AND status = "active"',
      [email]
    );

    if (!user) {
      // Log failed attempt
      await executeQuery(
        `INSERT INTO login_attempts (email, status, ip_address, user_agent, failure_reason)
         VALUES (?, 'failed', ?, ?, 'User not found')`,
        [email, req.ip, req.get('user-agent')]
      );

      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password_hash);

    if (!isPasswordValid) {
      // Log failed attempt
      await executeQuery(
        `INSERT INTO login_attempts (email, status, ip_address, user_agent, failure_reason)
         VALUES (?, 'failed', ?, ?, 'Invalid password')`,
        [email, req.ip, req.get('user-agent')]
      );

      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate tokens
    const tokenPayload = {
      user_id: user.user_id,
      email: user.email,
      username: user.username,
      role: user.role
    };

    const token = generateToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Update last login
    await executeQuery(
      'UPDATE users SET last_login = NOW() WHERE user_id = ?',
      [user.user_id]
    );

    // Log successful login
    await executeQuery(
      `INSERT INTO login_attempts (email, status, ip_address, user_agent)
       VALUES (?, 'success', ?, ?)`,
      [email, req.ip, req.get('user-agent')]
    );

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        token,
        refresh_token: refreshToken,
        expires_in: 86400
      }
    });
  } catch (error) {
    logger.error('Login error:', error.message);
    next(error);
  }
};

/**
 * Refresh token
 */
exports.refreshToken = async (req, res, next) => {
  try {
    const { refresh_token } = req.body;

    if (!refresh_token) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required'
      });
    }

    // Verify refresh token (implementation depends on your JWT verification)
    const decoded = require('../utils/jwt').verifyRefreshToken(refresh_token);

    // Generate new access token
    const newToken = generateToken({
      user_id: decoded.user_id,
      email: decoded.email,
      username: decoded.username,
      role: decoded.role
    });

    res.status(200).json({
      success: true,
      data: {
        token: newToken,
        expires_in: 86400
      }
    });
  } catch (error) {
    logger.error('Token refresh error:', error.message);
    return res.status(401).json({
      success: false,
      message: 'Invalid refresh token'
    });
  }
};

/**
 * Forgot password
 */
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const user = await executeQuerySingle('SELECT user_id, first_name FROM users WHERE email = ?', [email]);

    if (!user) {
      // Return generic response for security
      return res.status(200).json({
        success: true,
        message: 'If account exists, password reset email will be sent'
      });
    }

    // Generate reset token
    const token = uuidv4();
    const tokenHash = require('crypto').createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour

    await executeQuery(
      `INSERT INTO password_resets (user_id, token, token_hash, email, expires_at, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [user.user_id, token, tokenHash, email]
    );

    // Send reset email
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    await sendPasswordResetEmail(email, resetLink);

    res.status(200).json({
      success: true,
      message: 'Password reset email sent'
    });
  } catch (error) {
    logger.error('Forgot password error:', error.message);
    next(error);
  }
};

/**
 * Reset password
 */
exports.resetPassword = async (req, res, next) => {
  try {
    const { token, new_password } = req.body;

    if (!token || !new_password) {
      return res.status(400).json({
        success: false,
        message: 'Token and new password are required'
      });
    }

    // Validate password strength
    const passwordValidation = validatePasswordStrength(new_password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'Password does not meet security requirements',
        errors: passwordValidation.errors
      });
    }

    const tokenHash = require('crypto').createHash('sha256').update(token).digest('hex');

    // Find valid reset token
    const resetRecord = await executeQuerySingle(
      `SELECT user_id FROM password_resets 
       WHERE token_hash = ? AND status = 'pending' AND expires_at > NOW()`,
      [tokenHash]
    );

    if (!resetRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Hash new password
    const passwordHash = await hashPassword(new_password);

    // Update password
    await executeQuery(
      'UPDATE users SET password_hash = ? WHERE user_id = ?',
      [passwordHash, resetRecord.user_id]
    );

    // Mark token as used
    await executeQuery(
      'UPDATE password_resets SET status = "used", used_at = NOW() WHERE token_hash = ?',
      [tokenHash]
    );

    res.status(200).json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    logger.error('Reset password error:', error.message);
    next(error);
  }
};

module.exports = exports;
