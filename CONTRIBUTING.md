# CONTRIBUTING GUIDE
# VoiceMail Assist - Development Standards & Guidelines

## Welcome Contributors!

VoiceMail Assist welcomes contributions from developers, designers, and accessibility experts. This guide explains our development standards and workflow.

---

## Code Style Guide

### JavaScript/Node.js

**Naming Conventions**:
```javascript
// Constants: UPPER_SNAKE_CASE
const MAX_CONNECTIONS = 10;
const DEFAULT_TIMEOUT = 5000;

// Functions: camelCase
function calculateEmailStats() {}
const getUserEmail = () => {};

// Classes: PascalCase
class EmailService {}
class UserController {}

// Variables: camelCase
let userEmail;
const isAuthenticated = true;
```

**Function Documentation**:
```javascript
/**
 * Send email via SMTP
 * @param {object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.html - Email body (HTML)
 * @returns {Promise<object>} Success response
 * @throws {Error} If email sending fails
 */
async function sendEmail(options) {}
```

**Error Handling**:
```javascript
// Good: Specific error handling
try {
  await database.query(sql);
} catch (error) {
  logger.error('Database error:', error);
  throw new DatabaseError('Query failed', error);
}

// Bad: Generic error handling
try {
  await database.query(sql);
} catch (error) {
  console.log('Error');
}
```

### React/JSX

**Component Naming**:
```jsx
// File: UserProfile.jsx
function UserProfile({ userId }) {}

// File: useUserData.js
function useUserData(userId) {}

// File: emailUtils.js
export function formatEmailAddress(email) {}
```

**Component Structure**:
```jsx
import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

/**
 * User Profile Component
 * Displays and manages user profile information
 */
function UserProfile() {
  // State
  const [isEditing, setIsEditing] = useState(false);
  
  // Context/Hooks
  const { user } = useAuth();
  
  // Event handlers
  const handleEdit = () => setIsEditing(true);
  
  // Render
  return (
    <div className="user-profile">
      {/* JSX */}
    </div>
  );
}

export default UserProfile;
```

**Accessibility in Components**:
```jsx
// Good: Accessible button
<button
  type="button"
  onClick={handleClick}
  aria-label="Delete email"
  className="accessible-button"
>
  Delete
</button>

// Good: Accessible form
<label htmlFor="email" className="block mb-2">
  Email Address
</label>
<input
  id="email"
  type="email"
  aria-label="Email address"
  className="accessible-input"
/>
```

---

## Git Workflow

### Branch Naming

```
feature/feature-name          # New features
bugfix/bug-description        # Bug fixes
docs/documentation-update     # Documentation
refactor/refactoring-name     # Code refactoring
test/test-description         # Tests
```

### Commit Messages

```
Format: [TYPE] Brief description

Types:
- feat: New feature
- fix: Bug fix
- docs: Documentation
- style: Code style
- refactor: Code refactoring
- test: Tests
- chore: Build/dependencies

Examples:
- feat: Add email search functionality
- fix: Correct JWT token expiry
- docs: Update API documentation
- refactor: Optimize database queries
```

### Pull Request Process

1. Fork repository
2. Create feature branch: `git checkout -b feature/new-feature`
3. Make changes following code style
4. Commit: `git commit -m "feat: Add new feature"`
5. Push: `git push origin feature/new-feature`
6. Create Pull Request
7. Address review comments
8. Merge when approved

---

## Testing Standards

### Unit Testing

```javascript
// Backend: Jest/Mocha
describe('AuthController', () => {
  it('should register new user', async () => {
    const user = await authController.register(userData);
    expect(user.email).toBe(userData.email);
  });

  it('should hash password correctly', () => {
    const hashed = passwordUtil.hashPassword('password123');
    expect(hashed).not.toBe('password123');
  });
});
```

```javascript
// Frontend: Jest/React Testing Library
import { render, screen } from '@testing-library/react';
import LoginPage from './LoginPage';

describe('LoginPage', () => {
  it('should render login form', () => {
    render(<LoginPage />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('should handle form submission', () => {
    render(<LoginPage />);
    const submitButton = screen.getByRole('button', { name: /login/i });
    expect(submitButton).toBeInTheDocument();
  });
});
```

### Test Coverage Requirements

- Backend: Minimum 80% coverage
- Frontend: Minimum 75% coverage
- Critical paths: 100% coverage
- All new features must include tests

---

## Accessibility Standards

### WCAG 2.1 Level AA Compliance

**Checklist**:
- [ ] All images have alt text
- [ ] All buttons/links have descriptive labels
- [ ] Form inputs have associated labels
- [ ] Color contrast ratio ≥ 4.5:1
- [ ] Keyboard navigation support
- [ ] No time limits on interactions
- [ ] Animations can be disabled
- [ ] Focus indicators visible

**Implementation**:
```jsx
// Good: Accessible component
<button
  onClick={handleDelete}
  aria-label="Delete email"
  className="focus-visible"
>
  <TrashIcon alt="Delete" />
</button>

// Bad: Not accessible
<button onClick={handleDelete}>
  <TrashIcon />
</button>
```

### Screen Reader Support

```jsx
// Use semantic HTML
<section aria-label="Email list">
  <article aria-label="Email from John">
    {/* Email content */}
  </article>
</section>

// Use ARIA when needed
<div
  role="status"
  aria-live="polite"
  aria-label="Email status"
>
  Email sent successfully
</div>
```

---

## Security Best Practices

### Code Review Checklist

- [ ] No hardcoded secrets
- [ ] Input validation implemented
- [ ] SQL injection prevention
- [ ] XSS protection enabled
- [ ] CSRF tokens used
- [ ] Password hashing (bcrypt)
- [ ] JWT tokens validated
- [ ] Rate limiting applied

### Security in Code

```javascript
// Good: Input validation
function sendEmail(to, subject, body) {
  if (!to || !to.includes('@')) {
    throw new Error('Invalid email');
  }
  if (!subject || subject.length < 1) {
    throw new Error('Subject required');
  }
  // Process email
}

// Bad: No validation
function sendEmail(to, subject, body) {
  // Process directly
}
```

```javascript
// Good: Parameterized queries
const result = await db.query(
  'SELECT * FROM users WHERE email = ?',
  [userEmail]
);

// Bad: String concatenation (SQL injection risk)
const result = await db.query(
  `SELECT * FROM users WHERE email = '${userEmail}'`
);
```

---

## Documentation Standards

### Code Comments

```javascript
// Good: Explains WHY, not WHAT
// User might have stale token after 24 hours
if (tokenExpired) {
  const newToken = generateRefreshToken();
}

// Bad: Restates code
// Check if token is expired
if (tokenExpired) {
  // Generate new token
  const newToken = generateRefreshToken();
}
```

### API Documentation

```javascript
/**
 * POST /api/v1/emails/send
 * Send email to recipient
 *
 * @route POST /emails/send
 * @param {string} to - Recipient email (required)
 * @param {string} subject - Email subject (required)
 * @param {string} body - Email body (required)
 * @returns {object} Success message with messageId
 * @error 400 - Invalid email format
 * @error 401 - Unauthorized
 * @error 500 - Server error
 */
```

---

## Performance Guidelines

### Backend Optimization

```javascript
// Good: Use indexing for frequent queries
// Database: CREATE INDEX idx_user_email ON users(email);

// Good: Connection pooling
const pool = mysql.createPool({
  connectionLimit: 10,
  host: 'localhost',
  database: 'voicemail'
});

// Bad: Creating new connection per query
const conn = await mysql.createConnection();
```

### Frontend Optimization

```javascript
// Good: Use React.memo for pure components
const EmailItem = React.memo(({ email, onSelect }) => {
  return <div onClick={() => onSelect(email)}>{email.subject}</div>;
});

// Good: Lazy load routes
const InboxPage = React.lazy(() => import('./pages/InboxPage'));

// Good: Use useCallback to prevent unnecessary re-renders
const handleClick = useCallback(() => {
  deleteEmail(emailId);
}, [emailId]);
```

---

## Release Process

### Version Numbering

Format: `MAJOR.MINOR.PATCH`

- **MAJOR**: Breaking changes
- **MINOR**: New features (backward compatible)
- **PATCH**: Bug fixes

Examples:
- v1.0.0 - Initial release
- v1.1.0 - Add voice shortcuts feature
- v1.1.1 - Fix email parsing bug

### Release Checklist

- [ ] All tests passing
- [ ] Documentation updated
- [ ] CHANGELOG updated
- [ ] Version number bumped
- [ ] Security audit completed
- [ ] Performance tested
- [ ] Accessibility verified
- [ ] Release notes written

---

## Communication

### Getting Help

- **Questions**: GitHub Discussions
- **Bug Reports**: GitHub Issues
- **Security Issues**: security@voicemailassist.com
- **Feature Requests**: GitHub Issues

### Issue Template

```
## Description
Brief description of issue

## Steps to Reproduce
1. Step one
2. Step two
3. Step three

## Expected Behavior
What should happen

## Actual Behavior
What actually happens

## Screenshots
If applicable

## Environment
- OS: Windows/macOS/Linux
- Browser: Chrome/Firefox/Safari
- Version: v1.0.0
```

---

## License

All contributions are licensed under MIT License. By contributing, you agree to license your contribution under the same terms.

---

## Code of Conduct

### Our Pledge
- Welcoming environment for all
- Respectful and inclusive
- Zero tolerance for harassment
- Professional communication

### Enforcement
Violations will result in review and potential removal of contributions or access.

---

## Questions?

Don't hesitate to ask! Open a GitHub Discussion or email development@voicemailassist.com

---

**Contributing Guide Version**: 1.0
**Last Updated**: May 30, 2026
