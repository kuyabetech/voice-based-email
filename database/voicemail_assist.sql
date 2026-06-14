-- =============================================================================
-- VOICEMAIL ASSIST - DATABASE SCHEMA
-- Voice-Based Email System for Visually Impaired Users
-- =============================================================================

-- Drop existing database if exists (for fresh installation)
DROP DATABASE IF EXISTS voicemail_assist;
CREATE DATABASE voicemail_assist CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE voicemail_assist;

-- =============================================================================
-- 1. USERS TABLE
-- =============================================================================
CREATE TABLE users (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  profile_picture LONGBLOB,
  bio TEXT,
  language ENUM('English', 'Hausa') DEFAULT 'English',
  status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
  role ENUM('user', 'admin', 'support') DEFAULT 'user',
  two_factor_enabled BOOLEAN DEFAULT FALSE,
  two_factor_secret VARCHAR(255),
  voice_speed FLOAT DEFAULT 1.0 COMMENT 'Speech synthesis speed (0.5 to 2.0)',
  voice_pitch FLOAT DEFAULT 1.0 COMMENT 'Speech synthesis pitch (0.5 to 2.0)',
  email_notifications BOOLEAN DEFAULT TRUE,
  voice_feedback_enabled BOOLEAN DEFAULT TRUE,
  high_contrast_mode BOOLEAN DEFAULT FALSE,
  offline_mode_enabled BOOLEAN DEFAULT FALSE,
  last_login DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at DATETIME NULL COMMENT 'Soft delete timestamp',
  
  INDEX idx_username (username),
  INDEX idx_email (email),
  INDEX idx_status (status),
  INDEX idx_role (role),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 2. CONTACTS TABLE
-- =============================================================================
CREATE TABLE contacts (
  contact_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  contact_email VARCHAR(100) NOT NULL,
  contact_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  address TEXT,
  notes TEXT,
  contact_type ENUM('personal', 'work', 'other') DEFAULT 'personal',
  favorite BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_contact_email (contact_email),
  INDEX idx_favorite (favorite),
  UNIQUE KEY unique_user_contact (user_id, contact_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 3. EMAILS TABLE
-- =============================================================================
CREATE TABLE emails (
  email_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  sender VARCHAR(100) NOT NULL,
  recipient VARCHAR(100) NOT NULL,
  subject VARCHAR(255),
  body LONGTEXT NOT NULL,
  email_type ENUM('inbox', 'sent', 'draft', 'archive', 'spam') DEFAULT 'inbox',
  is_read BOOLEAN DEFAULT FALSE,
  is_starred BOOLEAN DEFAULT FALSE,
  has_attachment BOOLEAN DEFAULT FALSE,
  attachment_count INT DEFAULT 0,
  attachment_paths JSON COMMENT 'Array of attachment file paths',
  gmail_message_id VARCHAR(255) UNIQUE,
  reply_to_email_id INT NULL COMMENT 'Reference to original email if this is a reply',
  forwarded_from_email_id INT NULL COMMENT 'Reference to original email if this is a forward',
  read_at DATETIME,
  sent_at DATETIME,
  received_at DATETIME,
  priority ENUM('low', 'normal', 'high') DEFAULT 'normal',
  spam_score FLOAT DEFAULT 0 COMMENT 'AI-based spam detection score (0-100)',
  is_spam BOOLEAN DEFAULT FALSE,
  summary TEXT COMMENT 'AI-generated email summary',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (reply_to_email_id) REFERENCES emails(email_id) ON DELETE SET NULL,
  FOREIGN KEY (forwarded_from_email_id) REFERENCES emails(email_id) ON DELETE SET NULL,
  
  INDEX idx_user_id (user_id),
  INDEX idx_email_type (email_type),
  INDEX idx_is_read (is_read),
  INDEX idx_is_spam (is_spam),
  INDEX idx_received_at (received_at),
  INDEX idx_sender (sender),
  INDEX idx_recipient (recipient),
  FULLTEXT INDEX ft_subject_body (subject, body)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 4. ACTIVITY_LOGS TABLE
-- =============================================================================
CREATE TABLE activity_logs (
  log_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  action VARCHAR(100) NOT NULL COMMENT 'Action performed: login, compose, send, read, etc.',
  action_type ENUM('login', 'logout', 'compose', 'send', 'read', 'delete', 'search', 'admin', 'voice_command') DEFAULT 'login',
  description TEXT,
  resource_type VARCHAR(50) COMMENT 'Type of resource affected: email, contact, user, etc.',
  resource_id INT,
  status ENUM('success', 'failed', 'warning') DEFAULT 'success',
  ip_address VARCHAR(45),
  user_agent TEXT,
  device_type VARCHAR(50) COMMENT 'mobile, tablet, desktop, etc.',
  browser VARCHAR(100),
  operating_system VARCHAR(100),
  voice_command TEXT COMMENT 'If action is voice_command, store the command',
  command_confidence FLOAT COMMENT 'Speech recognition confidence score',
  duration_ms INT COMMENT 'Duration of action in milliseconds',
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
  
  INDEX idx_user_id (user_id),
  INDEX idx_action_type (action_type),
  INDEX idx_created_at (created_at),
  INDEX idx_status (status),
  INDEX idx_resource (resource_type, resource_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 5. VOICE_COMMANDS TABLE
-- =============================================================================
CREATE TABLE voice_commands (
  command_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  command_name VARCHAR(100) NOT NULL COMMENT 'Standard command name: open_inbox, compose_email, etc.',
  command_text VARCHAR(255) NOT NULL COMMENT 'The spoken command text',
  confidence FLOAT NOT NULL COMMENT 'Speech recognition confidence (0-100)',
  action_executed VARCHAR(255) COMMENT 'The action that was executed',
  execution_status ENUM('success', 'failed', 'partial') DEFAULT 'success',
  execution_time_ms INT,
  language VARCHAR(20) DEFAULT 'en-US',
  device_type VARCHAR(50),
  browser VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  
  INDEX idx_user_id (user_id),
  INDEX idx_command_name (command_name),
  INDEX idx_created_at (created_at),
  FULLTEXT INDEX ft_command_text (command_text)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 6. PASSWORD_RESETS TABLE
-- =============================================================================
CREATE TABLE password_resets (
  reset_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  token VARCHAR(255) UNIQUE NOT NULL,
  token_hash VARCHAR(255) UNIQUE NOT NULL COMMENT 'Hashed token for security',
  email VARCHAR(100) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME,
  ip_address VARCHAR(45),
  user_agent TEXT,
  status ENUM('pending', 'used', 'expired', 'revoked') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  
  INDEX idx_user_id (user_id),
  INDEX idx_token (token),
  INDEX idx_expires_at (expires_at),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 7. LOGIN_ATTEMPTS TABLE
-- =============================================================================
CREATE TABLE login_attempts (
  attempt_id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(100) NOT NULL,
  status ENUM('success', 'failed') NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  device_type VARCHAR(50),
  browser VARCHAR(100),
  operating_system VARCHAR(100),
  failure_reason VARCHAR(255) COMMENT 'Reason for failed login',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  INDEX idx_email (email),
  INDEX idx_created_at (created_at),
  INDEX idx_status (status),
  INDEX idx_ip_address (ip_address)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 8. EMAIL_LABELS TABLE (For custom categorization)
-- =============================================================================
CREATE TABLE email_labels (
  label_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  label_name VARCHAR(100) NOT NULL,
  label_color VARCHAR(7) DEFAULT '#2563eb' COMMENT 'Hex color code',
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  
  INDEX idx_user_id (user_id),
  UNIQUE KEY unique_user_label (user_id, label_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 9. EMAIL_LABEL_ASSIGNMENTS TABLE
-- =============================================================================
CREATE TABLE email_label_assignments (
  assignment_id INT PRIMARY KEY AUTO_INCREMENT,
  email_id INT NOT NULL,
  label_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (email_id) REFERENCES emails(email_id) ON DELETE CASCADE,
  FOREIGN KEY (label_id) REFERENCES email_labels(label_id) ON DELETE CASCADE,
  
  UNIQUE KEY unique_email_label (email_id, label_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 10. VOICE_SHORTCUTS TABLE
-- =============================================================================
CREATE TABLE voice_shortcuts (
  shortcut_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  shortcut_key VARCHAR(100) NOT NULL COMMENT 'The spoken shortcut (e.g., "read all")',
  action VARCHAR(255) NOT NULL COMMENT 'The action to execute',
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  language VARCHAR(20) DEFAULT 'en-US',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  
  INDEX idx_user_id (user_id),
  UNIQUE KEY unique_user_shortcut (user_id, shortcut_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 11. SYSTEM_SETTINGS TABLE
-- =============================================================================
CREATE TABLE system_settings (
  setting_id INT PRIMARY KEY AUTO_INCREMENT,
  setting_key VARCHAR(100) UNIQUE NOT NULL,
  setting_value LONGTEXT,
  setting_type ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
  description TEXT,
  is_global BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  INDEX idx_setting_key (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 12. EMAIL_TEMPLATES TABLE
-- =============================================================================
CREATE TABLE email_templates (
  template_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  template_name VARCHAR(100) NOT NULL,
  template_subject VARCHAR(255),
  template_body LONGTEXT NOT NULL,
  template_type ENUM('auto_reply', 'signature', 'draft') DEFAULT 'draft',
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  
  INDEX idx_user_id (user_id),
  INDEX idx_template_type (template_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 13. NOTIFICATIONS TABLE
-- =============================================================================
CREATE TABLE notifications (
  notification_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT,
  notification_type ENUM('email', 'system', 'security', 'info') DEFAULT 'system',
  is_read BOOLEAN DEFAULT FALSE,
  action_url VARCHAR(255),
  data JSON COMMENT 'Additional data as JSON',
  read_at DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  
  INDEX idx_user_id (user_id),
  INDEX idx_is_read (is_read),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 14. AUDIT_LOGS TABLE (For admin operations)
-- =============================================================================
CREATE TABLE audit_logs (
  audit_id INT PRIMARY KEY AUTO_INCREMENT,
  admin_user_id INT NOT NULL,
  target_user_id INT,
  action VARCHAR(100) NOT NULL,
  action_details TEXT,
  status ENUM('success', 'failed') DEFAULT 'success',
  ip_address VARCHAR(45),
  user_agent TEXT,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (admin_user_id) REFERENCES users(user_id) ON DELETE RESTRICT,
  FOREIGN KEY (target_user_id) REFERENCES users(user_id) ON DELETE SET NULL,
  
  INDEX idx_admin_user_id (admin_user_id),
  INDEX idx_target_user_id (target_user_id),
  INDEX idx_action (action),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- 15. SYSTEM_STATS TABLE
-- =============================================================================
CREATE TABLE system_stats (
  stat_id INT PRIMARY KEY AUTO_INCREMENT,
  stat_date DATE NOT NULL,
  total_users INT DEFAULT 0,
  active_users INT DEFAULT 0,
  total_emails_sent INT DEFAULT 0,
  total_emails_received INT DEFAULT 0,
  total_voice_commands INT DEFAULT 0,
  average_response_time_ms FLOAT DEFAULT 0,
  server_uptime_percent FLOAT DEFAULT 100,
  database_size_mb FLOAT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  UNIQUE KEY unique_stat_date (stat_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- CREATE INDEXES FOR COMMON QUERIES
-- =============================================================================

-- Performance optimization indexes
CREATE INDEX idx_emails_user_received ON emails(user_id, received_at DESC);
CREATE INDEX idx_emails_user_type ON emails(user_id, email_type);
CREATE INDEX idx_contacts_user_name ON contacts(user_id, contact_name);
CREATE INDEX idx_activity_user_date ON activity_logs(user_id, created_at DESC);
CREATE INDEX idx_voice_commands_user_date ON voice_commands(user_id, created_at DESC);

-- =============================================================================
-- INSERT DEFAULT SYSTEM SETTINGS
-- =============================================================================

INSERT INTO system_settings (setting_key, setting_value, setting_type, description, is_global) VALUES
('app_name', 'VoiceMail Assist', 'string', 'Application name', TRUE),
('app_version', '1.0.0', 'string', 'Application version', TRUE),
('app_description', 'Voice-Based Email System for Visually Impaired Users', 'string', 'Application description', TRUE),
('max_login_attempts', '5', 'number', 'Maximum failed login attempts before lockout', TRUE),
('lockout_duration_minutes', '30', 'number', 'Duration of account lockout in minutes', TRUE),
('session_timeout_minutes', '60', 'number', 'User session timeout in minutes', TRUE),
('jwt_expiry_hours', '24', 'number', 'JWT token expiration time in hours', TRUE),
('max_attachment_size_mb', '25', 'number', 'Maximum email attachment size in MB', TRUE),
('max_email_storage_gb', '15', 'number', 'Maximum email storage per user in GB', TRUE),
('enable_spam_detection', 'true', 'boolean', 'Enable AI-based spam detection', TRUE),
('enable_email_summarization', 'true', 'boolean', 'Enable AI-powered email summarization', TRUE),
('enable_two_factor_auth', 'true', 'boolean', 'Enable two-factor authentication', TRUE),
('gmail_smtp_host', 'smtp.gmail.com', 'string', 'Gmail SMTP server host', TRUE),
('gmail_smtp_port', '587', 'number', 'Gmail SMTP server port', TRUE),
('gmail_app_password', '', 'string', 'Gmail app-specific password (empty, to be configured)', TRUE),
('default_language', 'English', 'string', 'Default system language', TRUE),
('support_email', 'support@voicemailassist.com', 'string', 'Support email address', TRUE),
('admin_email', 'admin@voicemailassist.com', 'string', 'Admin email address', TRUE),
('app_timezone', 'UTC', 'string', 'Application timezone', TRUE),
('maintenance_mode', 'false', 'boolean', 'Enable maintenance mode', TRUE);

-- =============================================================================
-- INSERT DEFAULT ADMIN USER
-- Password: Admin@123 (bcrypt hash)
-- =============================================================================

INSERT INTO users (username, email, password_hash, first_name, last_name, role, status, language)
VALUES ('admin', 'admin@voicemailassist.com', '$2b$12$9qF2xJ7KfZ8V6nM3pL4kxu3C2jW8vB5nQ4aR1sT2uY3wX9zB0Y7G.', 'System', 'Administrator', 'admin', 'active', 'English');

-- =============================================================================
-- CREATE VIEWS FOR COMMON QUERIES
-- =============================================================================

-- View: Unread emails by user
CREATE VIEW v_unread_emails AS
SELECT 
  user_id,
  COUNT(*) as unread_count,
  MAX(received_at) as latest_unread_date
FROM emails
WHERE is_read = FALSE AND email_type != 'spam'
GROUP BY user_id;

-- View: User activity summary
CREATE VIEW v_user_activity_summary AS
SELECT 
  user_id,
  COUNT(*) as total_actions,
  COUNT(CASE WHEN action_type = 'voice_command' THEN 1 END) as voice_commands_count,
  MAX(created_at) as last_activity_date
FROM activity_logs
GROUP BY user_id;

-- View: Email statistics by user
CREATE VIEW v_email_stats_by_user AS
SELECT 
  user_id,
  COUNT(CASE WHEN email_type = 'inbox' THEN 1 END) as inbox_count,
  COUNT(CASE WHEN email_type = 'sent' THEN 1 END) as sent_count,
  COUNT(CASE WHEN email_type = 'draft' THEN 1 END) as draft_count,
  COUNT(CASE WHEN is_read = FALSE THEN 1 END) as unread_count,
  COUNT(CASE WHEN is_spam = TRUE THEN 1 END) as spam_count
FROM emails
GROUP BY user_id;

-- =============================================================================
-- DATABASE INITIALIZATION COMPLETE
-- =============================================================================
-- VoiceMail Assist database has been successfully initialized.
-- All tables, indexes, views, and default data have been created.
-- Please configure email credentials in the system_settings table before deployment.
-- =============================================================================
