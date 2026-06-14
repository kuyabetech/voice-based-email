/**
 * Voice Button Component - Compact voice control button
 */

import React, { useState } from 'react';
import { FaMicrophone } from 'react-icons/fa';
import voiceService from '../services/voiceService';

const VoiceButton = ({ onTranscript, onListeningChange, className = '' }) => {
  const [isListening, setIsListening] = useState(false);
  const isSupported = voiceService.isSupported();

  const toggleListening = async () => {
    if (!isSupported) return;

    if (isListening) {
      voiceService.stopListening();
      setIsListening(false);
      if (onListeningChange) onListeningChange(false);
    } else {
      try {
        setIsListening(true);
        if (onListeningChange) onListeningChange(true);

        await voiceService.startListening(
          (interim) => {
            if (onTranscript) onTranscript(interim);
          },
          (final) => {
            setIsListening(false);
            if (onListeningChange) onListeningChange(false);
            if (onTranscript) onTranscript(final);
          }
        );
      } catch (error) {
        console.error('Voice input error:', error);
        setIsListening(false);
        if (onListeningChange) onListeningChange(false);
      }
    }
  };

  if (!isSupported) return null;

  return (
    <button
      onClick={toggleListening}
      className={`inline-flex items-center justify-center p-2 rounded-lg transition-all ${
        isListening
          ? 'bg-red-100 text-red-600 animate-pulse'
          : 'bg-primary-100 text-primary-600 hover:bg-primary-200'
      } ${className}`}
      title={isListening ? 'Listening... Click to stop' : 'Click to start voice input'}
    >
      <FaMicrophone className="w-5 h-5" />
    </button>
  );
};

export default VoiceButton;
