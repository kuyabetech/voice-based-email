/**
 * User Controller
 * Handles user profile and account management
 */

const { executeQuery, executeQuerySingle } = require('../utils/database');
const { hashPassword, comparePassword, validatePasswordStrength } = require('../utils/password');
const { logger } = require('../utils/logger');
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');

/**
 * Get current user profile
 */
exports.getCurrentUser = async (req, res, next) => {
  try {
    const user = await executeQuerySingle(
      'SELECT user_id, username, email, first_name, last_name, phone, language, role, status, voice_speed, voice_pitch, email_notifications, voice_feedback_enabled, high_contrast_mode, offline_mode_enabled, last_login, created_at, updated_at FROM users WHERE user_id = ?',
      [req.user.user_id]
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    logger.error('Get user error:', error.message);
    next(error);
  }
};

/**
 * Update user profile
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const { first_name, last_name, phone, language, voice_speed, voice_pitch, high_contrast_mode, offline_mode_enabled, email_notifications, voice_feedback_enabled } = req.body;

    const updateFields = [];
    const updateValues = [];

    if (first_name !== undefined) {
      updateFields.push('first_name = ?');
      updateValues.push(first_name);
    }

    if (last_name !== undefined) {
      updateFields.push('last_name = ?');
      updateValues.push(last_name);
    }

    if (phone !== undefined) {
      updateFields.push('phone = ?');
      updateValues.push(phone);
    }

    if (language !== undefined) {
      updateFields.push('language = ?');
      updateValues.push(language);
    }

    if (voice_speed !== undefined) {
      updateFields.push('voice_speed = ?');
      updateValues.push(Math.max(0.5, Math.min(2.0, voice_speed)));
    }

    if (voice_pitch !== undefined) {
      updateFields.push('voice_pitch = ?');
      updateValues.push(Math.max(0.5, Math.min(2.0, voice_pitch)));
    }

    if (high_contrast_mode !== undefined) {
      updateFields.push('high_contrast_mode = ?');
      updateValues.push(high_contrast_mode ? 1 : 0);
    }

    if (offline_mode_enabled !== undefined) {
      updateFields.push('offline_mode_enabled = ?');
      updateValues.push(offline_mode_enabled ? 1 : 0);
    }

    if (email_notifications !== undefined) {
      updateFields.push('email_notifications = ?');
      updateValues.push(email_notifications ? 1 : 0);
    }

    if (voice_feedback_enabled !== undefined) {
      updateFields.push('voice_feedback_enabled = ?');
      updateValues.push(voice_feedback_enabled ? 1 : 0);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    updateValues.push(req.user.user_id);
    const query = `UPDATE users SET ${updateFields.join(', ')} WHERE user_id = ?`;

    await executeQuery(query, updateValues);

    const updatedUser = await executeQuerySingle(
      'SELECT user_id, username, email, first_name, last_name, phone, language, voice_speed, voice_pitch, high_contrast_mode, offline_mode_enabled, email_notifications, voice_feedback_enabled, updated_at FROM users WHERE user_id = ?',
      [req.user.user_id]
    );

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser
    });
  } catch (error) {
    logger.error('Update profile error:', error.message);
    next(error);
  }
};

/**
 * Change password
 */
exports.changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({
        success: false,
        message: 'Current and new password are required'
      });
    }

    // Get user password hash
    const user = await executeQuerySingle(
      'SELECT password_hash FROM users WHERE user_id = ?',
      [req.user.user_id]
    );

    // Verify current password
    const isPasswordValid = await comparePassword(current_password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Validate new password
    const passwordValidation = validatePasswordStrength(new_password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({
        success: false,
        message: 'New password does not meet security requirements',
        errors: passwordValidation.errors
      });
    }

    // Hash new password
    const newPasswordHash = await hashPassword(new_password);

    // Update password
    await executeQuery(
      'UPDATE users SET password_hash = ? WHERE user_id = ?',
      [newPasswordHash, req.user.user_id]
    );

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    logger.error('Change password error:', error.message);
    next(error);
  }
};

/**
 * Enable 2FA
 */
exports.enable2FA = async (req, res, next) => {
  try {
    const secret = speakeasy.generateSecret({
      name: `VoiceMail Assist (${req.user.email})`,
      issuer: 'VoiceMail Assist'
    });

    // Generate backup codes
    const backupCodes = [];
    for (let i = 0; i < 10; i++) {
      backupCodes.push(Math.random().toString(36).substring(2, 10).toUpperCase());
    }

    // Generate QR code
    const qrCode = await QRCode.toDataURL(secret.otpauth_url);

    res.status(200).json({
      success: true,
      data: {
        qr_code: qrCode,
        secret: secret.base32,
        backup_codes: backupCodes
      }
    });
  } catch (error) {
    logger.error('Enable 2FA error:', error.message);
    next(error);
  }
};

/**
 * Verify 2FA
 */
exports.verify2FA = async (req, res, next) => {
  try {
    const { token, secret } = req.body;

    if (!token || !secret) {
      return res.status(400).json({
        success: false,
        message: 'Token and secret are required'
      });
    }

    const isTokenValid = speakeasy.totp.verify({
      secret: secret,
      encoding: 'base32',
      token: token
    });

    if (!isTokenValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid 2FA token'
      });
    }

    // Store 2FA settings
    await executeQuery(
      'UPDATE users SET two_factor_enabled = true, two_factor_secret = ? WHERE user_id = ?',
      [secret, req.user.user_id]
    );

    res.status(200).json({
      success: true,
      message: '2FA enabled successfully'
    });
  } catch (error) {
    logger.error('Verify 2FA error:', error.message);
    next(error);
  }
};

/**
 * Get user activity history
 */
exports.getActivityHistory = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = parseInt(req.query.offset) || 0;

    const activities = await executeQuery(
      `SELECT log_id, action, action_type, description, ip_address, browser, device_type, created_at
       FROM activity_logs
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [req.user.user_id, limit, offset]
    );

    const countResult = await executeQuerySingle(
      'SELECT COUNT(*) as total FROM activity_logs WHERE user_id = ?',
      [req.user.user_id]
    );

    res.status(200).json({
      success: true,
      data: {
        activities,
        pagination: {
          total: countResult.total,
          limit,
          offset,
          pages: Math.ceil(countResult.total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get activity history error:', error.message);
    next(error);
  }
};

module.exports = exports;
