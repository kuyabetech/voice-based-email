/**
 * User Routes
 */

const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const userController = require('../controllers/userController');

// Protected routes
router.get('/me', authenticate, userController.getCurrentUser);
router.put('/me', authenticate, userController.updateProfile);
router.post('/me/change-password', authenticate, userController.changePassword);
router.post('/me/2fa/enable', authenticate, userController.enable2FA);
router.post('/me/2fa/verify', authenticate, userController.verify2FA);
router.get('/me/activity', authenticate, userController.getActivityHistory);

module.exports = router;
