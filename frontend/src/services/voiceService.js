/**
 * Voice Service - Web Speech API wrapper for speech recognition and synthesis
 */

class VoiceService {
  constructor() {
    // Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = SpeechRecognition ? new SpeechRecognition() : null;
    
    // Speech Synthesis
    this.synthesis = window.speechSynthesis;
    this.isListening = false;
    this.transcript = '';
    this.isSpeaking = false;
    
    // Promise handlers for recognition
    this.recognitionResolve = null;
    this.recognitionReject = null;
    
    // Voice settings
    this.settings = {
      speechRate: parseFloat(localStorage.getItem('speechRate')) || 1,
      speechPitch: parseFloat(localStorage.getItem('speechPitch')) || 1,
      language: localStorage.getItem('language') || 'en-US'
    };

    if (this.recognition) {
      this.setupRecognition();
    }
  }

  /**
   * Setup speech recognition event handlers
   */
  setupRecognition() {
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.language = this.settings.language;

    this.recognition.onstart = () => {
      this.isListening = true;
      this.transcript = '';
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };

    this.recognition.onerror = (event) => {
      // Don't log "interrupted" errors - they're expected when user stops listening
      if (event.error !== 'interrupted') {
        console.warn('Speech recognition error:', event.error);
      }
      
      this.isListening = false;
      
      // Only reject if there's a pending promise and it's a real error
      if (this.recognitionReject && event.error !== 'interrupted') {
        this.recognitionReject(new Error(event.error));
        this.recognitionReject = null;
      }
    };
  }

  /**
   * Start listening for voice input
   * @param {Function} onResult - Callback with interim results
   * @param {Function} onFinal - Callback with final result
   * @returns {Promise}
   */
  startListening(onResult, onFinal) {
    return new Promise((resolve, reject) => {
      if (!this.recognition) {
        reject(new Error('Speech Recognition not supported'));
        return;
      }

      // Prevent multiple simultaneous recognitions
      if (this.isListening) {
        reject(new Error('Already listening'));
        return;
      }

      // Store promise handlers for error event
      this.recognitionResolve = resolve;
      this.recognitionReject = reject;

      this.recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            this.transcript += transcript + ' ';
          } else {
            interim += transcript;
          }
        }
        
        // Call interim callback
        if (onResult) {
          onResult(interim || this.transcript);
        }

        // Call final callback when done
        if (event.results[event.results.length - 1].isFinal) {
          const finalTranscript = this.transcript.trim();
          
          if (onFinal) {
            onFinal(finalTranscript);
          }
          
          if (this.recognitionResolve) {
            this.recognitionResolve(finalTranscript);
            this.recognitionResolve = null;
            this.recognitionReject = null;
          }
        }
      };

      try {
        this.isListening = true;
        this.recognition.start();
      } catch (err) {
        this.isListening = false;
        reject(err);
      }
    });
  }

  /**
   * Stop listening for voice input
   */
  stopListening() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (err) {
        // Suppress errors on stop
        console.debug('Stop listening error:', err);
      }
      this.isListening = false;
      this.recognitionResolve = null;
      this.recognitionReject = null;
    }
  }

  /**
   * Speak text using Web Speech API
   * @param {string} text - Text to speak
   * @param {Function} onStart - Callback when speech starts
   * @param {Function} onEnd - Callback when speech ends
   * @returns {Promise}
   */
  speak(text, onStart, onEnd) {
    return new Promise((resolve, reject) => {
      if (!text) {
        reject(new Error('No text to speak'));
        return;
      }

      // Cancel any ongoing speech
      this.synthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = this.settings.speechRate;
      utterance.pitch = this.settings.speechPitch;
      utterance.language = this.settings.language;

      utterance.onstart = () => {
        this.isSpeaking = true;
        if (onStart) onStart();
      };

      utterance.onend = () => {
        this.isSpeaking = false;
        if (onEnd) onEnd();
        resolve();
      };

      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event.error);
        this.isSpeaking = false;
        reject(event.error);
      };

      this.synthesis.speak(utterance);
    });
  }

  /**
   * Stop speaking
   */
  stopSpeaking() {
    this.synthesis.cancel();
    this.isSpeaking = false;
  }

  /**
   * Update voice settings
   * @param {Object} newSettings - Settings object with speechRate, speechPitch, language
   */
  updateSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    localStorage.setItem('speechRate', this.settings.speechRate);
    localStorage.setItem('speechPitch', this.settings.speechPitch);
    localStorage.setItem('language', this.settings.language);
    
    if (this.recognition) {
      this.recognition.language = this.settings.language;
    }
  }

  /**
   * Get current voice settings
   * @returns {Object}
   */
  getSettings() {
    return { ...this.settings };
  }

  /**
   * Check if speech recognition is supported
   * @returns {boolean}
   */
  isSupported() {
    return !!this.recognition;
  }

  /**
   * Check if text-to-speech is supported
   * @returns {boolean}
   */
  isSynthesisSupported() {
    return !!this.synthesis;
  }

  /**
   * Get available voices
   * @returns {Array}
   */
  getVoices() {
    return this.synthesis.getVoices();
  }
}

// Export singleton instance
const voiceServiceInstance = new VoiceService();
export default voiceServiceInstance;
