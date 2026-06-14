/**
 * Compose Modal Component - Reusable email composition
 */

import React, { useState, useEffect } from 'react';
import { FaTimes, FaPaperclip, FaCheckCircle, FaVolumeUp } from 'react-icons/fa';
import VoiceButton from './VoiceButton';
import voiceService from '../services/voiceService';

const ComposeModal = ({ isOpen, onClose, onSend, existingData = null }) => {
  const MAX_LENGTH = 5000;
  
  const [composing, setComposing] = useState({
    to: '',
    subject: '',
    body: ''
  });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [waitingForConfirmation, setWaitingForConfirmation] = useState(false);

  useEffect(() => {
    if (existingData) {
      setComposing(existingData);
    }
  }, [existingData]);

  // Welcome message when modal opens
  useEffect(() => {
    if (isOpen && !existingData) {
      voiceService.speak('Compose email. Please enter recipient email address.');
    }
  }, [isOpen, existingData]);

  // Auto-save draft
  useEffect(() => {
    localStorage.setItem('emailDraft', JSON.stringify(composing));
  }, [composing]);

  // Helper: Convert voice email (e.g., "samaila at gmail dot com" -> "samaila@gmail.com")
  const convertVoiceToEmail = (text) => {
    return text
      .toLowerCase()
      .replace(/\s+at\s+/g, '@')
      .replace(/\s+dot\s+/g, '.')
      .replace(/\s+/g, '');
  };

  // Helper: Strong email validation
  const isValidEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/;
    return emailRegex.test(email);
  };

  // Helper: Read email summary aloud
  const readEmailSummary = () => {
    const subject = composing.subject || 'No subject';
    const message = `Recipient ${composing.to}. Subject ${subject}. Message ${composing.body}`;
    voiceService.speak(message);
    console.log('📖 Reading email:', message);
  };

  // Helper: Process voice commands
  const processVoiceCommand = (command) => {
    const cmd = command.toLowerCase().trim();
    console.log('🎤 Voice command detected:', cmd);

    if (cmd.includes('send')) {
      voiceService.speak('Reading email before sending');
      readEmailSummary();
      setTimeout(() => {
        voiceService.speak('Say yes to send, or no to cancel');
        setWaitingForConfirmation(true);
      }, 500);
      return true;
    }

    if (cmd.includes('cancel') || cmd.includes('close')) {
      voiceService.speak('Closing compose');
      onClose();
      return true;
    }

    if (cmd.includes('clear')) {
      voiceService.speak('Clearing all fields');
      setComposing({ to: '', subject: '', body: '' });
      localStorage.removeItem('emailDraft');
      return true;
    }

    if (cmd.includes('read')) {
      readEmailSummary();
      return true;
    }

    return false;
  };

  const handleChange = (field, value) => {
    console.log(`📝 Field "${field}" changed to:`, value);
    if (field === 'body' && value.length > MAX_LENGTH) {
      return; // Prevent exceeding max length
    }
    setComposing(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleVoiceInput = (field, transcript) => {
    console.log(`🎤 Voice input for "${field}":`, transcript);
    
    if (!transcript || transcript.trim() === '') {
      console.warn('⚠️ Empty transcript');
      voiceService.speak('No text recognized. Please try again');
      return;
    }

    const text = transcript.trim();

    // Check for voice commands first
    if (field === 'body' && processVoiceCommand(text)) {
      return;
    }

    if (field === 'to') {
      // Convert voice email format (e.g., "samaila at gmail dot com")
      const email = convertVoiceToEmail(text);
      console.log('📧 Converted email:', email);

      if (isValidEmail(email)) {
        setComposing(prev => {
          const updated = { ...prev, to: email };
          console.log('📧 Composing state updated to:', updated);
          return updated;
        });
        setError(null);
        voiceService.speak(`Recipient set to ${email}`);
      } else {
        console.warn('❌ Invalid email:', email);
        setError('Invalid email address. Please speak it like: samaila at gmail dot com');
        voiceService.speak('Please speak a valid email address, like samaila at gmail dot com');
      }
    } else if (field === 'subject') {
      console.log('📌 Setting subject to:', text);
      setComposing(prev => {
        const updated = { ...prev, subject: text };
        console.log('📌 Subject updated:', updated);
        return updated;
      });
      setError(null);
      voiceService.speak(`Subject set`);
    } else if (field === 'body') {
      console.log('📨 Setting body, current:', composing.body, 'new text:', text);
      setComposing(prev => {
        const newBody = prev.body ? `${prev.body} ${text}` : text;
        const updated = { ...prev, body: newBody.substring(0, MAX_LENGTH) };
        console.log('📨 Body updated:', updated);
        return updated;
      });
      setError(null);
      voiceService.speak('Message updated');
    }
  };

  // Keyboard shortcuts
  const handleKeyDown = (e) => {
    // Ctrl+Enter or Cmd+Enter to send
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
    // Escape to close
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  const handleSend = async () => {
    // Prevent duplicate sends
    if (sending) {
      console.warn('⚠️ Already sending, ignoring duplicate send request');
      return;
    }

    // If waiting for voice confirmation, don't send yet
    if (waitingForConfirmation) {
      return;
    }

    // Trim values
    const to = composing.to.trim();
    const body = composing.body.trim();

    // Debug logging
    console.log('📧 Send Email Debug:', {
      to: `"${to}"`,
      body: `"${body.substring(0, 50)}..."`,
      toLength: to.length,
      bodyLength: body.length,
      fullComposing: composing
    });

    // Validate recipient
    if (!to) {
      const msg = 'Please enter a recipient email address';
      setError(msg);
      console.warn('❌', msg);
      voiceService.speak('Recipient email is required');
      return;
    }

    // Validate email format
    if (!isValidEmail(to)) {
      const msg = 'Please enter a valid email address (e.g., example@email.com)';
      setError(msg);
      console.warn('❌', msg, 'Value:', to);
      voiceService.speak('Invalid email address');
      return;
    }

    // Validate body
    if (!body) {
      const msg = 'Please enter a message body';
      setError(msg);
      console.warn('❌', msg);
      voiceService.speak('Message body is required');
      return;
    }

    setSending(true);
    try {
      console.log('📤 Sending email to:', to);
      await onSend({
        ...composing,
        to: to,
        body: body
      });
      console.log('✅ Email sent successfully');
      setSuccess(true);
      setComposing({ to: '', subject: '', body: '' });
      localStorage.removeItem('emailDraft'); // Clear draft after successful send
      voiceService.speak('Email sent successfully');
      setTimeout(() => onClose(), 1500);
    } catch (err) {
      console.error('❌ Send error:', err);
      setError(err.message || 'Failed to send email');
      voiceService.speak('Failed to send email');
    } finally {
      setSending(false);
      setWaitingForConfirmation(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">Compose Email</h2>
          <button
            onClick={onClose}
            disabled={sending}
            className="text-gray-400 hover:text-gray-600 p-2 rounded hover:bg-gray-100"
            aria-label="Close"
          >
            <FaTimes className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Success Message */}
          {success && (
            <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg flex items-center gap-2">
              <FaCheckCircle className="text-emerald-600" />
              <p className="text-emerald-900 font-medium">Email sent successfully!</p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 p-3 rounded-lg">
              <p className="text-red-900 text-sm">{error}</p>
            </div>
          )}

          {/* To Field */}
          <div className="form-group">
            <div className="flex items-center justify-between mb-2">
              <label className="form-label font-semibold text-gray-700">
                To: <span className="text-red-500">*</span>
              </label>
              <VoiceButton
                onTranscript={(text) => handleVoiceInput('to', text)}
                className="hover:scale-110"
              />
            </div>
            <input
              type="email"
              className={`input w-full px-4 py-2 border rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500 ${
                composing.to ? 'border-green-300 bg-green-50' : 'border-gray-300'
              }`}
              placeholder="recipient@example.com or say: name at gmail dot com"
              value={composing.to}
              onChange={(e) => handleChange('to', e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={sending || waitingForConfirmation}
            />
            <p className="text-xs text-gray-500 mt-1">
              {composing.to ? '✓ Recipient entered' : 'Use voice button or type email address'}
            </p>
          </div>

          {/* Subject Field */}
          <div className="form-group">
            <div className="flex items-center justify-between mb-2">
              <label className="form-label font-semibold text-gray-700">Subject:</label>
              <VoiceButton
                onTranscript={(text) => handleVoiceInput('subject', text)}
                className="hover:scale-110"
              />
            </div>
            <input
              type="text"
              className="input w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
              placeholder="Email subject (optional)"
              value={composing.subject}
              onChange={(e) => handleChange('subject', e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={sending || waitingForConfirmation}
            />
          </div>

          {/* Body Field */}
          <div className="form-group">
            <div className="flex items-center justify-between mb-2">
              <label className="form-label font-semibold text-gray-700">
                Message: <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <VoiceButton
                  onTranscript={(text) => handleVoiceInput('body', text)}
                  className="hover:scale-110"
                />
                <button
                  onClick={readEmailSummary}
                  className="p-2 hover:bg-gray-100 rounded transition-colors"
                  title="Read email aloud"
                  aria-label="Read email"
                >
                  <FaVolumeUp className="w-5 h-5 text-blue-600" />
                </button>
              </div>
            </div>
            <textarea
              className={`input w-full px-4 py-2 border rounded-lg focus:border-primary-500 focus:ring-1 focus:ring-primary-500 resize-none ${
                composing.body ? 'border-green-300 bg-green-50' : 'border-gray-300'
              }`}
              rows="6"
              placeholder="Type your message here... or use the voice button to add text"
              value={composing.body}
              onChange={(e) => handleChange('body', e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={MAX_LENGTH}
              disabled={sending || waitingForConfirmation}
            />
            <div className="flex justify-between items-center mt-1">
              <p className="text-xs text-gray-500">
                {composing.body.length} / {MAX_LENGTH} characters • {composing.body ? '✓ Message entered' : 'Required field'}
              </p>
              {composing.body.length > 4500 && (
                <p className="text-xs text-yellow-600 font-semibold">
                  ⚠️ Approaching character limit
                </p>
              )}
            </div>
          </div>

          {/* Character Count & Attachments */}
          <div className="flex items-center justify-between text-xs text-gray-500 bg-gray-50 p-3 rounded">
            <div className="flex items-center gap-4">
              <span>Message: {composing.body.length} / {MAX_LENGTH} chars</span>
              <span className="flex items-center gap-1 opacity-50">
                <FaPaperclip /> Attachments: Coming soon
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t p-4">
          {/* Keyboard shortcuts hint */}
          <p className="text-xs text-gray-500 mb-3">
            💡 Ctrl+Enter to send • Esc to close • Say "send" to confirm
          </p>

          {/* Voice confirmation waiting */}
          {waitingForConfirmation && (
            <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg mb-3 flex items-center gap-2">
              <p className="text-blue-900 text-sm">
                🎤 Listening... Say "yes" to confirm or "no" to cancel
              </p>
              <VoiceButton
                onTranscript={(text) => {
                  const cmd = text.toLowerCase().trim();
                  if (cmd.includes('yes')) {
                    setWaitingForConfirmation(false);
                    handleSend();
                  } else if (cmd.includes('no')) {
                    voiceService.speak('Send cancelled');
                    setWaitingForConfirmation(false);
                  }
                }}
                className="hover:scale-110"
              />
            </div>
          )}

          <div className="flex gap-2 justify-end">
            <button
              onClick={onClose}
              disabled={sending}
              className="btn btn-outline px-6 py-2 rounded-lg font-medium transition-all hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              onClick={readEmailSummary}
              disabled={!composing.to || !composing.body || sending}
              className="btn btn-secondary px-6 py-2 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              title="Read email before sending"
            >
              📖 Read
            </button>
            <button
              onClick={handleSend}
              disabled={sending || !composing.to || !composing.body || waitingForConfirmation}
              className="btn btn-primary px-8 py-2 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? 'Sending...' : '✉️ Send Email'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComposeModal;
