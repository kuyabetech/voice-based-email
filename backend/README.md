# VoiceMail Assist Backend

Node.js + Express.js backend for VoiceMail Assist - Voice-Based Email System for Visually Impaired Users

## Installation

```bash
npm install
```

## Environment Setup

Create a `.env` file in the backend root:

```env
# Server Configuration
PORT=5000
NODE_ENV=development
API_URL=http://localhost:5000

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=voicemail_assist

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRY=24h
JWT_REFRESH_SECRET=your_refresh_secret_key_here
JWT_REFRESH_EXPIRY=7d

# Email Configuration
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=your_app_specific_password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587

# Two-Factor Authentication
TOTP_WINDOW=2

# File Upload
MAX_FILE_SIZE=26214400
UPLOAD_DIR=./uploads

# Logging
LOG_LEVEL=debug

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

## Running the Server

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

## Project Structure

```
backend/
├── src/
│   ├── server.js              # Main server file
│   ├── config/
│   │   ├── database.js        # Database configuration
│   │   ├── email.js           # Email configuration
│   │   └── jwt.js             # JWT configuration
│   ├── routes/
│   │   ├── auth.js            # Authentication routes
│   │   ├── users.js           # User management routes
│   │   ├── emails.js          # Email management routes
│   │   ├── contacts.js        # Contact management routes
│   │   ├── voice.js           # Voice command routes
│   │   └── admin.js           # Admin routes
│   ├── controllers/
│   │   ├── authController.js  # Authentication logic
│   │   ├── userController.js  # User management logic
│   │   ├── emailController.js # Email management logic
│   │   ├── contactController.js # Contact management logic
│   │   ├── voiceController.js # Voice processing logic
│   │   └── adminController.js # Admin operations logic
│   ├── middleware/
│   │   ├── auth.js            # JWT verification
│   │   ├── validation.js      # Input validation
│   │   ├── errorHandler.js    # Error handling
│   │   └── logging.js         # Request logging
│   ├── models/
│   │   ├── User.js            # User model
│   │   ├── Email.js           # Email model
│   │   ├── Contact.js         # Contact model
│   │   └── ActivityLog.js     # Activity log model
│   ├── utils/
│   │   ├── database.js        # Database utilities
│   │   ├── email.js           # Email service
│   │   ├── jwt.js             # JWT utilities
│   │   ├── password.js        # Password utilities
│   │   ├── voice.js           # Voice processing utilities
│   │   └── logger.js          # Logging utility
│   └── database/
│       └── migrate.js         # Database migration script
├── .env                       # Environment variables
├── .gitignore                # Git ignore file
└── package.json              # npm package configuration
```

## API Endpoints

See [../docs/API_SPECIFICATION.md](../docs/API_SPECIFICATION.md) for complete API documentation.

## Database Setup

1. Ensure XAMPP MySQL is running
2. Import the database schema:

```bash
mysql -u root < ../database/voicemail_assist.sql
```

Or via phpMyAdmin:
- Navigate to `http://localhost/phpmyadmin`
- Create new database: `voicemail_assist`
- Import `voicemail_assist.sql` file

## Testing

```bash
npm test
```

## Code Linting

```bash
npm run lint
```

## Security Features

- JWT authentication with refresh tokens
- Bcrypt password hashing
- CORS protection
- Helmet.js security headers
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- Rate limiting
- Two-factor authentication support

## Email Service Integration

The backend integrates with Gmail SMTP for sending emails. Configure your Gmail account:

1. Enable 2-Step Verification on your Google Account
2. Create an App Password: https://myaccount.google.com/apppasswords
3. Add credentials to `.env` file

## Voice Processing

The backend processes voice commands received from the frontend and executes appropriate actions. See `src/utils/voice.js` for implementation details.

## Logging

All requests and errors are logged using Morgan and custom logger. Logs are stored in `logs/` directory.

## Deployment

For production deployment:

1. Set `NODE_ENV=production`
2. Use environment-specific `.env` file
3. Set up database backups
4. Configure SSL/TLS certificates
5. Use PM2 or similar for process management

```bash
npm install -g pm2
pm2 start src/server.js --name "voicemail-backend"
```

## Troubleshooting

### Database Connection Error
- Ensure MySQL is running
- Check database credentials in `.env`
- Verify database `voicemail_assist` exists

### Email Not Sending
- Verify Gmail credentials
- Check if App Password is correctly generated
- Ensure less secure app access is enabled

### JWT Token Issues
- Verify `JWT_SECRET` is set
- Check token expiration time
- Ensure refresh token is valid

## Support

For issues or questions, contact: support@voicemailassist.com

## License

MIT License - See LICENSE file for details
