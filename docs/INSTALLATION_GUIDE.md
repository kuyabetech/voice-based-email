# INSTALLATION GUIDE
# VoiceMail Assist - Step-by-Step Setup

## Table of Contents
1. [System Requirements](#system-requirements)
2. [Windows Setup](#windows-setup)
3. [macOS Setup](#macos-setup)
4. [Linux Setup](#linux-setup)
5. [Verification](#verification)
6. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Minimum Requirements
- RAM: 4GB
- Disk Space: 2GB free
- Processor: 2-core CPU
- Internet: Broadband connection
- Microphone: Required for voice features
- Browser: Modern browser with Web Speech API support

### Supported Browsers
- ✓ Google Chrome 90+
- ✓ Microsoft Edge 90+
- ✓ Mozilla Firefox 88+
- ✓ Safari 14+

### Required Software
- Node.js 16+ ([download](https://nodejs.org/))
- npm 8+ (included with Node.js)
- MySQL 8.0+ ([download](https://www.mysql.com/))
- Git (optional, for cloning repository)

---

## Windows Setup

### Step 1: Install Node.js and npm

1. Download Node.js LTS from [nodejs.org](https://nodejs.org/)
2. Run installer
3. Follow setup wizard
4. **Important**: Check "Add to PATH" option
5. Complete installation
6. Verify installation:
   ```cmd
   node --version
   npm --version
   ```

### Step 2: Install MySQL

#### Option A: Using XAMPP (Recommended for beginners)

1. Download XAMPP from [apachefriends.org](https://www.apachefriends.org/)
2. Run installer
3. Select components:
   - ✓ Apache
   - ✓ MySQL
   - ✓ PHP
4. Choose installation directory (default: C:\xampp)
5. Complete installation
6. Start XAMPP Control Panel
7. Click "Start" for MySQL module

#### Option B: Standalone MySQL

1. Download MySQL Community Server from [mysql.com](https://www.mysql.com/downloads/mysql/)
2. Run MSI installer
3. Choose "Server only" installation
4. Configure MySQL Server:
   - Port: 3306
   - Service name: MySQL80
   - Account: root (password: leave blank for development)
5. Complete installation
6. MySQL service will start automatically

### Step 3: Extract Project Files

1. Extract `voice-based-email-system.zip` to location of choice:
   ```
   C:\Users\YourUsername\Documents\voice-based-email-system
   ```

### Step 4: Setup Backend

1. Open Command Prompt
2. Navigate to backend folder:
   ```cmd
   cd C:\Users\YourUsername\Documents\voice-based-email-system\backend
   ```
3. Install dependencies:
   ```cmd
   npm install
   ```
4. Create `.env` file:
   ```cmd
   copy .env.example .env
   ```
5. Edit `.env` file with your settings:
   ```cmd
   notepad .env
   ```
   Configure:
   ```env
   PORT=5000
   NODE_ENV=development
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=voicemail_assist
   JWT_SECRET=your_secret_key_change_me
   GMAIL_USER=your_email@gmail.com
   GMAIL_APP_PASSWORD=your_app_password
   ```

### Step 5: Setup Database

1. Open XAMPP Control Panel
2. Click "Admin" button for MySQL → Opens phpMyAdmin
3. Create database:
   ```sql
   CREATE DATABASE voicemail_assist;
   ```
4. Import schema:
   - Click on `voicemail_assist` database
   - Click "Import" tab
   - Select `database/voicemail_assist.sql`
   - Click "Go"

### Step 6: Start Backend

From backend directory:
```cmd
npm start
```

You should see:
```
Server running on http://localhost:5000
Database connected successfully
```

### Step 7: Setup Frontend

1. Open new Command Prompt
2. Navigate to frontend folder:
   ```cmd
   cd C:\Users\YourUsername\Documents\voice-based-email-system\frontend
   ```
3. Install dependencies:
   ```cmd
   npm install
   ```
4. Create `.env` file:
   ```cmd
   copy .env.example .env
   ```
5. Verify `.env` contains:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api/v1
   REACT_APP_FRONTEND_URL=http://localhost:3000
   ```

### Step 8: Start Frontend

From frontend directory:
```cmd
npm start
```

Browser will automatically open to http://localhost:3000

---

## macOS Setup

### Step 1: Install Homebrew

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

### Step 2: Install Node.js and npm

```bash
brew install node@18
node --version
npm --version
```

### Step 3: Install MySQL

```bash
brew install mysql@8.0
brew services start mysql@8.0

# Set root password (optional for development)
mysql_secure_installation
```

### Step 4: Extract Project Files

```bash
cd ~/Documents
unzip voice-based-email-system.zip
```

### Step 5: Setup Backend

```bash
cd ~/Documents/voice-based-email-system/backend
npm install
cp .env.example .env
nano .env  # Edit configuration
npm start
```

### Step 6: Setup Database

```bash
mysql -u root

# In MySQL CLI:
CREATE DATABASE voicemail_assist;
USE voicemail_assist;
SOURCE ../database/voicemail_assist.sql;
EXIT;
```

### Step 7: Setup Frontend

```bash
cd ~/Documents/voice-based-email-system/frontend
npm install
cp .env.example .env
# .env already contains correct values
npm start
```

---

## Linux Setup (Ubuntu/Debian)

### Step 1: Update System

```bash
sudo apt-get update && sudo apt-get upgrade -y
```

### Step 2: Install Node.js and npm

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
node --version
npm --version
```

### Step 3: Install MySQL

```bash
sudo apt-get install -y mysql-server
sudo mysql_secure_installation
sudo systemctl start mysql
sudo systemctl enable mysql
```

### Step 4: Extract Project Files

```bash
cd ~/Documents
unzip voice-based-email-system.zip
```

### Step 5: Setup Backend

```bash
cd ~/Documents/voice-based-email-system/backend
npm install
cp .env.example .env
nano .env  # Edit configuration
npm start
```

### Step 6: Setup Database

```bash
mysql -u root -p

# In MySQL CLI:
CREATE DATABASE voicemail_assist;
USE voicemail_assist;
SOURCE ../database/voicemail_assist.sql;
EXIT;
```

### Step 7: Setup Frontend

```bash
cd ~/Documents/voice-based-email-system/frontend
npm install
cp .env.example .env
npm start
```

---

## Gmail SMTP Configuration

Required to send emails from application:

### Step 1: Enable 2FA on Gmail

1. Go to [myaccount.google.com](https://myaccount.google.com)
2. Click "Security" in left sidebar
3. Find "2-Step Verification"
4. Click and follow setup process
5. Add phone number
6. Verify

### Step 2: Create App Password

1. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
2. Select "Mail" and your device type
3. Google generates 16-character password
4. Copy this password
5. Add to `.env`:
   ```env
   GMAIL_USER=your_email@gmail.com
   GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
   ```

### Step 3: Test Email Sending

Send test email via API:
```bash
curl -X POST http://localhost:5000/api/v1/auth/send-test-email \
  -H "Content-Type: application/json" \
  -d '{"email": "your_test_email@gmail.com"}'
```

---

## Verification

### Verify Installation

1. **Backend running**:
   - URL: http://localhost:5000
   - Should show: {"status":"ok"}

2. **Database connected**:
   - Check backend console for: "Database connected successfully"

3. **Frontend running**:
   - URL: http://localhost:3000
   - Should show: Login page

4. **Login functionality**:
   - Email: admin@voicemailassist.com
   - Password: Admin@123
   - Should redirect to dashboard

5. **Voice functionality**:
   - Click microphone icon (if visible)
   - Browser should request microphone permission
   - Grant permission
   - Try voice command: "Help"

### Test Checklist

- [ ] Backend server running without errors
- [ ] Database has 15 tables
- [ ] Frontend loads in browser
- [ ] Can login with admin credentials
- [ ] Dashboard shows welcome message
- [ ] Microphone access requested
- [ ] Email sending works (check test email)

---

## Troubleshooting

### Issue: "npm: command not found"

**Solution**: Node.js not installed or not in PATH
```bash
# Reinstall Node.js
# Make sure "Add to PATH" is checked during installation
# Restart terminal/command prompt
```

### Issue: "Cannot connect to MySQL"

**Solution**: MySQL not running
```bash
# Windows: Start XAMPP and click MySQL "Start"
# macOS: brew services start mysql@8.0
# Linux: sudo systemctl start mysql
```

### Issue: "Database voicemail_assist not found"

**Solution**: Database not imported
```bash
# Verify database exists:
mysql -u root -e "SHOW DATABASES;"

# If not exists, import schema:
mysql -u root voicemail_assist < database/voicemail_assist.sql
```

### Issue: "Port 3000 already in use"

**Solution**: Another process using port 3000
```bash
# Windows: 
netstat -ano | findstr :3000
taskkill /PID [PID] /F

# macOS/Linux:
lsof -i :3000
kill -9 [PID]

# Or use different port:
npm start -- --port 3001
```

### Issue: "Port 5000 already in use"

**Solution**: Another process using port 5000
```bash
# Windows:
netstat -ano | findstr :5000
taskkill /PID [PID] /F

# macOS/Linux:
lsof -i :5000
kill -9 [PID]

# Or edit .env:
PORT=5001
```

### Issue: "Microphone not working"

**Solution**: Browser permission issue
1. Check browser address bar - microphone icon
2. Grant microphone permission
3. Refresh page
4. Try again

If still not working:
1. Check browser privacy settings
2. Allow microphone access for localhost
3. Ensure speaker/microphone connected
4. Test in browser console: `navigator.mediaDevices.getUserMedia()`

### Issue: "Emails not sending"

**Solution**: Gmail credentials incorrect
1. Verify `GMAIL_USER` is correct email
2. Re-create app password:
   - [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
   - Copy new 16-character password
   - Update `.env` file
3. Restart backend: `npm start`

### Issue: "Speech recognition not working"

**Solution**: Browser compatibility
1. Use Chrome, Edge, or Safari
2. Ensure HTTPS in production
3. Check browser supports Web Speech API
4. Test in browser console:
   ```javascript
   const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
   console.log(SpeechRecognition ? "Supported" : "Not supported");
   ```

---

## Getting Help

If you encounter issues:

1. **Check logs**:
   - Backend: Check terminal/console output
   - Frontend: Check browser console (F12)
   - Database: Check MySQL error log

2. **Common issues**: See troubleshooting section above

3. **Support resources**:
   - Project Documentation: `/docs` folder
   - API Documentation: `/docs/API_SPECIFICATION.md`
   - System Architecture: `/docs/SYSTEM_ARCHITECTURE.md`

---

**Installation Guide Version**: 1.0
**Last Updated**: May 30, 2026
**Compatibility**: Windows 10+, macOS 11+, Ubuntu 20.04+
