/**
 * Contact Controller
 * Handles contact management operations
 */

const { executeQuery, executeQuerySingle } = require('../utils/database');
const { logger } = require('../utils/logger');

/**
 * Get all contacts
 */
exports.getContacts = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = parseInt(req.query.offset) || 0;
    const search = req.query.search || '';

    let whereClause = 'user_id = ?';
    const params = [req.user.user_id];

    if (search) {
      whereClause += ' AND (contact_name LIKE ? OR contact_email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const contacts = await executeQuery(
      `SELECT contact_id, contact_name, contact_email, phone, contact_type, favorite, created_at
       FROM contacts
       WHERE ${whereClause}
       ORDER BY contact_name ASC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    const countResult = await executeQuerySingle(
      `SELECT COUNT(*) as total FROM contacts WHERE ${whereClause}`,
      params
    );

    res.status(200).json({
      success: true,
      data: {
        contacts,
        pagination: {
          total: countResult.total,
          limit,
          offset,
          pages: Math.ceil(countResult.total / limit)
        }
      }
    });
  } catch (error) {
    logger.error('Get contacts error:', error.message);
    next(error);
  }
};

/**
 * Add contact
 */
exports.addContact = async (req, res, next) => {
  try {
    const { contact_name, contact_email, phone, address, contact_type, notes } = req.body;

    if (!contact_name || !contact_email) {
      return res.status(400).json({
        success: false,
        message: 'Contact name and email are required'
      });
    }

    // Check for duplicate
    const existingContact = await executeQuerySingle(
      'SELECT contact_id FROM contacts WHERE user_id = ? AND contact_email = ?',
      [req.user.user_id, contact_email]
    );

    if (existingContact) {
      return res.status(400).json({
        success: false,
        message: 'Contact with this email already exists'
      });
    }

    const result = await executeQuery(
      `INSERT INTO contacts (user_id, contact_name, contact_email, phone, address, contact_type, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.user_id, contact_name, contact_email, phone || null, address || null, contact_type || 'personal', notes || null]
    );

    res.status(201).json({
      success: true,
      message: 'Contact added successfully',
      data: {
        contact_id: result.insertId,
        contact_name,
        contact_email,
        phone,
        contact_type,
        created_at: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Add contact error:', error.message);
    next(error);
  }
};

/**
 * Update contact
 */
exports.updateContact = async (req, res, next) => {
  try {
    const { contact_id } = req.params;
    const { contact_name, phone, address, notes, contact_type } = req.body;

    // Verify contact belongs to user
    const contact = await executeQuerySingle(
      'SELECT contact_id FROM contacts WHERE contact_id = ? AND user_id = ?',
      [contact_id, req.user.user_id]
    );

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    const updateFields = [];
    const updateValues = [];

    if (contact_name !== undefined) {
      updateFields.push('contact_name = ?');
      updateValues.push(contact_name);
    }

    if (phone !== undefined) {
      updateFields.push('phone = ?');
      updateValues.push(phone);
    }

    if (address !== undefined) {
      updateFields.push('address = ?');
      updateValues.push(address);
    }

    if (notes !== undefined) {
      updateFields.push('notes = ?');
      updateValues.push(notes);
    }

    if (contact_type !== undefined) {
      updateFields.push('contact_type = ?');
      updateValues.push(contact_type);
    }

    if (updateFields.length > 0) {
      updateValues.push(contact_id);
      await executeQuery(
        `UPDATE contacts SET ${updateFields.join(', ')} WHERE contact_id = ?`,
        updateValues
      );
    }

    res.status(200).json({
      success: true,
      message: 'Contact updated successfully',
      data: {
        contact_id,
        contact_name,
        phone,
        updated_at: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Update contact error:', error.message);
    next(error);
  }
};

/**
 * Delete contact
 */
exports.deleteContact = async (req, res, next) => {
  try {
    const { contact_id } = req.params;

    const result = await executeQuery(
      'DELETE FROM contacts WHERE contact_id = ? AND user_id = ?',
      [contact_id, req.user.user_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Contact deleted successfully'
    });
  } catch (error) {
    logger.error('Delete contact error:', error.message);
    next(error);
  }
};

/**
 * Mark contact as favorite
 */
exports.markFavorite = async (req, res, next) => {
  try {
    const { contact_id } = req.params;
    const { favorite } = req.body;

    const contact = await executeQuerySingle(
      'SELECT contact_id FROM contacts WHERE contact_id = ? AND user_id = ?',
      [contact_id, req.user.user_id]
    );

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }

    await executeQuery(
      'UPDATE contacts SET favorite = ? WHERE contact_id = ?',
      [favorite ? 1 : 0, contact_id]
    );

    res.status(200).json({
      success: true,
      message: 'Contact updated',
      data: {
        contact_id,
        favorite
      }
    });
  } catch (error) {
    logger.error('Mark favorite error:', error.message);
    next(error);
  }
};

module.exports = exports;
