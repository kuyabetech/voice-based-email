# VoiceMail Assist - REST API SPECIFICATION

## API Overview

**Base URL:** `https://api.voicemailassist.com/api/v1`

**Authentication:** JWT Bearer Token

**Content-Type:** `application/json`

**Response Format:** JSON

---

## 1. AUTHENTICATION ENDPOINTS

### 1.1 User Registration

**Endpoint:** `POST /auth/register`

**Description:** Register a new user account

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePassword@123",
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+1234567890",
  "language": "English"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user_id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "created_at": "2026-05-30T10:30:00Z"
  }
}
```

**Error Response (400 Bad Request):**
```json
{
  "success": false,
  "message": "Email already exists",
  "errors": ["email"]
}
```

---

### 1.2 User Login

**Endpoint:** `POST /auth/login`

**Description:** Authenticate user and receive JWT token

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePassword@123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user_id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_in": 86400,
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Invalid email or password",
  "code": "AUTH_INVALID_CREDENTIALS"
}
```

---

### 1.3 Refresh Token

**Endpoint:** `POST /auth/refresh`

**Description:** Refresh JWT token using refresh token

**Request Body:**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_in": 86400
  }
}
```

---

### 1.4 Logout

**Endpoint:** `POST /auth/logout`

**Description:** Invalidate current session

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### 1.5 Request Password Reset

**Endpoint:** `POST /auth/forgot-password`

**Description:** Request password reset email

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password reset email sent successfully"
}
```

---

### 1.6 Reset Password

**Endpoint:** `POST /auth/reset-password`

**Description:** Reset password using reset token

**Request Body:**
```json
{
  "token": "reset_token_from_email",
  "new_password": "NewSecurePassword@123"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

---

## 2. USER ENDPOINTS

### 2.1 Get Current User Profile

**Endpoint:** `GET /users/me`

**Description:** Retrieve current authenticated user's profile

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user_id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+1234567890",
    "language": "English",
    "role": "user",
    "status": "active",
    "voice_speed": 1.0,
    "voice_pitch": 1.0,
    "email_notifications": true,
    "voice_feedback_enabled": true,
    "high_contrast_mode": false,
    "offline_mode_enabled": false,
    "last_login": "2026-05-30T09:15:00Z",
    "created_at": "2026-05-25T10:30:00Z",
    "updated_at": "2026-05-30T10:30:00Z"
  }
}
```

---

### 2.2 Update User Profile

**Endpoint:** `PUT /users/me`

**Description:** Update current user's profile

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request Body:**
```json
{
  "first_name": "Jonathan",
  "last_name": "Doe",
  "phone": "+9876543210",
  "voice_speed": 1.2,
  "voice_pitch": 0.9,
  "language": "Hausa",
  "high_contrast_mode": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "user_id": 1,
    "first_name": "Jonathan",
    "last_name": "Doe",
    "phone": "+9876543210",
    "voice_speed": 1.2,
    "voice_pitch": 0.9,
    "language": "Hausa",
    "high_contrast_mode": true,
    "updated_at": "2026-05-30T11:00:00Z"
  }
}
```

---

### 2.3 Change Password

**Endpoint:** `POST /users/me/change-password`

**Description:** Change user password

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request Body:**
```json
{
  "current_password": "OldPassword@123",
  "new_password": "NewPassword@456"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

### 2.4 Enable Two-Factor Authentication

**Endpoint:** `POST /users/me/2fa/enable`

**Description:** Enable 2FA for user account

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "qr_code": "data:image/png;base64,...",
    "secret": "JBSWY3DPEBLW64TMMQ======",
    "backup_codes": ["12345678", "87654321", ...]
  }
}
```

---

### 2.5 Get User Activity History

**Endpoint:** `GET /users/me/activity`

**Description:** Retrieve user's activity logs

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Query Parameters:**
- `limit`: Integer (default: 20, max: 100)
- `offset`: Integer (default: 0)
- `action_type`: String (optional)
- `date_from`: ISO 8601 date (optional)
- `date_to`: ISO 8601 date (optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "activities": [
      {
        "log_id": 1,
        "action": "login",
        "action_type": "login",
        "description": "User logged in",
        "ip_address": "192.168.1.1",
        "browser": "Chrome 91.0",
        "device_type": "desktop",
        "created_at": "2026-05-30T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 150,
      "limit": 20,
      "offset": 0,
      "pages": 8
    }
  }
}
```

---

## 3. EMAIL ENDPOINTS

### 3.1 Get Inbox

**Endpoint:** `GET /emails/inbox`

**Description:** Retrieve user's inbox emails

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Query Parameters:**
- `limit`: Integer (default: 20)
- `offset`: Integer (default: 0)
- `sort`: String ('date_desc', 'date_asc', 'sender')
- `filter`: String ('all', 'unread', 'read', 'starred')
- `search`: String (optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "emails": [
      {
        "email_id": 1,
        "sender": "support@example.com",
        "subject": "Welcome to VoiceMail Assist",
        "body": "Welcome to our platform...",
        "preview": "Welcome to our platform...",
        "is_read": false,
        "is_starred": false,
        "has_attachment": false,
        "priority": "normal",
        "received_at": "2026-05-30T09:00:00Z",
        "summary": "Welcome message from support team"
      }
    ],
    "unread_count": 5,
    "pagination": {
      "total": 45,
      "limit": 20,
      "offset": 0,
      "pages": 3
    }
  }
}
```

---

### 3.2 Get Single Email

**Endpoint:** `GET /emails/{email_id}`

**Description:** Retrieve a specific email

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "email_id": 1,
    "sender": "support@example.com",
    "recipient": "john@example.com",
    "subject": "Welcome to VoiceMail Assist",
    "body": "Welcome to our platform. We're excited to have you onboard...",
    "is_read": true,
    "is_starred": false,
    "has_attachment": false,
    "priority": "normal",
    "received_at": "2026-05-30T09:00:00Z",
    "summary": "Welcome message from support team",
    "attachments": [],
    "reply_count": 2,
    "related_emails": []
  }
}
```

---

### 3.3 Compose Email

**Endpoint:** `POST /emails/compose`

**Description:** Create a draft email

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request Body:**
```json
{
  "recipient": "friend@example.com",
  "subject": "Meeting Tomorrow",
  "body": "Hi, I wanted to confirm our meeting tomorrow at 2 PM.",
  "priority": "normal"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Email saved as draft",
  "data": {
    "email_id": 42,
    "recipient": "friend@example.com",
    "subject": "Meeting Tomorrow",
    "body": "Hi, I wanted to confirm our meeting tomorrow at 2 PM.",
    "email_type": "draft",
    "priority": "normal",
    "created_at": "2026-05-30T10:45:00Z"
  }
}
```

---

### 3.4 Send Email

**Endpoint:** `POST /emails/send`

**Description:** Send an email

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request Body:**
```json
{
  "recipient": "friend@example.com",
  "subject": "Meeting Tomorrow",
  "body": "Hi, I wanted to confirm our meeting tomorrow at 2 PM.",
  "priority": "normal",
  "draft_id": 42
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Email sent successfully",
  "data": {
    "email_id": 42,
    "recipient": "friend@example.com",
    "subject": "Meeting Tomorrow",
    "email_type": "sent",
    "sent_at": "2026-05-30T10:45:30Z",
    "gmail_message_id": "abc123xyz"
  }
}
```

---

### 3.5 Reply to Email

**Endpoint:** `POST /emails/{email_id}/reply`

**Description:** Send a reply to an email

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request Body:**
```json
{
  "body": "Thanks for your message. I'll see you tomorrow.",
  "priority": "normal"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Reply sent successfully",
  "data": {
    "email_id": 43,
    "recipient": "friend@example.com",
    "subject": "Re: Meeting Tomorrow",
    "email_type": "sent",
    "reply_to_email_id": 1,
    "sent_at": "2026-05-30T10:50:00Z"
  }
}
```

---

### 3.6 Forward Email

**Endpoint:** `POST /emails/{email_id}/forward`

**Description:** Forward an email

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request Body:**
```json
{
  "recipient": "colleague@example.com",
  "add_message": "FYI - Check this out"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Email forwarded successfully",
  "data": {
    "email_id": 44,
    "recipient": "colleague@example.com",
    "subject": "Fwd: Meeting Tomorrow",
    "forwarded_from_email_id": 1,
    "sent_at": "2026-05-30T10:55:00Z"
  }
}
```

---

### 3.7 Delete Email

**Endpoint:** `DELETE /emails/{email_id}`

**Description:** Delete an email (move to trash)

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Email deleted successfully"
}
```

---

### 3.8 Mark as Read/Unread

**Endpoint:** `PATCH /emails/{email_id}/read`

**Description:** Mark email as read or unread

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request Body:**
```json
{
  "is_read": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Email status updated",
  "data": {
    "email_id": 1,
    "is_read": true,
    "read_at": "2026-05-30T11:00:00Z"
  }
}
```

---

### 3.9 Star/Unstar Email

**Endpoint:** `PATCH /emails/{email_id}/star`

**Description:** Star or unstar an email

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request Body:**
```json
{
  "is_starred": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Email starred",
  "data": {
    "email_id": 1,
    "is_starred": true
  }
}
```

---

### 3.10 Search Emails

**Endpoint:** `GET /emails/search`

**Description:** Search emails by keyword

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Query Parameters:**
- `q`: String (required) - Search query
- `limit`: Integer (default: 20)
- `offset`: Integer (default: 0)
- `from`: String (optional) - Filter by sender
- `to`: String (optional) - Filter by recipient
- `date_from`: ISO 8601 date (optional)
- `date_to`: ISO 8601 date (optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "results": [
      {
        "email_id": 1,
        "sender": "support@example.com",
        "subject": "Welcome to VoiceMail Assist",
        "body": "...",
        "is_read": true,
        "received_at": "2026-05-30T09:00:00Z"
      }
    ],
    "pagination": {
      "total": 3,
      "limit": 20,
      "offset": 0
    }
  }
}
```

---

## 4. CONTACT ENDPOINTS

### 4.1 Get All Contacts

**Endpoint:** `GET /contacts`

**Description:** Retrieve all user contacts

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Query Parameters:**
- `limit`: Integer (default: 20)
- `offset`: Integer (default: 0)
- `search`: String (optional)
- `type`: String (optional) - 'personal', 'work', 'other'

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "contacts": [
      {
        "contact_id": 1,
        "contact_name": "Jane Doe",
        "contact_email": "jane@example.com",
        "phone": "+1234567890",
        "contact_type": "personal",
        "favorite": true,
        "created_at": "2026-05-25T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 15,
      "limit": 20,
      "offset": 0
    }
  }
}
```

---

### 4.2 Add Contact

**Endpoint:** `POST /contacts`

**Description:** Add a new contact

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request Body:**
```json
{
  "contact_name": "Jane Doe",
  "contact_email": "jane@example.com",
  "phone": "+1234567890",
  "address": "123 Main St, City, Country",
  "contact_type": "personal",
  "notes": "College friend"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Contact added successfully",
  "data": {
    "contact_id": 1,
    "contact_name": "Jane Doe",
    "contact_email": "jane@example.com",
    "phone": "+1234567890",
    "contact_type": "personal",
    "created_at": "2026-05-30T11:00:00Z"
  }
}
```

---

### 4.3 Update Contact

**Endpoint:** `PUT /contacts/{contact_id}`

**Description:** Update contact information

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request Body:**
```json
{
  "contact_name": "Jane Smith",
  "phone": "+9876543210"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Contact updated successfully",
  "data": {
    "contact_id": 1,
    "contact_name": "Jane Smith",
    "phone": "+9876543210",
    "updated_at": "2026-05-30T11:05:00Z"
  }
}
```

---

### 4.4 Delete Contact

**Endpoint:** `DELETE /contacts/{contact_id}`

**Description:** Delete a contact

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Contact deleted successfully"
}
```

---

### 4.5 Mark Contact as Favorite

**Endpoint:** `PATCH /contacts/{contact_id}/favorite`

**Description:** Mark contact as favorite

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request Body:**
```json
{
  "favorite": true
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Contact updated",
  "data": {
    "contact_id": 1,
    "favorite": true
  }
}
```

---

## 5. VOICE COMMAND ENDPOINTS

### 5.1 Process Voice Command

**Endpoint:** `POST /voice/command`

**Description:** Process a voice command

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

**Request Body:**
```json
{
  "command_text": "Open inbox",
  "audio_blob": "base64_encoded_audio",
  "language": "en-US",
  "confidence": 0.95
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Command processed successfully",
  "data": {
    "command_id": 1,
    "command_name": "open_inbox",
    "command_text": "Open inbox",
    "confidence": 0.95,
    "action_executed": "Fetched inbox emails",
    "execution_status": "success",
    "result": {
      "emails": [...],
      "unread_count": 5
    }
  }
}
```

---

### 5.2 Get Voice Command History

**Endpoint:** `GET /voice/history`

**Description:** Retrieve voice command history

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Query Parameters:**
- `limit`: Integer (default: 20)
- `offset`: Integer (default: 0)
- `date_from`: ISO 8601 date (optional)
- `date_to`: ISO 8601 date (optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "commands": [
      {
        "command_id": 1,
        "command_name": "open_inbox",
        "command_text": "Open inbox",
        "confidence": 0.95,
        "execution_status": "success",
        "created_at": "2026-05-30T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 50,
      "limit": 20,
      "offset": 0
    }
  }
}
```

---

### 5.3 Get Available Voice Commands

**Endpoint:** `GET /voice/commands`

**Description:** Get list of available voice commands

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "commands": [
      {
        "command_name": "open_inbox",
        "description": "Open and display inbox",
        "example": "Open inbox",
        "category": "navigation"
      },
      {
        "command_name": "compose_email",
        "description": "Start composing a new email",
        "example": "Compose email",
        "category": "email"
      },
      {
        "command_name": "read_latest",
        "description": "Read the latest email aloud",
        "example": "Read latest",
        "category": "email"
      }
    ]
  }
}
```

---

### 5.4 Create Custom Voice Shortcut

**Endpoint:** `POST /voice/shortcuts`

**Description:** Create a custom voice shortcut

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request Body:**
```json
{
  "shortcut_key": "read all",
  "action": "open_inbox and read_unread_emails",
  "description": "Open inbox and read all unread emails",
  "language": "en-US"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Voice shortcut created successfully",
  "data": {
    "shortcut_id": 1,
    "shortcut_key": "read all",
    "action": "open_inbox and read_unread_emails",
    "created_at": "2026-05-30T11:00:00Z"
  }
}
```

---

## 6. ADMIN ENDPOINTS

### 6.1 Get All Users (Admin Only)

**Endpoint:** `GET /admin/users`

**Description:** Retrieve all system users

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Query Parameters:**
- `limit`: Integer (default: 20)
- `offset`: Integer (default: 0)
- `status`: String (optional) - 'active', 'inactive', 'suspended'
- `search`: String (optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "user_id": 1,
        "username": "john_doe",
        "email": "john@example.com",
        "first_name": "John",
        "last_name": "Doe",
        "role": "user",
        "status": "active",
        "last_login": "2026-05-30T09:15:00Z",
        "created_at": "2026-05-25T10:30:00Z"
      }
    ],
    "pagination": {
      "total": 150,
      "limit": 20,
      "offset": 0
    }
  }
}
```

---

### 6.2 Suspend User Account (Admin Only)

**Endpoint:** `PATCH /admin/users/{user_id}/suspend`

**Description:** Suspend a user account

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Request Body:**
```json
{
  "reason": "Suspicious activity detected"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "User account suspended",
  "data": {
    "user_id": 5,
    "status": "suspended",
    "suspended_at": "2026-05-30T11:10:00Z"
  }
}
```

---

### 6.3 Reset User Password (Admin Only)

**Endpoint:** `POST /admin/users/{user_id}/reset-password`

**Description:** Send password reset email to user

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password reset email sent to user"
}
```

---

### 6.4 Get System Statistics (Admin Only)

**Endpoint:** `GET /admin/stats`

**Description:** Get system statistics and health metrics

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "total_users": 150,
    "active_users": 120,
    "total_emails": 5000,
    "total_voice_commands": 2500,
    "server_uptime_percent": 99.8,
    "average_response_time_ms": 250,
    "database_size_mb": 1500,
    "daily_active_users": 85,
    "stats_date": "2026-05-30"
  }
}
```

---

### 6.5 Get Audit Logs (Admin Only)

**Endpoint:** `GET /admin/audit-logs`

**Description:** Retrieve system audit logs

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Query Parameters:**
- `limit`: Integer (default: 20)
- `offset`: Integer (default: 0)
- `action`: String (optional)
- `admin_id`: Integer (optional)

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "audit_logs": [
      {
        "audit_id": 1,
        "admin_user_id": 1,
        "target_user_id": 5,
        "action": "suspend_user",
        "action_details": "User suspended for suspicious activity",
        "status": "success",
        "created_at": "2026-05-30T11:10:00Z"
      }
    ],
    "pagination": {
      "total": 500,
      "limit": 20,
      "offset": 0
    }
  }
}
```

---

## ERROR RESPONSES

### Standard Error Format

```json
{
  "success": false,
  "message": "Error message",
  "code": "ERROR_CODE",
  "errors": {
    "field_name": ["Specific error message"]
  },
  "timestamp": "2026-05-30T11:15:00Z"
}
```

### Common HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 422 | Unprocessable Entity |
| 429 | Too Many Requests |
| 500 | Internal Server Error |
| 503 | Service Unavailable |

---

## PAGINATION

All list endpoints support pagination with the following format:

```json
"pagination": {
  "total": 100,
  "limit": 20,
  "offset": 0,
  "pages": 5
}
```

---

## RATE LIMITING

- **Default Rate Limit**: 1000 requests per hour per user
- **Admin Rate Limit**: 5000 requests per hour
- **Headers**:
  - `X-RateLimit-Limit`: Maximum requests allowed
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Unix timestamp when limit resets

---

## AUTHENTICATION

All endpoints (except `/auth/register` and `/auth/login`) require JWT Bearer token in the `Authorization` header:

```
Authorization: Bearer <token>
```

Tokens expire after 24 hours. Use the refresh endpoint to obtain a new token.

---

## API VERSIONING

The current API version is **v1**. All endpoints are prefixed with `/api/v1`.

Future versions will use `/api/v2`, `/api/v3`, etc., ensuring backward compatibility.

---

This comprehensive REST API specification provides all necessary endpoints for the VoiceMail Assist system.
