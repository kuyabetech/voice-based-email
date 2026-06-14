/**
 * Voice Processing Utilities
 * Handles speech recognition and synthesis
 */

/**
 * Initialize speech recognition
 */
export function initializeVoiceRecognition(onResult, onError) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    console.error('Speech Recognition not supported');
    onError('Speech Recognition not supported in this browser');
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.lang = localStorage.getItem('language') === 'Hausa' ? 'ha-NG' : 'en-US';

  recognition.onstart = () => {
    console.log('Voice recognition started...');
  };

  recognition.onresult = (event) => {
    let interimTranscript = '';
    let finalTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;

      if (event.results[i].isFinal) {
        finalTranscript += transcript + ' ';
      } else {
        interimTranscript += transcript;
      }
    }

    onResult({
      final: finalTranscript || interimTranscript,
      interim: interimTranscript,
      isFinal: finalTranscript.length > 0,
      confidence: event.results[event.results.length - 1][0].confidence
    });
  };

  recognition.onerror = (event) => {
    console.error('Speech Recognition error:', event.error);
    onError(`Speech Recognition error: ${event.error}`);
  };

  recognition.onend = () => {
    console.log('Voice recognition ended');
  };

  return recognition;
}

/**
 * Speak text using speech synthesis
 */
export function speakText(text, options = {}) {
  const synth = window.speechSynthesis;

  if (!synth) {
    console.error('Speech Synthesis not supported');
    return;
  }

  // Cancel any ongoing speech
  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  // Set language
  const language = localStorage.getItem('language') === 'Hausa' ? 'ha-NG' : 'en-US';
  utterance.lang = language;

  // Get voice settings from localStorage
  const voiceSpeed = parseFloat(localStorage.getItem('voice_speed')) || 1.0;
  const voicePitch = parseFloat(localStorage.getItem('voice_pitch')) || 1.0;

  utterance.rate = voiceSpeed;
  utterance.pitch = voicePitch;
  utterance.volume = 1.0;

  // Callbacks
  utterance.onstart = options.onStart || (() => {});
  utterance.onend = options.onEnd || (() => {});
  utterance.onerror = options.onError || ((error) => console.error('Speech error:', error));

  synth.speak(utterance);
}

/**
 * Stop speech synthesis
 */
export function stopSpeech() {
  const synth = window.speechSynthesis;
  if (synth) {
    synth.cancel();
  }
}

/**
 * Check if browser supports Speech Recognition
 */
export function supportsVoiceRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  return !!SpeechRecognition;
}

/**
 * Check if browser supports Speech Synthesis
 */
export function supportsSpeechSynthesis() {
  return !!window.speechSynthesis;
}

/**
 * Get available voices
 */
export function getAvailableVoices() {
  const synth = window.speechSynthesis;
  if (!synth) return [];

  return synth.getVoices();
}

/**
 * Format voice command
 */
export function formatVoiceCommand(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, '');
}

/**
 * Check if voice command is recognized
 */
export function isCommandRecognized(text) {
  const commands = [
    'open inbox',
    'compose email',
    'read latest',
    'send email',
    'delete email',
    'reply',
    'forward',
    'open contacts',
    'add contact',
    'search emails',
    'read unread',
    'logout',
    'help'
  ];

  return commands.some(cmd =>
    text.toLowerCase().includes(cmd)
  );
}

export default {
  initializeVoiceRecognition,
  speakText,
  stopSpeech,
  supportsVoiceRecognition,
  supportsSpeechSynthesis,
  getAvailableVoices,
  formatVoiceCommand,
  isCommandRecognized
};
