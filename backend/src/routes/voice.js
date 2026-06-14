/**
 * Voice Command Routes
 */

const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const voiceController = require('../controllers/voiceController');

// Protected routes
router.post('/command', authenticate, voiceController.processCommand);
router.get('/history', authenticate, voiceController.getCommandHistory);
router.get('/commands', authenticate, voiceController.getAvailableCommands);
router.post('/shortcuts', authenticate, voiceController.createShortcut);
router.get('/shortcuts', authenticate, voiceController.getUserShortcuts);

module.exports = router;
