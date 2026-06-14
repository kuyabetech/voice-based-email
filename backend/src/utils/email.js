/**
 * Email Service Configuration
 */

const nodemailer = require('nodemailer');
const { logger } = require('./logger');

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD
  }
});

/**
 * Send email
 * @param {object} options - Email options
 * @returns {Promise}
 */
async function sendEmail(options) {
  try {
    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: options.to,
      subject: options.subject,
      html: options.html || options.text,
      cc: options.cc,
      bcc: options.bcc,
      attachments: options.attachments || []
    };

    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email sent successfully to ${options.to}`, {
      messageId: info.messageId
    });
    return info;
  } catch (error) {
    logger.error('Error sending email:', {
      to: options.to,
      error: error.message
    });
    throw error;
  }
}

/**
 * Send verification email
 * @param {string} to - Recipient email
 * @param {string} verificationLink - Verification link
 * @returns {Promise}
 */
async function sendVerificationEmail(to, verificationLink) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px;">
      <h2>Verify Your Email Address</h2>
      <p>Thank you for registering with VoiceMail Assist!</p>
      <p>Please verify your email address by clicking the link below:</p>
      <p><a href="${verificationLink}" style="padding: 10px 20px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px;">Verify Email</a></p>
      <p>Or copy this link: ${verificationLink}</p>
      <p>This link will expire in 24 hours.</p>
      <hr>
      <p><small>If you didn't create this account, please ignore this email.</small></p>
    </div>
  `;

  return sendEmail({
    to,
    subject: 'Verify Your VoiceMail Assist Account',
    html
  });
}

/**
 * Send password reset email
 * @param {string} to - Recipient email
 * @param {string} resetLink - Password reset link
 * @returns {Promise}
 */
async function sendPasswordResetEmail(to, resetLink) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px;">
      <h2>Password Reset Request</h2>
      <p>We received a request to reset your VoiceMail Assist password.</p>
      <p>Click the link below to reset your password:</p>
      <p><a href="${resetLink}" style="padding: 10px 20px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
      <p>Or copy this link: ${resetLink}</p>
      <p>This link will expire in 1 hour.</p>
      <hr>
      <p><small>If you didn't request this, please ignore this email or contact support.</small></p>
    </div>
  `;

  return sendEmail({
    to,
    subject: 'VoiceMail Assist - Password Reset',
    html
  });
}

/**
 * Send welcome email
 * @param {string} to - Recipient email
 * @param {string} firstName - User's first name
 * @returns {Promise}
 */
async function sendWelcomeEmail(to, firstName) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px;">
      <h2>Welcome to VoiceMail Assist, ${firstName}!</h2>
      <p>We're excited to have you on board.</p>
      <p>VoiceMail Assist is a voice-based email system designed for accessibility. You can now:</p>
      <ul>
        <li>Compose emails using voice commands</li>
        <li>Read emails aloud with text-to-speech</li>
        <li>Manage your inbox hands-free</li>
        <li>Use voice shortcuts for quick actions</li>
      </ul>
      <p>To get started, log in to your account and explore the dashboard.</p>
      <p>If you have any questions, check out our help documentation or contact support.</p>
      <hr>
      <p><strong>VoiceMail Assist Team</strong></p>
    </div>
  `;

  return sendEmail({
    to,
    subject: 'Welcome to VoiceMail Assist',
    html
  });
}

/**
 * Send notification email
 * @param {string} to - Recipient email
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @returns {Promise}
 */
async function sendNotificationEmail(to, title, message) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px;">
      <h2>${title}</h2>
      <p>${message}</p>
      <hr>
      <p><small>This is an automated notification from VoiceMail Assist.</small></p>
    </div>
  `;

  return sendEmail({
    to,
    subject: `VoiceMail Assist - ${title}`,
    html
  });
}

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
  sendNotificationEmail
};
