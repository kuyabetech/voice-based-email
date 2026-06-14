/**
 * Admin Routes
 */

const express = require('express');
const router = express.Router();
const { authenticate, authorizeRole } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

// Protected admin routes
router.get('/users', authenticate, authorizeRole('admin'), adminController.getAllUsers);
router.patch('/users/:user_id/suspend', authenticate, authorizeRole('admin'), adminController.suspendUser);
router.post('/users/:user_id/reset-password', authenticate, authorizeRole('admin'), adminController.resetUserPassword);
router.get('/stats', authenticate, authorizeRole('admin'), adminController.getSystemStats);
router.get('/audit-logs', authenticate, authorizeRole('admin'), adminController.getAuditLogs);
router.get('/activity-logs', authenticate, authorizeRole('admin'), adminController.getActivityLogs);

module.exports = router;
