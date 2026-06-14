/**
 * Contact Routes
 */

const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const contactController = require('../controllers/contactController');

// Protected routes
router.get('/', authenticate, contactController.getContacts);
router.post('/', authenticate, contactController.addContact);
router.put('/:contact_id', authenticate, contactController.updateContact);
router.delete('/:contact_id', authenticate, contactController.deleteContact);
router.patch('/:contact_id/favorite', authenticate, contactController.markFavorite);

module.exports = router;
