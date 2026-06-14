/**
 * Email Controller
 * Handles email management operations
 */

const { executeQuery, executeQuerySingle } = require('../utils/database');
const { sendEmail } = require('../utils/email');
const { logger } = require('../utils/logger');

/**
 * Get inbox emails
 */
exports.getInbox = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = parseInt(req.query.offset) || 0;
    const filter = req.query.filter || 'all';

    let whereClause = 'user_id = ? AND email_type = "inbox" AND is_spam = 0';

    if (filter === 'unread') {
      whereClause += ' AND is_read = 0';
    } else if (filter === 'starred') {
      whereClause += ' AND is_starred = 1';
    }

    const emails = await executeQuery(
      `SELECT email_id, sender, subject, body, is_read, is_starred, priority, received_at, summary
       FROM emails
       WHERE ${whereClause}
       ORDER BY received_at DESC
       LIMIT ? OFFSET ?`,
      [req.user.user_id, limit, offset]
    );

    const countResult = await executeQuerySingle(
      `SELECT COUNT(*) as total FROM emails WHERE ${whereClause}`,
      [req.user.user_id]
    );

    const unreadResult = await executeQuerySingle(
      'SELECT COUNT(*) as count FROM emails WHERE user_id = ? AND is_read = 0 AND email_type = "inbox"',
      [req.user.user_id]
    );

    res.status(200).json({
      success: true,
      data: {
        emails,
        unread_count: unreadResult.count,
        pagination: {
          total: countResult.total,
          limit,
          offset,
          pages: Math.ceil(countResult.total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get inbox error:', error.message);
    next(error);
  }
};

/**
 * Get sent emails
 */
exports.getSent = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = parseInt(req.query.offset) || 0;

    const emails = await executeQuery(
      `SELECT email_id, recipient, subject, body, sent_at
       FROM emails
       WHERE user_id = ? AND email_type = "sent"
       ORDER BY sent_at DESC
       LIMIT ? OFFSET ?`,
      [req.user.user_id, limit, offset]
    );

    const countResult = await executeQuerySingle(
      'SELECT COUNT(*) as total FROM emails WHERE user_id = ? AND email_type = "sent"',
      [req.user.user_id]
    );

    res.status(200).json({
      success: true,
      data: {
        emails,
        pagination: {
          total: countResult.total,
          limit,
          offset
        }
      }
    });
  } catch (error) {
    logger.error('Get sent emails error:', error.message);
    next(error);
  }
};

/**
 * Get draft emails
 */
exports.getDrafts = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = parseInt(req.query.offset) || 0;

    const emails = await executeQuery(
      `SELECT email_id, recipient, subject, body, created_at
       FROM emails
       WHERE user_id = ? AND email_type = "draft"
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [req.user.user_id, limit, offset]
    );

    const countResult = await executeQuerySingle(
      'SELECT COUNT(*) as total FROM emails WHERE user_id = ? AND email_type = "draft"',
      [req.user.user_id]
    );

    res.status(200).json({
      success: true,
      data: {
        emails,
        pagination: {
          total: countResult.total,
          limit,
          offset
        }
      }
    });
  } catch (error) {
    logger.error('Get drafts error:', error.message);
    next(error);
  }
};

/**
 * Get single email
 */
exports.getEmail = async (req, res, next) => {
  try {
    const { email_id } = req.params;

    const email = await executeQuerySingle(
      'SELECT * FROM emails WHERE email_id = ? AND user_id = ?',
      [email_id, req.user.user_id]
    );

    if (!email) {
      return res.status(404).json({
        success: false,
        message: 'Email not found'
      });
    }

    res.status(200).json({
      success: true,
      data: email
    });
  } catch (error) {
    logger.error('Get email error:', error.message);
    next(error);
  }
};

/**
 * Compose email (save as draft)
 */
exports.composeEmail = async (req, res, next) => {
  try {
    const { recipient, subject, body, priority } = req.body;

    if (!recipient || !body) {
      return res.status(400).json({
        success: false,
        message: 'Recipient and body are required'
      });
    }

    const result = await executeQuery(
      `INSERT INTO emails (user_id, recipient, subject, body, email_type, priority)
       VALUES (?, ?, ?, ?, 'draft', ?)`,
      [req.user.user_id, recipient, subject || '', body, priority || 'normal']
    );

    res.status(201).json({
      success: true,
      message: 'Email saved as draft',
      data: {
        email_id: result.insertId,
        recipient,
        subject,
        email_type: 'draft',
        created_at: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Compose email error:', error.message);
    next(error);
  }
};

/**
 * Send email
 */
exports.sendEmail = async (req, res, next) => {
  try {
    const { recipient, subject, body, priority, draft_id } = req.body;

    if (!recipient || !body) {
      return res.status(400).json({
        success: false,
        message: 'Recipient and body are required'
      });
    }

    // Send email via SMTP
    try {
      await sendEmail({
        to: recipient,
        subject: subject || '(No Subject)',
        html: body
      });
    } catch (error) {
      logger.error('SMTP error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to send email'
      });
    }

    // Save email record
    const result = await executeQuery(
      `INSERT INTO emails (user_id, sender, recipient, subject, body, email_type, sent_at, priority)
       VALUES (?, ?, ?, ?, ?, 'sent', NOW(), ?)`,
      [req.user.user_id, req.user.email, recipient, subject || '', body, priority || 'normal']
    );

    // Update draft if exists
    if (draft_id) {
      await executeQuery(
        'UPDATE emails SET email_type = "archive" WHERE email_id = ? AND user_id = ?',
        [draft_id, req.user.user_id]
      );
    }

    res.status(200).json({
      success: true,
      message: 'Email sent successfully',
      data: {
        email_id: result.insertId,
        recipient,
        email_type: 'sent',
        sent_at: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Send email error:', error.message);
    next(error);
  }
};

/**
 * Reply to email
 */
exports.replyEmail = async (req, res, next) => {
  try {
    const { email_id } = req.params;
    const { body, priority } = req.body;

    if (!body) {
      return res.status(400).json({
        success: false,
        message: 'Reply body is required'
      });
    }

    // Get original email
    const originalEmail = await executeQuerySingle(
      'SELECT sender, subject FROM emails WHERE email_id = ? AND user_id = ?',
      [email_id, req.user.user_id]
    );

    if (!originalEmail) {
      return res.status(404).json({
        success: false,
        message: 'Original email not found'
      });
    }

    // Send reply
    try {
      await sendEmail({
        to: originalEmail.sender,
        subject: `Re: ${originalEmail.subject}`,
        html: body
      });
    } catch (error) {
      logger.error('SMTP error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to send reply'
      });
    }

    // Save reply record
    const result = await executeQuery(
      `INSERT INTO emails (user_id, sender, recipient, subject, body, email_type, reply_to_email_id, sent_at, priority)
       VALUES (?, ?, ?, ?, ?, 'sent', ?, NOW(), ?)`,
      [req.user.user_id, req.user.email, originalEmail.sender, `Re: ${originalEmail.subject}`, body, email_id, priority || 'normal']
    );

    res.status(200).json({
      success: true,
      message: 'Reply sent successfully',
      data: {
        email_id: result.insertId,
        reply_to_email_id: email_id
      }
    });
  } catch (error) {
    logger.error('Reply email error:', error.message);
    next(error);
  }
};

/**
 * Forward email
 */
exports.forwardEmail = async (req, res, next) => {
  try {
    const { email_id } = req.params;
    const { recipient, add_message } = req.body;

    if (!recipient) {
      return res.status(400).json({
        success: false,
        message: 'Recipient is required'
      });
    }

    // Get original email
    const originalEmail = await executeQuerySingle(
      'SELECT subject, body FROM emails WHERE email_id = ? AND user_id = ?',
      [email_id, req.user.user_id]
    );

    if (!originalEmail) {
      return res.status(404).json({
        success: false,
        message: 'Original email not found'
      });
    }

    const forwardBody = `${add_message || ''}\n\n---\nForwarded message:\n\n${originalEmail.body}`;

    // Send forwarded email
    try {
      await sendEmail({
        to: recipient,
        subject: `Fwd: ${originalEmail.subject}`,
        html: forwardBody
      });
    } catch (error) {
      logger.error('SMTP error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to forward email'
      });
    }

    // Save forwarded email record
    const result = await executeQuery(
      `INSERT INTO emails (user_id, sender, recipient, subject, body, email_type, forwarded_from_email_id, sent_at)
       VALUES (?, ?, ?, ?, ?, 'sent', ?, NOW())`,
      [req.user.user_id, req.user.email, recipient, `Fwd: ${originalEmail.subject}`, forwardBody, email_id]
    );

    res.status(200).json({
      success: true,
      message: 'Email forwarded successfully',
      data: {
        email_id: result.insertId,
        forwarded_from_email_id: email_id
      }
    });
  } catch (error) {
    logger.error('Forward email error:', error.message);
    next(error);
  }
};

/**
 * Delete email
 */
exports.deleteEmail = async (req, res, next) => {
  try {
    const { email_id } = req.params;

    await executeQuery(
      'DELETE FROM emails WHERE email_id = ? AND user_id = ?',
      [email_id, req.user.user_id]
    );

    res.status(200).json({
      success: true,
      message: 'Email deleted successfully'
    });
  } catch (error) {
    logger.error('Delete email error:', error.message);
    next(error);
  }
};

/**
 * Mark email as read
 */
exports.markAsRead = async (req, res, next) => {
  try {
    const { email_id } = req.params;
    const { is_read } = req.body;

    await executeQuery(
      'UPDATE emails SET is_read = ?, read_at = NOW() WHERE email_id = ? AND user_id = ?',
      [is_read ? 1 : 0, email_id, req.user.user_id]
    );

    res.status(200).json({
      success: true,
      message: 'Email status updated',
      data: {
        email_id,
        is_read,
        read_at: is_read ? new Date().toISOString() : null
      }
    });
  } catch (error) {
    logger.error('Mark as read error:', error.message);
    next(error);
  }
};

/**
 * Star email
 */
exports.starEmail = async (req, res, next) => {
  try {
    const { email_id } = req.params;
    const { is_starred } = req.body;

    await executeQuery(
      'UPDATE emails SET is_starred = ? WHERE email_id = ? AND user_id = ?',
      [is_starred ? 1 : 0, email_id, req.user.user_id]
    );

    res.status(200).json({
      success: true,
      message: 'Email starred',
      data: {
        email_id,
        is_starred
      }
    });
  } catch (error) {
    logger.error('Star email error:', error.message);
    next(error);
  }
};

/**
 * Search emails
 */
exports.searchEmails = async (req, res, next) => {
  try {
    const { query } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = parseInt(req.query.offset) || 0;

    const results = await executeQuery(
      `SELECT email_id, sender, recipient, subject, body, received_at
       FROM emails
       WHERE user_id = ? AND (subject LIKE ? OR body LIKE ?)
       ORDER BY received_at DESC
       LIMIT ? OFFSET ?`,
      [req.user.user_id, `%${query}%`, `%${query}%`, limit, offset]
    );

    const countResult = await executeQuerySingle(
      'SELECT COUNT(*) as total FROM emails WHERE user_id = ? AND (subject LIKE ? OR body LIKE ?)',
      [req.user.user_id, `%${query}%`, `%${query}%`]
    );

    res.status(200).json({
      success: true,
      data: {
        results,
        pagination: {
          total: countResult.total,
          limit,
          offset
        }
      }
    });
  } catch (error) {
    logger.error('Search emails error:', error.message);
    next(error);
  }
};

module.exports = exports;
