# SYSTEM ARCHITECTURE DESIGN

## 1. HIGH-LEVEL SYSTEM ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                     VOICEMAIL ASSIST SYSTEM                     │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     PRESENTATION LAYER (Frontend)                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  React.js Application                                    │  │
│  │  - Components (Voice Input, Audio Output)                │  │
│  │  - Pages (Login, Dashboard, Compose, Inbox)              │  │
│  │  - Voice Handler (Speech Recognition/Synthesis)          │  │
│  │  - State Management (Context API)                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                        ↓ (HTTPS/REST)                           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                   APPLICATION LAYER (Backend)                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Express.js Server                                       │  │
│  │  ┌─────────────────────────────────────────────────┐    │  │
│  │  │ API Routes & Controllers                       │    │  │
│  │  │ - Authentication Routes (Login/Register/Logout)│    │  │
│  │  │ - Email Routes (CRUD Operations)               │    │  │
│  │  │ - Contact Routes (CRUD Operations)             │    │  │
│  │  │ - Voice Command Routes                         │    │  │
│  │  │ - Admin Routes (System Management)             │    │  │
│  │  └─────────────────────────────────────────────────┘    │  │
│  │  ┌─────────────────────────────────────────────────┐    │  │
│  │  │ Middleware & Services                          │    │  │
│  │  │ - JWT Authentication Middleware                │    │  │
│  │  │ - Email Service (Nodemailer)                   │    │  │
│  │  │ - Voice Processing Service                     │    │  │
│  │  │ - Encryption/Decryption Service                │    │  │
│  │  │ - Activity Logging Service                     │    │  │
│  │  └─────────────────────────────────────────────────┘    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                        ↓ (SQL Queries)                          │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     DATA LAYER (Database)                        │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  MySQL Database (XAMPP)                                  │  │
│  │  - Users Table                                           │  │
│  │  - Emails Table                                          │  │
│  │  - Contacts Table                                        │  │
│  │  - Activity_Logs Table                                   │  │
│  │  - Voice_Commands Table                                  │  │
│  │  - Password_Resets Table                                 │  │
│  └──────────────────────────────────────────────────────────┘  │
│                        ↓ (Nodemailer)                           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                             │
│  - Gmail SMTP (Email Sending)                                   │
│  - Web Speech API (Client-side Voice I/O)                       │
│  - JWT Service (Authentication)                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 2. USE CASE DIAGRAM

```
                            ┌─────────────────────┐
                            │     VOICEMAIL       │
                            │      ASSIST         │
                            └─────────────────────┘
                                    ▲
                    ┌───────────────┼───────────────┐
                    │               │               │
                    ▼               ▼               ▼
            ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
            │   VISUALLY   │ │   ADMIN      │ │  SUPPORT     │
            │   IMPAIRED   │ │   USER       │ │  AGENT       │
            │   USERS      │ │              │ │              │
            └──────────────┘ └──────────────┘ └──────────────┘
                    │               │               │
        ┌───────────┼───────────────┼───────────────┼───────────┐
        │           │               │               │           │
        ▼           ▼               ▼               ▼           ▼
    ┌────────┐  ┌────────┐   ┌──────────┐  ┌─────────────┐  ┌────────┐
    │Register│  │ Manage │   │Manage    │  │Monitor      │  │Access  │
    │ Login  │  │ Emails │   │Contacts  │  │System       │  │Reports │
    │--------│  │--------│   │----------|  │-------------|  │--------|
    │Logout  │  │Compose │   │Search    │  │View Users   │  │Activity│
    │Profile │  │Send    │   │Add       │  │Delete User  │  │Logs    │
    │Manage  │  │Read    │   │Delete    │  │System Stats │  │Health  │
    │Account │  │Reply   │   │Update    │  │Reset Pass   │  │Check   │
    └────────┘  │Forward │   └──────────┘  └─────────────┘  └────────┘
                │Delete  │
                │Search  │
                │Archive │
                └────────┘
```

## 3. DATA FLOW DIAGRAM (DFD)

### Level 0 - System Context

```
    ┌──────────────┐
    │   USERS      │
    └──────┬───────┘
           │
        Input/Output
        (Voice Comds)
           │
    ┌──────▼───────────────────────┐
    │                              │
    │    VOICEMAIL ASSIST SYSTEM    │
    │                              │
    │  (All email operations &      │
    │   voice processing)           │
    │                              │
    └──────┬───────────────────────┘
           │
        Output
      (Audio/Email)
           │
    ┌──────▼──────────┐
    │   RECIPIENTS    │
    │   (Via Gmail)   │
    └─────────────────┘
```

### Level 1 - Major Processes

```
    User Input
    (Voice/Text)
        │
        ▼
    ┌──────────────────┐
    │ Voice Processing │  ← Web Speech API
    └────────┬─────────┘
             │
        ┌────▼─────┐
        │           │
        ▼           ▼
    ┌─────────┐ ┌──────────────┐
    │ User    │ │ Email        │
    │Mgmt DB  │ │ Service      │
    └─────────┘ └──────┬───────┘
                       │
                  ┌────▼──────┐
                  │            │
                  ▼            ▼
              ┌────────┐  ┌──────────────┐
              │Activity│  │Gmail SMTP    │
              │Logs DB │  │(Send Email)  │
              └────────┘  └──────────────┘
                       │
                       ▼
                Text-to-Speech
                Audio Output
```

## 4. ENTITY-RELATIONSHIP DIAGRAM (ERD)

```
┌──────────────┐         ┌──────────────────┐         ┌──────────────┐
│    USERS     │         │      EMAILS      │         │   CONTACTS   │
├──────────────┤         ├──────────────────┤         ├──────────────┤
│ user_id (PK) │◄────────│ email_id (PK)    │         │contact_id(PK)│
│ username     │    1:N  │ user_id (FK)     │         │ user_id (FK) │
│ email        │         │ sender           │    ┌────│ contact_email│
│ password_hash│         │ recipient        │    │    │ contact_name │
│ first_name   │         │ subject          │    │    │ phone        │
│ last_name    │         │ body             │    │    │ address      │
│ phone        │         │ is_read          │    │    │ created_at   │
│ status       │         │ created_at       │    │    │ updated_at   │
│ language     │         │ updated_at       │    │    └──────────────┘
│ created_at   │         └──────────────────┘    │
│ updated_at   │                  │              │
└──────────────┘                  └──────────────┘

        ▲                    ▲
        │ 1:N               │ N:1
        │                   │
┌───────┴────────────┐  ┌────┴────────────────┐
│  ACTIVITY_LOGS     │  │  PASSWORD_RESETS    │
├────────────────────┤  ├─────────────────────┤
│ log_id (PK)        │  │ reset_id (PK)       │
│ user_id (FK)       │  │ user_id (FK)        │
│ action             │  │ token               │
│ description        │  │ expires_at          │
│ ip_address         │  │ created_at          │
│ user_agent         │  │ used_at             │
│ created_at         │  └─────────────────────┘
└────────────────────┘
```

## 5. SYSTEM FLOWCHART

```
                    START
                      │
                      ▼
            ┌─────────────────────┐
            │  User Accesses App  │
            └──────────┬──────────┘
                       │
            ┌──────────▼──────────┐
            │  Authenticated?     │
            └──────┬──────┬───────┘
                 NO│      │YES
                   ▼      ▼
            ┌────────────────────────┐
            │  Go to Login/Register  │  → ┌──────────────────────┐
            └────────┬───────────────┘    │  Voice-Guided Input  │
                     │                    │  - Username          │
                     │                    │  - Password          │
                     │                    │  - Email             │
                     │                    └──────┬───────────────┘
                     │                           │
            ┌────────▼──────────────────────────▼───┐
            │   Verify Credentials & Create JWT    │
            └────────┬───────────────────────────────┘
                     │
            ┌────────▼──────────────┐
            │   Dashboard Loaded    │
            │   Audio Greeting      │
            └────────┬───────────────┘
                     │
    ┌────────────────┼────────────────┐
    │                │                │
    ▼                ▼                ▼
┌─────────┐    ┌──────────┐    ┌────────────┐
│ Compose │    │  Inbox   │    │  Contacts  │
│  Email  │    │  Emails  │    │  Manage    │
└────┬────┘    └─────┬────┘    └─────┬──────┘
     │               │              │
     ▼               ▼              ▼
 Dictate       ┌─────────────┐   Voice-Add
 To/Subject/   │ Read Emails │   Contacts
 Body          │ Aloud       │
     │         └─────┬───────┘        │
     │               │                │
     ├───────────────┼────────────────┤
     │               │                │
     ▼               ▼                ▼
Confirm & Send   Take Action      Update DB
  (SMTP)      (Reply/Forward/
              Delete/Search)
     │               │                │
     └───────────────┼────────────────┘
                     │
            ┌────────▼──────────────┐
            │  Log Activity         │
            │  Activity_Logs Table  │
            └────────┬───────────────┘
                     │
            ┌────────▼──────────────┐
            │  Continue or Logout?  │
            └──────┬──────────┬─────┘
                   │Continue  │Logout
                   ▼          ▼
              Back to        Terminate
             Dashboard       Session
                   │              │
                   ▼              ▼
                                STOP
```

## 6. VOICE COMMAND PROCESSING FLOWCHART

```
    User Speaks Command
            │
            ▼
    ┌─────────────────────┐
    │ Web Speech API      │
    │ Captures Audio      │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Convert to Text     │
    │ (Speech-to-Text)    │
    └──────────┬──────────┘
               │
               ▼
    ┌─────────────────────┐
    │ Process Command     │
    │ Parse Intent        │
    └──────────┬──────────┘
               │
    ┌──────────┴──────────┐
    │                     │
    ▼                     ▼
Command Valid?       Invalid Command
    │                     │
    YES                   NO
    │                     │
    ▼                     ▼
Process              Play Error Audio
Command              Ask to Repeat
    │                |
    ├─→ "Open Inbox"
    │   → Fetch Emails
    │
    ├─→ "Compose Email"
    │   → Start Dictation Mode
    │
    ├─→ "Read Latest"
    │   → Get Latest Email
    │   → Text-to-Speech
    │
    ├─→ "Send Email"
    │   → Validate & Submit
    │   → Call SMTP Service
    │
    ├─→ "Delete Email"
    │   → Confirm Action
    │   → Update Database
    │
    └─→ Other Commands...
        │
        ▼
    Execute Action
        │
        ▼
    Provide Audio Feedback
        │
        ▼
    Log Activity
        │
        ▼
    Return to Main Loop
```

---

## 7. SECURITY ARCHITECTURE

```
┌────────────────────────────────────────────────────────────┐
│                   SECURITY LAYERS                          │
├────────────────────────────────────────────────────────────┤
│ Layer 1: Transport Security                               │
│ - HTTPS/TLS 1.3 for all communications                    │
│ - CORS policy enforcement                                 │
│ - Content Security Policy (CSP) headers                   │
├────────────────────────────────────────────────────────────┤
│ Layer 2: Authentication                                   │
│ - JWT token-based authentication                          │
│ - Token expiration: 24 hours                              │
│ - Refresh token mechanism                                 │
├────────────────────────────────────────────────────────────┤
│ Layer 3: Authorization                                    │
│ - Role-Based Access Control (RBAC)                        │
│ - Route-level permission checks                           │
│ - Resource ownership validation                           │
├────────────────────────────────────────────────────────────┤
│ Layer 4: Data Protection                                  │
│ - Bcrypt password hashing (salt rounds: 12)               │
│ - Encrypted sensitive data fields                         │
│ - Secure token storage                                    │
├────────────────────────────────────────────────────────────┤
│ Layer 5: Input Validation                                 │
│ - Server-side input validation                            │
│ - SQL injection prevention (parameterized queries)        │
│ - XSS protection (output encoding)                        │
├────────────────────────────────────────────────────────────┤
│ Layer 6: Audit & Logging                                  │
│ - Comprehensive activity logging                          │
│ - Failed login attempt tracking                           │
│ - Administrative action logging                           │
└────────────────────────────────────────────────────────────┘
```

---

## 8. DEPLOYMENT ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────┐
│                  PRODUCTION ENVIRONMENT                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────┐      ┌──────────────────┐           │
│  │   Client Layer   │      │  CDN (Static)    │           │
│  │ ┌──────────────┐ │      └──────────────────┘           │
│  │ │ React App    │ │                                      │
│  │ │ (Bundle)     │ │                                      │
│  │ └──────────────┘ │                                      │
│  └────────┬─────────┘                                      │
│           │ HTTPS                                          │
│  ┌────────▼─────────────────────────┐                     │
│  │        Load Balancer             │                     │
│  │   (Nginx/Apache + SSL)           │                     │
│  └────────┬─────────────────────────┘                     │
│           │                                                │
│  ┌────────┴──────────────────────────┐                    │
│  │ Server Instance Pool              │                    │
│  │ ┌──────────────────────────────┐  │                    │
│  │ │ Express.js Server 1          │  │                    │
│  │ │ - Routes                     │  │                    │
│  │ │ - Controllers                │  │                    │
│  │ │ - Business Logic             │  │                    │
│  │ └──────────────────────────────┘  │                    │
│  │ ┌──────────────────────────────┐  │                    │
│  │ │ Express.js Server 2          │  │ (Replicated)      │
│  │ │ - Routes                     │  │                    │
│  │ │ - Controllers                │  │                    │
│  │ │ - Business Logic             │  │                    │
│  │ └──────────────────────────────┘  │                    │
│  │ ┌──────────────────────────────┐  │                    │
│  │ │ Express.js Server N          │  │                    │
│  │ └──────────────────────────────┘  │                    │
│  └────────┬──────────────────────────┘                    │
│           │                                                │
│  ┌────────▼──────────────────────────┐                    │
│  │    MySQL Database                 │                    │
│  │  (Primary-Replica Setup)          │                    │
│  │  ┌──────────────────────────────┐ │                    │
│  │  │ Primary: Read/Write          │ │                    │
│  │  └──────────────────────────────┘ │                    │
│  │  ┌──────────────────────────────┐ │                    │
│  │  │ Replica 1: Read Only         │ │                    │
│  │  └──────────────────────────────┘ │                    │
│  │  ┌──────────────────────────────┐ │                    │
│  │  │ Replica 2: Read Only         │ │                    │
│  │  └──────────────────────────────┘ │                    │
│  └────────┬──────────────────────────┘                    │
│           │                                                │
│  ┌────────▼──────────────────────────┐                    │
│  │   External Services               │                    │
│  │  - Gmail SMTP                     │                    │
│  │  - Monitoring & Logging           │                    │
│  │  - Backup Services                │                    │
│  └───────────────────────────────────┘                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 9. SCALABILITY CONSIDERATIONS

### Horizontal Scaling
- Multiple Express.js instances behind load balancer
- Database read replicas for query distribution
- Stateless server design for easy scaling

### Vertical Scaling
- Optimize database queries with proper indexing
- Implement caching strategies (Redis)
- Compress API responses

### Performance Optimization
- Database query optimization
- API response caching
- Frontend bundle optimization
- CDN for static assets

---

## 10. DISASTER RECOVERY & BACKUP

```
Daily Backup Schedule:
- Database backups: Every 6 hours
- Application code: Continuous (Git)
- Configuration files: Weekly

Recovery Time Objectives (RTO):
- Critical systems: < 1 hour
- Non-critical: < 4 hours

Recovery Point Objectives (RPO):
- Database: 1 hour
- Application: 30 minutes
```

---

## 11. API COMMUNICATION FLOW

```
Frontend (React)
        │
        ├─ Voice Input
        │       │
        │       ▼
        ├─ Web Speech API → Text Command
        │
        ├─ HTTP Request (with JWT)
        │       │
        │       ▼
        └─→ Backend (Express.js)
                │
                ├─ JWT Verification Middleware
                │
                ├─ Route Handler
                │
                ├─ Controller Logic
                │
                ├─ Database Query (MySQL)
                │
                ├─ Response Formatting
                │
                ▼
        ←─ HTTP Response (JSON)
        │
        ├─ Frontend State Update
        │
        ├─ Text-to-Speech Synthesis
        │
        ▼
    Audio Output to User
```

---

This comprehensive architecture ensures VoiceMail Assist is scalable, secure, and accessible for all users.
