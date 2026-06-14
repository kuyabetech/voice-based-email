/**
 * VoiceMail Assist - Main Server File
 * Initializes Express server with all middleware and routes
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
require('dotenv').config();

const { logger, requestLogger } = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');
const dbConnection = require('./utils/database');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const emailRoutes = require('./routes/emails');
const contactRoutes = require('./routes/contacts');
const voiceRoutes = require('./routes/voice');
const adminRoutes = require('./routes/admin');

// Initialize Express app
const app = express();

// =============================================================================
// MIDDLEWARE SETUP
// =============================================================================

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Compression middleware
app.use(compression());

// Request logging
app.use(morgan('combined', { stream: { write: (message) => logger.info(message) } }));
app.use(requestLogger);

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// =============================================================================
// HEALTH CHECK ENDPOINT
// =============================================================================

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// =============================================================================
// API ROUTES
// =============================================================================

const apiV1 = '/api/v1';

app.use(`${apiV1}/auth`, authRoutes);
app.use(`${apiV1}/users`, userRoutes);
app.use(`${apiV1}/emails`, emailRoutes);
app.use(`${apiV1}/contacts`, contactRoutes);
app.use(`${apiV1}/voice`, voiceRoutes);
app.use(`${apiV1}/admin`, adminRoutes);

// =============================================================================
// 404 HANDLER
// =============================================================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
    method: req.method
  });
});

// =============================================================================
// ERROR HANDLING MIDDLEWARE
// =============================================================================

app.use(errorHandler);

// =============================================================================
// SERVER STARTUP
// =============================================================================

const PORT = process.env.PORT || 5000;

// Test database connection
dbConnection.getConnection()
  .then((connection) => {
    connection.release();
    logger.info('✓ Database connection successful');
  })
  .catch((error) => {
    logger.error('✗ Database connection failed:', error.message);
    process.exit(1);
  });

// Start server
const server = app.listen(PORT, () => {
  logger.info(`
╔════════════════════════════════════════════════════════════════╗
║                   VOICEMAIL ASSIST API SERVER                 ║
║                    v1.0.0                                      ║
╠════════════════════════════════════════════════════════════════╣
║ Server Status:    ✓ Running                                   ║
║ Port:             ${PORT}                                          ║
║ Environment:      ${process.env.NODE_ENV || 'development'}                         ║
║ API Base URL:     http://localhost:${PORT}/api/v1              ║
║ Database:         ${process.env.DB_NAME}                                ║
║ Frontend URL:     ${process.env.FRONTEND_URL || 'http://localhost:3000'} ║
╚════════════════════════════════════════════════════════════════╝
  `);
});

// =============================================================================
// GRACEFUL SHUTDOWN
// =============================================================================

process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received. Shutting down gracefully...');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

module.exports = app;
