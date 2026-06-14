/**
 * React Hook for Voice Recognition
 */

import { useEffect, useState, useCallback } from 'react';
import { initializeVoiceRecognition } from '../utils/voice';

export function useVoice() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState(null);
  const [recognition, setRecognition] = useState(null);
  const [confidence, setConfidence] = useState(0);

  useEffect(() => {
    const rec = initializeVoiceRecognition(
      ({ final, interim, confidence }) => {
        setTranscript(final);
        setInterimTranscript(interim);
        setConfidence(confidence);
      },
      (err) => {
        setError(err);
        setIsListening(false);
      }
    );

    setRecognition(rec);

    return () => {
      if (rec) {
        rec.abort();
      }
    };
  }, []);

  const startListening = useCallback(() => {
    if (!recognition) return;

    setError(null);
    setTranscript('');
    setInterimTranscript('');
    setIsListening(true);

    try {
      recognition.start();
    } catch (err) {
      console.error('Error starting recognition:', err);
    }
  }, [recognition]);

  const stopListening = useCallback(() => {
    if (!recognition) return;

    try {
      recognition.stop();
    } catch (err) {
      console.error('Error stopping recognition:', err);
    }

    setIsListening(false);
  }, [recognition]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    setError(null);
  }, []);

  return {
    transcript,
    interimTranscript,
    isListening,
    error,
    confidence,
    startListening,
    stopListening,
    resetTranscript,
    browserSupportsSpeechRecognition: !!recognition
  };
}

export default useVoice;
