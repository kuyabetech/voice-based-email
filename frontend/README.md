# VoiceMail Assist Frontend

React-based accessible email interface for VoiceMail Assist - Voice-Based Email System for Visually Impaired Users

## Installation

```bash
npm install
```

## Development

```bash
npm start
```

Opens [http://localhost:3000](http://localhost:3000) in the browser.

## Build

```bash
npm run build
```

Builds the app for production to the `build` folder.

## Project Structure

```
frontend/
├── public/
│   ├── index.html
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── VoiceInput.jsx          # Voice recognition component
│   │   ├── VoiceOutput.jsx         # Text-to-speech component
│   │   ├── Navigation.jsx          # Main navigation
│   │   ├── Sidebar.jsx             # Sidebar menu
│   │   ├── EmailList.jsx           # Email list display
│   │   ├── EmailReader.jsx         # Email display/reading
│   │   ├── EmailComposer.jsx       # Email composition
│   │   ├── ContactList.jsx         # Contacts display
│   │   └── AccessibilityOptions.jsx # Accessibility settings
│   ├── pages/
│   │   ├── LoginPage.jsx           # Login page
│   │   ├── RegisterPage.jsx        # Registration page
│   │   ├── DashboardPage.jsx       # Main dashboard
│   │   ├── InboxPage.jsx           # Inbox view
│   │   ├── ContactsPage.jsx        # Contacts management
│   │   ├── ProfilePage.jsx         # User profile
│   │   ├── AdminDashboard.jsx      # Admin panel
│   │   └── NotFoundPage.jsx        # 404 page
│   ├── context/
│   │   ├── AuthContext.jsx         # Authentication context
│   │   ├── VoiceContext.jsx        # Voice control context
│   │   └── AppContext.jsx          # Global app state
│   ├── hooks/
│   │   ├── useVoice.js             # Voice recognition hook
│   │   ├── useAuth.js              # Authentication hook
│   │   └── useAPI.js               # API communication hook
│   ├── utils/
│   │   ├── api.js                  # API client
│   │   ├── voice.js                # Voice processing utilities
│   │   ├── storage.js              # Local storage utilities
│   │   └── constants.js            # App constants
│   ├── styles/
│   │   ├── index.css               # Global styles
│   │   └── tailwind.css            # Tailwind config
│   ├── App.jsx                     # Main App component
│   └── index.js                    # Entry point
├── .env.example                    # Environment variables template
└── package.json                    # npm package configuration
```

## Environment Variables

Create a `.env` file in the root:

```env
REACT_APP_API_URL=http://localhost:5000/api/v1
REACT_APP_FRONTEND_URL=http://localhost:3000
```

## Key Features

- ✓ Voice-controlled email interface
- ✓ Text-to-speech email reading
- ✓ Speech-to-text email composition
- ✓ Fully keyboard accessible
- ✓ Screen reader compatible
- ✓ High contrast mode
- ✓ Adjustable voice speed and pitch
- ✓ Voice command shortcuts
- ✓ Responsive design
- ✓ Dark/Light mode support

## Voice Commands

- "Open inbox" - Display inbox emails
- "Compose email" - Start new email
- "Send email" - Send composed email
- "Read latest" - Read newest email aloud
- "Delete email" - Delete current email
- "Open contacts" - Show contacts list
- "Help" - Display help information
- "Logout" - Exit application

## Accessibility Features

### Visual
- Large, clear buttons
- High contrast colors
- Dark/Light mode support
- Adjustable text size

### Audio
- Voice feedback for all actions
- Customizable speech rate and pitch
- Text-to-speech email reading
- Voice command confirmation

### Navigation
- Complete keyboard support
- ARIA labels on all components
- Skip navigation links
- Screen reader optimization

### Input
- Voice recognition support
- Voice command shortcuts
- Alternative text input
- Accessible form controls

## Testing

```bash
npm test
```

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**Note:** Web Speech API support varies by browser.

## API Integration

The frontend communicates with the backend via REST API.  
See [../docs/API_SPECIFICATION.md](../docs/API_SPECIFICATION.md) for details.

## State Management

Uses Zustand for global state management:
- Authentication state
- User preferences
- Voice settings
- Email data

## Styling

Built with Tailwind CSS:
- Utility-first approach
- Responsive design
- Accessibility-first
- Custom theme for accessibility

## Performance

- Code splitting
- Lazy loading
- Image optimization
- Caching strategies

## Support

For issues or questions, contact: support@voicemailassist.com

## License

MIT License - See LICENSE file for details
