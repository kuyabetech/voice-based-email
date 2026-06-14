/**
 * Email Routes
 */

const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const emailController = require('../controllers/emailController');

// Protected routes
router.get('/inbox', authenticate, emailController.getInbox);
router.get('/sent', authenticate, emailController.getSent);
router.get('/drafts', authenticate, emailController.getDrafts);
router.get('/:email_id', authenticate, emailController.getEmail);
router.post('/compose', authenticate, emailController.composeEmail);
router.post('/send', authenticate, emailController.sendEmail);
router.post('/:email_id/reply', authenticate, emailController.replyEmail);
router.post('/:email_id/forward', authenticate, emailController.forwardEmail);
router.delete('/:email_id', authenticate, emailController.deleteEmail);
router.patch('/:email_id/read', authenticate, emailController.markAsRead);
router.patch('/:email_id/star', authenticate, emailController.starEmail);
router.get('/search/:query', authenticate, emailController.searchEmails);

module.exports = router;
