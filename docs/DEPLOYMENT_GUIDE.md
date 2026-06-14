# DEPLOYMENT GUIDE
# VoiceMail Assist - Production Deployment

## Pre-Deployment Checklist

- [ ] All environment variables configured
- [ ] Database backups verified
- [ ] SSL/TLS certificates obtained
- [ ] Security audit completed
- [ ] Performance testing passed
- [ ] Load testing successful
- [ ] Documentation updated
- [ ] User training completed

---

## 1. LINUX SERVER SETUP

### 1.1 Install Node.js and npm

```bash
# Update system
sudo apt-get update && sudo apt-get upgrade -y

# Install Node.js LTS
curl -sL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

### 1.2 Install MySQL

```bash
# Install MySQL Server
sudo apt-get install -y mysql-server

# Secure installation
sudo mysql_secure_installation

# Start MySQL service
sudo systemctl start mysql
sudo systemctl enable mysql
```

### 1.3 Install Nginx (Reverse Proxy)

```bash
# Install Nginx
sudo apt-get install -y nginx

# Start Nginx
sudo systemctl start nginx
sudo systemctl enable nginx

# Enable firewall
sudo ufw enable
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
```

---

## 2. SSL/TLS SETUP

### 2.1 Using Let's Encrypt with Certbot

```bash
# Install Certbot
sudo apt-get install -y certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot certonly --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

---

## 3. BACKEND DEPLOYMENT

### 3.1 Setup Backend Directory

```bash
# Create app directory
sudo mkdir -p /var/www/voicemail-assist-api
sudo chown $USER:$USER /var/www/voicemail-assist-api

# Clone repository or upload files
cd /var/www/voicemail-assist-api
git clone [repository] . # or upload backend files
```

### 3.2 Install Dependencies

```bash
cd /var/www/voicemail-assist-api
npm install --production

# Install PM2 globally
npm install -g pm2
```

### 3.3 Configure Environment

```bash
# Create .env file
cp .env.example .env
nano .env

# Edit with production values:
# - NODE_ENV=production
# - DB_HOST=localhost (or RDS endpoint)
# - JWT_SECRET=[secure random string]
# - GMAIL credentials
# - FRONTEND_URL=https://yourdomain.com
```

### 3.4 Database Migration

```bash
# Import schema to MySQL
mysql -u root -p voicemail_assist < database/voicemail_assist.sql

# Verify database
mysql -u root -p -e "USE voicemail_assist; SHOW TABLES;"
```

### 3.5 Start Backend with PM2

```bash
# Start application
pm2 start src/server.js --name "voicemail-api"

# Configure auto-startup
pm2 startup
pm2 save

# Monitor
pm2 monit
```

### 3.6 Configure Nginx Reverse Proxy

```bash
# Create Nginx config
sudo nano /etc/nginx/sites-available/voicemail-api

# Add configuration:
```

```nginx
server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}

server {
    listen 80;
    server_name api.yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/voicemail-api /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

---

## 4. FRONTEND DEPLOYMENT

### 4.1 Build Frontend

```bash
cd frontend
npm install
npm run build

# Build output in 'build' directory
```

### 4.2 Option A: Deploy on Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod

# Follow prompts and deploy
```

### 4.2 Option B: Deploy on Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod --dir=build
```

### 4.3 Option C: Deploy on VPS with Nginx

```bash
# Create frontend directory
sudo mkdir -p /var/www/voicemail-assist-web
sudo chown $USER:$USER /var/www/voicemail-assist-web

# Copy build files
cp -r build/* /var/www/voicemail-assist-web/

# Configure Nginx
sudo nano /etc/nginx/sites-available/voicemail-web
```

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    root /var/www/voicemail-assist-web;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/voicemail-web /etc/nginx/sites-enabled/

# Restart Nginx
sudo systemctl restart nginx
```

---

## 5. DATABASE OPTIMIZATION

### 5.1 Create Indexes

```sql
-- Already included in schema, but verify:
SHOW INDEXES FROM emails;
SHOW INDEXES FROM users;
```

### 5.2 Configure MySQL for Production

```bash
# Edit MySQL configuration
sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf

# Add optimizations:
```

```ini
[mysqld]
max_connections = 1000
max_allowed_packet = 256M
innodb_buffer_pool_size = 4G
innodb_log_file_size = 512M
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow-query.log
long_query_time = 2
```

```bash
# Restart MySQL
sudo systemctl restart mysql
```

---

## 6. MONITORING & LOGGING

### 6.1 Application Monitoring with PM2+

```bash
# Install PM2+ monitoring
pm2 plus

# Deploy agents
pm2 web

# Access monitoring dashboard
# http://localhost:9615
```

### 6.2 Log Aggregation

```bash
# Configure centralized logging (optional)
# Using ELK Stack or similar

# View application logs
pm2 logs voicemail-api
pm2 logs voicemail-api --lines 100
pm2 logs voicemail-api --err
```

### 6.3 Database Monitoring

```bash
# Monitor slow queries
tail -f /var/log/mysql/slow-query.log

# Check database size
mysql -u root -p -e "SELECT table_schema, ROUND(SUM(data_length+index_length)/1024/1024,2) FROM information_schema.tables GROUP BY table_schema;"
```

---

## 7. BACKUP & RECOVERY

### 7.1 Automated Database Backups

```bash
# Create backup script
sudo nano /usr/local/bin/backup-db.sh

# Add:
```

```bash
#!/bin/bash
BACKUP_DIR="/backups/mysql"
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u root -p"$MYSQL_PASSWORD" voicemail_assist > "$BACKUP_DIR/backup_$DATE.sql"
gzip "$BACKUP_DIR/backup_$DATE.sql"
find "$BACKUP_DIR" -name "backup_*.sql.gz" -mtime +30 -delete
```

```bash
# Make executable
sudo chmod +x /usr/local/bin/backup-db.sh

# Add to crontab (daily at 2 AM)
sudo crontab -e
# Add: 0 2 * * * /usr/local/bin/backup-db.sh
```

### 7.2 Restore from Backup

```bash
# Restore database
gunzip < /backups/mysql/backup_20240101_020000.sql.gz | mysql -u root -p voicemail_assist

# Verify
mysql -u root -p -e "SELECT COUNT(*) FROM voicemail_assist.users;"
```

---

## 8. SECURITY HARDENING

### 8.1 Firewall Rules

```bash
# Configure UFW
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp     # SSH
sudo ufw allow 80/tcp     # HTTP
sudo ufw allow 443/tcp    # HTTPS
sudo ufw allow 3306/tcp   # MySQL (if remote access needed)
```

### 8.2 Fail2Ban Setup

```bash
# Install Fail2Ban
sudo apt-get install -y fail2ban

# Configure
sudo nano /etc/fail2ban/jail.local

# Add:
```

```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5

[sshd]
enabled = true

[nginx-http-auth]
enabled = true

[nginx-limit-req]
enabled = true
```

```bash
# Restart
sudo systemctl restart fail2ban
```

### 8.3 Regular Security Updates

```bash
# Enable automatic security updates
sudo apt-get install -y unattended-upgrades

# Configure
sudo dpkg-reconfigure unattended-upgrades
```

---

## 9. PERFORMANCE TUNING

### 9.1 Enable Gzip Compression

```bash
# Edit Nginx config
sudo nano /etc/nginx/nginx.conf

# Add in http block:
gzip on;
gzip_types text/plain text/css text/javascript application/json application/javascript;
gzip_min_length 1000;
```

### 9.2 Enable Browser Caching

```bash
# Already configured in Nginx config above
# Static assets cached for 1 year
```

### 9.3 CDN Integration (Optional)

```bash
# Use Cloudflare or similar CDN
# Configuration:
# 1. Add DNS records to CDN provider
# 2. Configure caching rules
# 3. Enable DDoS protection
```

---

## 10. MONITORING CHECKLIST

Monitor these metrics regularly:

- [ ] API response time (target: <2s)
- [ ] Database query time (target: <1s)
- [ ] CPU usage (target: <70%)
- [ ] Memory usage (target: <80%)
- [ ] Disk space (target: <85%)
- [ ] Error rate (target: <0.1%)
- [ ] Uptime (target: 99%+)
- [ ] Failed login attempts
- [ ] SSL certificate expiry

---

## 11. TROUBLESHOOTING

### Application Won't Start
```bash
pm2 logs voicemail-api
pm2 delete voicemail-api
pm2 start src/server.js --name "voicemail-api"
```

### Database Connection Failed
```bash
# Check MySQL service
sudo systemctl status mysql

# Check credentials in .env
cat /var/www/voicemail-assist-api/.env

# Test connection
mysql -h localhost -u root -p -e "USE voicemail_assist; SHOW TABLES;"
```

### SSL Certificate Issues
```bash
# Check certificate
sudo certbot certificates

# Renew if needed
sudo certbot renew --force-renewal
```

---

## 12. SUPPORT & DOCUMENTATION

- Application logs: `/var/log/voicemail-assist/`
- Database backups: `/backups/mysql/`
- Nginx logs: `/var/log/nginx/`
- PM2 monitoring: `pm2 web`

---

**Deployment Version**: 1.0
**Last Updated**: May 30, 2026
