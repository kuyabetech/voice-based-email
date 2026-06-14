# VoiceMail Assist - Complete Project Setup Guide

## Project Overview

VoiceMail Assist is a comprehensive, production-ready voice-based email system designed specifically for visually impaired users. It combines React.js, Node.js/Express, MySQL, and Web Speech APIs to create a fully accessible email platform.

## Quick Start Guide

### Prerequisites

- Node.js (v16+)
- npm (v8+)
- MySQL (via XAMPP or standalone)
- Web browser with Web Speech API support (Chrome, Edge, Safari)

### 1. Database Setup

```bash
# Start MySQL (if using XAMPP)
# Windows: Start XAMPP Control Panel and click MySQL "Start"
# Mac/Linux: mysql.server start

# Navigate to database folder
cd database

# Create database using MySQL CLI
mysql -u root < voicemail_assist.sql

# Or import via phpMyAdmin
# 1. Open http://localhost/phpmyadmin
# 2. Create new database "voicemail_assist"
# 3. Import voicemail_assist.sql file
```

### 2. Backend Setup

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Edit .env with your configuration
# - Set DB credentials
# - Set JWT secret
# - Configure Gmail SMTP credentials
# - Set frontend URL

# Start development server
npm run dev

# Server will run on http://localhost:5000
```

### 3. Frontend Setup

```bash
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Create .env file from example
cp .env.example .env

# Start development server
npm start

# App will open on http://localhost:3000
```

## Project Structure

```
voice-based-email-system/
├── docs/                          # Documentation
│   ├── PROJECT_OVERVIEW.md        # Project description
│   ├── SYSTEM_ARCHITECTURE.md     # System design & diagrams
│   ├── API_SPECIFICATION.md       # REST API documentation
│   └── README.md                  # This file
├── database/
│   └── voicemail_assist.sql       # MySQL schema & initialization
├── backend/
│   ├── src/
│   │   ├── server.js              # Main Express app
│   │   ├── config/                # Configuration files
│   │   ├── routes/                # API routes
│   │   ├── controllers/           # Business logic
│   │   ├── middleware/            # Custom middleware
│   │   ├── models/                # Data models (placeholder)
│   │   └── utils/                 # Utility functions
│   ├── package.json               # Node dependencies
│   ├── .env.example               # Environment template
│   └── README.md                  # Backend documentation
├── frontend/
│   ├── src/
│   │   ├── components/            # React components
│   │   ├── pages/                 # Page components
│   │   ├── context/               # React context
│   │   ├── hooks/                 # Custom React hooks
│   │   ├── utils/                 # Utility functions
│   │   ├── styles/                # CSS & Tailwind
│   │   ├── App.jsx                # Main app component
│   │   └── index.js               # Entry point
│   ├── public/                    # Static files
│   ├── package.json               # React dependencies
│   ├── .env.example               # Environment template
│   └── README.md                  # Frontend documentation
└── README.md                       # This file
```

## Email Configuration (Gmail)

To enable email sending functionality:

1. Go to https://myaccount.google.com/apppasswords
2. Select "Mail" and "Windows Computer" (or your device)
3. Google will generate an app-specific password
4. Copy this password to `GMAIL_APP_PASSWORD` in backend `.env`
5. Also add your Gmail address to `GMAIL_USER`

## Default Admin Credentials

- **Email**: admin@voicemailassist.com
- **Password**: Admin@123 (Bcrypt hashed in database)

Use these credentials to access admin panel at `/admin`

## API Documentation

Full API documentation is available in [docs/API_SPECIFICATION.md](docs/API_SPECIFICATION.md)

Key API endpoints:
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `GET /api/v1/emails/inbox` - Get inbox emails
- `POST /api/v1/emails/send` - Send email
- `POST /api/v1/voice/command` - Process voice command
- `GET /api/v1/admin/stats` - System statistics (admin only)

## Voice Commands

Supported voice commands:
- "Open inbox" - Display inbox
- "Compose email" - Start new email
- "Send email" - Send email
- "Read latest" - Read newest email
- "Delete email" - Delete current email
- "Open contacts" - Show contacts
- "Add contact" - Add new contact
- "Search emails" - Search
- "Help" - Show help
- "Logout" - Exit app

## Accessibility Features

### Keyboard Navigation
- Tab through all interactive elements
- Enter to activate buttons
- Arrow keys for lists
- Escape to close dialogs

### Screen Reader Support
- ARIA labels on all components
- Semantic HTML structure
- Skip navigation links
- Form labels properly associated

### Voice Control
- Speech-to-text for composition
- Text-to-speech for email reading
- Voice command recognition
- Customizable speech rate/pitch

### Visual Features
- High contrast mode support
- Dark/light mode toggle
- Adjustable text size
- Large, clear buttons
- Proper color contrast

## Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## Production Deployment

### Backend Deployment

```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start src/server.js --name "voicemail-api"

# Monitor
pm2 monit
```

### Frontend Deployment

```bash
# Build production bundle
npm run build

# Deploy 'build' folder to hosting service
# Examples: Vercel, Netlify, AWS S3, etc.
```

## Database Backup

```bash
# Backup database
mysqldump -u root voicemail_assist > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore database
mysql -u root voicemail_assist < backup_20240101_120000.sql
```

## Troubleshooting

### Database Connection Error
- Ensure MySQL is running
- Check credentials in `.env`
- Verify database name is correct

### Email Not Sending
- Verify Gmail credentials
- Check "Less secure app access" is enabled
- Use app-specific password (not regular Gmail password)

### Voice Recognition Not Working
- Use Chrome or Edge browser
- Check microphone permissions
- Ensure HTTPS in production

### CORS Errors
- Verify `FRONTEND_URL` in backend `.env`
- Check `REACT_APP_API_URL` in frontend `.env`
- Clear browser cache

## Security Best Practices

✓ JWT authentication with refresh tokens
✓ Bcrypt password hashing (12 rounds)
✓ SQL injection prevention (parameterized queries)
✓ XSS protection (output encoding)
✓ CORS enabled only for frontend URL
✓ HTTPS enforcement in production
✓ Rate limiting on API endpoints
✓ Comprehensive activity logging
✓ Two-factor authentication support
✓ Role-based access control

## Support & Contact

For issues, questions, or contributions:
- Email: support@voicemailassist.com
- GitHub: [Repository URL]
- Documentation: See `/docs` folder

## Future Enhancements

- AI-powered email summarization
- Advanced spam detection
- Email scheduling
- Offline synchronization
- Mobile app (iOS/Android)
- Video calling integration
- Team collaboration features
- Enterprise deployment options

## License

MIT License - See LICENSE file

## Credits

Built as a Final Year Computer Science Project (B.Sc.)
- **Technology Stack**: React, Node.js, Express, MySQL
- **Accessibility Focus**: WCAG 2.1 AA Compliant
- **Voice Technology**: Web Speech API

---

**Last Updated**: May 30, 2026
**Version**: 1.0.0
