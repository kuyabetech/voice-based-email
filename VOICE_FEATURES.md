# VoiceMail Assist - Voice Features Documentation

## Overview
VoiceMail Assist is a **voice-first email system** designed for visually impaired users. All features are accessible through voice commands and the app provides comprehensive text-to-speech output.

## Core Voice Features Implemented

### 1. **Voice Input (Speech Recognition)**
- **Web Speech API Integration**: Uses browser's native speech recognition
- **Real-time Transcription**: Shows interim results as user speaks
- **Natural Language Processing**: Understands varied phrasings of commands
- **Multiple Languages**: Supports language selection in voice settings

### 2. **Voice Output (Text-to-Speech)**
- **Automatic Email Reading**: Click volume icon to read emails aloud
- **Configurable Voice Settings**:
  - Speech Speed: 0.5x - 2.0x (adjustable in Profile → Voice Settings)
  - Speech Pitch: 0.5x - 2.0x (adjustable in Profile → Voice Settings)
  - Language Selection: Multiple language support
- **Inline Voice Button**: Add voice input to any text field

### 3. **Voice Commands**

#### Navigation Commands
```
"Go to inbox" / "Inbox" → Navigate to inbox
"Go to contacts" / "Contacts" → View contacts
"Go to profile" / "Profile" → Open profile settings
"Go to dashboard" / "Dashboard" → Return to main dashboard
"Go to help" / "Help" → Open help page
```

#### Email Commands
```
"Compose email" / "New email" → Start composing
"Read email" / "Read emails" → Read email aloud
"Search emails" / "Search" → Search emails
"Mark as read" / "Mark read" → Mark email as read
"Star email" / "Star" → Star/favorite an email
"Delete email" / "Delete" → Delete selected email
```

#### Contact Commands
```
"Add contact" / "New contact" → Add new contact
"View contacts" / "Show contacts" → Display contacts list
"Search contacts" / "Find contact" → Search for contact
```

#### Voice Settings
```
"Voice settings" / "Settings" → Open voice settings
"Increase speed" → Make voice faster
"Decrease speed" → Make voice slower
"Test voice" → Test voice output
```

#### Utility Commands
```
"Help me" / "Help" → Show voice help
"Go back" / "Back" → Navigate back
"Repeat" → Repeat last action
```

## UI Components

### VoiceButton Component
**File**: `src/components/VoiceButton.jsx`
- Compact microphone button for voice input
- Click to start listening, click again to stop
- Shows listening state with animated pulse
- Returns transcript to parent component

**Usage**:
```jsx
import VoiceButton from '../components/VoiceButton';

<VoiceButton 
  onTranscript={(text) => handleVoiceInput(text)}
  onListeningChange={(isListening) => setIsListening(isListening)}
/>
```

### VoiceControl Component
**File**: `src/components/VoiceControl.jsx`
- Floating widget with voice input/output controls
- Test text-to-speech functionality
- Compact mode for navbar integration
- Includes close button and full controls

**Usage**:
```jsx
import VoiceControl from '../components/VoiceControl';

<VoiceControl onCommand={handleCommand} compact={false} />
```

## Services

### Voice Service
**File**: `src/services/voiceService.js`

Main voice service singleton managing all voice operations.

**Key Methods**:
```javascript
// Start listening for voice input
startListening(onResult, onFinal) → Promise<string>

// Stop listening
stopListening() → void

// Speak text using TTS
speak(text, onStart, onEnd) → Promise

// Stop speaking
stopSpeaking() → void

// Update voice settings
updateSettings({speechRate, speechPitch, language}) → void

// Get current settings
getSettings() → {speechRate, speechPitch, language}

// Check browser support
isSupported() → boolean
isSynthesisSupported() → boolean

// Get available voices
getVoices() → Array
```

**Example**:
```javascript
import voiceService from '../services/voiceService';

// Speak text
await voiceService.speak("Email sent successfully");

// Listen for voice input
const result = await voiceService.startListening(
  (interim) => console.log('Interim:', interim),
  (final) => console.log('Final:', final)
);

// Update settings
voiceService.updateSettings({
  speechRate: 1.5,
  speechPitch: 1.0
});
```

### Voice Command Handler
**File**: `src/services/voiceCommandHandler.js`

Processes voice commands and executes corresponding actions.

**Key Methods**:
```javascript
// Process voice input and execute command
processCommand(input) → {matched, command}

// Register custom command callback
registerCallback(command, callback) → void

// Start listening for commands
startListening() → Promise

// Stop listening
stopListening() → void

// Get available commands list
getAvailableCommands() → Array<string>
```

**Example**:
```javascript
import VoiceCommandHandler from '../services/voiceCommandHandler';

const handler = new VoiceCommandHandler((path) => navigate(path));

// Register custom callback
handler.registerCallback('compose', () => {
  setShowCompose(true);
});

// Process command
const result = handler.processCommand("compose email");
```

## Integration Points

### 1. InboxPage - Email Composition
- **Voice buttons** next to each text field (To, Subject, Body)
- **Voice email reading**: Click volume icon to hear email aloud
- **Smart voice parsing**: Recognizes email addresses from voice input

### 2. HelpPage - Command Documentation
- **Categorized commands**: Navigation, Email, Contacts, Voice, Utility
- **Test voice features**: Built-in text-to-speech testing
- **Troubleshooting guide**: Solutions for common voice issues
- **Accessibility features list**: All features documented

### 3. Navbar - Global Voice Access
- **Compact voice button**: Quick access from any page
- **Always available**: Quick voice command activation

### 4. ProfilePage - Voice Settings
- **Speech speed adjustment**: 0.5x to 2.0x
- **Speech pitch adjustment**: 0.5x to 2.0x
- **Language selection**: Choose preferred language
- **Test button**: Verify voice settings before use

## Storage & Persistence

Voice settings are stored in localStorage:
- `speechRate` - User's preferred speech speed
- `speechPitch` - User's preferred speech pitch
- `language` - User's preferred language

Settings persist across sessions and are automatically loaded on app startup.

## Browser Compatibility

### Speech Recognition
- ✅ Chrome/Chromium (Full support)
- ✅ Firefox (Supported)
- ✅ Safari (Supported via webkit prefix)
- ✅ Edge (Full support)
- ⚠️ Opera (Partial support)

### Text-to-Speech
- ✅ Chrome/Chromium (Full support)
- ✅ Firefox (Full support)
- ✅ Safari (Full support)
- ✅ Edge (Full support)
- ✅ Opera (Full support)

## Accessibility Features

✅ **Voice Input**: All text fields accept voice input
✅ **Voice Output**: All emails can be read aloud
✅ **High Contrast**: Full high contrast mode support
✅ **Keyboard Navigation**: Complete keyboard support
✅ **Screen Reader**: Compatible with screen readers
✅ **Adjustable Settings**: Customizable speech speed/pitch
✅ **No Time Limits**: Users can take unlimited time with voice commands
✅ **Fallback Options**: All features work without voice

## Performance Considerations

1. **Lazy Loading**: Voice services only initialized when needed
2. **Error Handling**: Graceful fallbacks if voice not supported
3. **Memory Management**: Singleton pattern prevents multiple instances
4. **Request Throttling**: Voice commands debounced to prevent rapid-fire requests

## Future Enhancements

- [ ] Voice command customization
- [ ] Speaker recognition for authentication
- [ ] Advanced NLP for better command understanding
- [ ] Automated email reading of new messages
- [ ] Voice signature for email composition
- [ ] Keyboard shortcuts for voice control
- [ ] Voice feedback for all user actions
- [ ] Multi-language support expansion

## Testing Voice Features

1. **Browser Permissions**: Grant microphone access when prompted
2. **Test Voice Recognition**: Use Help page voice button
3. **Test Text-to-Speech**: Use Profile → Voice Settings → Test button
4. **Voice Commands**: Try navigation commands from any page
5. **Email Operations**: Compose and read emails using voice

## Troubleshooting

### Voice input not working?
- Check browser microphone permissions
- Ensure microphone is connected and enabled
- Try a supported browser
- Refresh the page

### Voice hard to understand?
- Speak more clearly and slowly
- Reduce background noise
- Move closer to microphone
- Check OS microphone settings

### Text-to-speech not working?
- Ensure speakers are connected and not muted
- Check browser volume settings
- Try a different browser
- Restart the application

## Code Examples

### Using Voice Input in Components
```jsx
import VoiceButton from '../components/VoiceButton';

function MyComponent() {
  const [text, setText] = useState('');

  return (
    <div className="flex gap-2">
      <input 
        value={text} 
        onChange={(e) => setText(e.target.value)}
      />
      <VoiceButton 
        onTranscript={(transcript) => setText(transcript)}
      />
    </div>
  );
}
```

### Using Voice Output
```jsx
import voiceService from '../services/voiceService';

function EmailViewer({ email }) {
  const readAloud = async () => {
    const text = `Email from ${email.from}. ${email.subject}. ${email.body}`;
    await voiceService.speak(text);
  };

  return <button onClick={readAloud}>Read Aloud</button>;
}
```

### Using Voice Commands
```jsx
import VoiceCommandHandler from '../services/voiceCommandHandler';
import { useNavigate } from 'react-router-dom';

function App() {
  const navigate = useNavigate();
  
  useEffect(() => {
    const handler = new VoiceCommandHandler((path) => navigate(path));
    handler.registerCallback('compose', () => {
      // Open compose modal
    });
  }, [navigate]);
}
```

---

**VoiceMail Assist** - Making email accessible to everyone through the power of voice! 🎤
