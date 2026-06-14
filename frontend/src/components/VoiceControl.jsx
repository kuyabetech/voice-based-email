/**
 * Voice Control Component - Voice input/output UI
 */

import React, { useState, useEffect } from 'react';
import { FaMicrophone, FaVolumeUp, FaTimes } from 'react-icons/fa';
import voiceService from '../services/voiceService';

const VoiceControl = ({ onCommand, compact = false }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported(voiceService.isSupported());
  }, []);

  const startListening = async () => {
    if (!supported) return;

    try {
      setIsListening(true);
      setTranscript('');

      const result = await voiceService.startListening(
        (interim) => setTranscript(interim),
        (final) => {
          setTranscript(final);
          setIsListening(false);
          if (onCommand) onCommand(final);
        }
      );
    } catch (error) {
      console.error('Error starting voice input:', error);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    voiceService.stopListening();
    setIsListening(false);
  };

  const speakText = async (text) => {
    try {
      setIsSpeaking(true);
      await voiceService.speak(text, null, () => setIsSpeaking(false));
    } catch (error) {
      console.error('Error speaking:', error);
      setIsSpeaking(false);
    }
  };

  if (!supported) return null;

  if (compact) {
    return (
      <button
        onClick={isListening ? stopListening : startListening}
        className={`p-2 rounded-lg transition-all ${
          isListening
            ? 'bg-red-100 text-red-600 animate-pulse'
            : 'bg-primary-100 text-primary-600 hover:bg-primary-200'
        }`}
        title={isListening ? 'Listening...' : 'Click to speak'}
      >
        <FaMicrophone className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 bg-white rounded-lg shadow-lg p-4 max-w-xs">
      {/* Voice Input Control */}
      <div className="mb-4">
        <h3 className="font-semibold text-gray-900 mb-3">Voice Control</h3>

        <button
          onClick={isListening ? stopListening : startListening}
          className={`w-full py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
            isListening
              ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse'
              : 'bg-primary-500 text-white hover:bg-primary-600'
          }`}
        >
          <FaMicrophone /> {isListening ? 'Stop Listening' : 'Start Listening'}
        </button>

        {transcript && (
          <div className="mt-3 p-3 bg-gray-100 rounded text-sm text-gray-700">
            <p className="font-medium mb-1">You said:</p>
            <p className="italic">"{transcript}"</p>
          </div>
        )}
      </div>

      {/* Voice Output Control */}
      <div className="border-t pt-4">
        <div className="flex items-center gap-2 mb-3">
          <FaVolumeUp className="text-primary-600" />
          <span className="font-semibold text-gray-900">Text-to-Speech</span>
        </div>

        <input
          type="text"
          placeholder="Enter text to speak..."
          onKeyPress={(e) => {
            if (e.key === 'Enter' && e.target.value) {
              speakText(e.target.value);
              e.target.value = '';
            }
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm mb-2"
        />

        <button
          onClick={() => speakText('Voice control is active')}
          disabled={isSpeaking}
          className="w-full py-2 bg-emerald-500 text-white rounded hover:bg-emerald-600 disabled:bg-gray-400 transition-colors text-sm font-medium"
        >
          {isSpeaking ? 'Speaking...' : 'Test Voice'}
        </button>
      </div>

      {/* Close Button */}
      <button
        onClick={() => {
          stopListening();
          voiceService.stopSpeaking();
        }}
        className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
      >
        <FaTimes />
      </button>
    </div>
  );
};

export default VoiceControl;
