/**
 * Voice Command Handler - Process voice commands and navigate app
 */

import voiceService from './voiceService';

class VoiceCommandHandler {
  constructor(navigationCallback) {
    this.navigationCallback = navigationCallback;
    this.commands = {
      // Navigation commands
      'go to inbox': () => this.navigationCallback('/inbox'),
      'inbox': () => this.navigationCallback('/inbox'),
      'go to contacts': () => this.navigationCallback('/contacts'),
      'contacts': () => this.navigationCallback('/contacts'),
      'go to profile': () => this.navigationCallback('/profile'),
      'profile': () => this.navigationCallback('/profile'),
      'go to help': () => this.navigationCallback('/help'),
      'help': () => this.navigationCallback('/help'),
      'go to dashboard': () => this.navigationCallback('/dashboard'),
      'dashboard': () => this.navigationCallback('/dashboard'),
      
      // Email commands
      'compose email': () => this.triggerCommand('compose'),
      'compose': () => this.triggerCommand('compose'),
      'new email': () => this.triggerCommand('compose'),
      'read email': () => this.triggerCommand('read'),
      'read emails': () => this.triggerCommand('read'),
      'read inbox': () => this.triggerCommand('read'),
      'search emails': () => this.triggerCommand('search'),
      'search': () => this.triggerCommand('search'),
      
      // Contact commands
      'add contact': () => this.triggerCommand('add-contact'),
      'view contacts': () => this.navigationCallback('/contacts'),
      
      // Settings commands
      'open settings': () => this.navigationCallback('/profile'),
      'settings': () => this.navigationCallback('/profile'),
      'voice settings': () => this.triggerCommand('voice-settings'),
      
      // Utility commands
      'help me': () => this.triggerCommand('voice-help'),
      'repeat': () => this.triggerCommand('repeat'),
      'go back': () => this.triggerCommand('back'),
      'back': () => this.triggerCommand('back'),
    };

    this.commandCallbacks = {};
  }

  /**
   * Register a command callback
   * @param {string} command - Command name
   * @param {Function} callback - Callback function
   */
  registerCallback(command, callback) {
    this.commandCallbacks[command] = callback;
  }

  /**
   * Process voice input and execute matching command
   * @param {string} input - Voice input text
   * @returns {Object} Result with command name and matched status
   */
  processCommand(input) {
    const lowerInput = input.toLowerCase().trim();
    
    // Try exact match
    if (this.commands[lowerInput]) {
      this.commands[lowerInput]();
      return { matched: true, command: lowerInput };
    }

    // Try partial matches
    for (const [command, handler] of Object.entries(this.commands)) {
      if (lowerInput.includes(command)) {
        handler();
        return { matched: true, command };
      }
    }

    return { matched: false, input: lowerInput };
  }

  /**
   * Trigger internal command
   * @param {string} command - Command type
   */
  triggerCommand(command) {
    if (this.commandCallbacks[command]) {
      this.commandCallbacks[command]();
    }
  }

  /**
   * Get list of available commands
   * @returns {Array}
   */
  getAvailableCommands() {
    return Object.keys(this.commands);
  }

  /**
   * Start voice command listening
   * @returns {Promise}
   */
  async startListening() {
    try {
      const result = await voiceService.startListening(
        (interim) => console.log('Interim:', interim),
        (final) => {
          console.log('Command received:', final);
          const result = this.processCommand(final);
          
          if (!result.matched) {
            voiceService.speak(`Sorry, I didn't understand "${final}". Please try again.`);
          }
        }
      );
      return result;
    } catch (error) {
      console.error('Error listening to voice command:', error);
      voiceService.speak('Sorry, there was an error listening. Please try again.');
      throw error;
    }
  }

  /**
   * Stop listening
   */
  stopListening() {
    voiceService.stopListening();
  }
}

export default VoiceCommandHandler;
