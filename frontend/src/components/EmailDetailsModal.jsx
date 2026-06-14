/**
 * Email Details Modal Component - Display and manage individual emails
 */

import React, { useState } from 'react';
import { FaTimes, FaStar, FaTrash, FaCheckCircle, FaVolumeUp, FaReply } from 'react-icons/fa';
import voiceService from '../services/voiceService';

const EmailDetailsModal = ({ email, isOpen, onClose, onMarkRead, onStar, onDelete, onReply }) => {
  const [isReading, setIsReading] = useState(false);

  if (!isOpen || !email) return null;

  const handleReadAloud = async () => {
    if (isReading) {
      voiceService.stopSpeaking();
      setIsReading(false);
      return;
    }

    setIsReading(true);
    const text = `Email from ${email.from_address}. Subject: ${email.subject}. ${email.body}`;
    
    try {
      await voiceService.speak(text, null, () => setIsReading(false));
    } catch (err) {
      console.error('Error reading email:', err);
      setIsReading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-start shadow-sm">
          <div className="flex-1 pr-4">
            <h2 className="text-xl font-bold text-gray-900 break-words">{email.subject || '(No subject)'}</h2>
            <p className="text-sm text-gray-600 mt-1">From: {email.from_address}</p>
            <p className="text-xs text-gray-500">{formatDate(email.received_at)}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-2 rounded hover:bg-gray-100 flex-shrink-0"
            aria-label="Close"
          >
            <FaTimes className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1">
          <div className="p-6 space-y-4">
            {/* Email Body */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{email.body}</p>
            </div>

            {/* Attachments Placeholder */}
            {email.has_attachments && (
              <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                <p className="text-sm font-semibold text-blue-900 mb-2">📎 This email has attachments</p>
                <p className="text-xs text-blue-800">Attachment management coming soon</p>
              </div>
            )}

            {/* Email Status */}
            <div className="flex flex-wrap gap-2 text-xs">
              <span className={`px-3 py-1 rounded-full ${email.is_read ? 'bg-gray-200 text-gray-700' : 'bg-blue-100 text-blue-700'}`}>
                {email.is_read ? '✓ Read' : '● Unread'}
              </span>
              {email.is_starred && (
                <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700">⭐ Starred</span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="sticky bottom-0 bg-gray-50 border-t p-4 flex gap-2 flex-wrap">
          <button
            onClick={handleReadAloud}
            className={`btn flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              isReading
                ? 'bg-emerald-600 text-white shadow-lg'
                : 'bg-white border border-gray-300 hover:bg-gray-100 text-gray-700'
            }`}
          >
            <FaVolumeUp /> {isReading ? 'Reading...' : 'Read Aloud'}
          </button>

          <button
            onClick={() => onMarkRead(!email.is_read)}
            className={`btn flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              email.is_read
                ? 'bg-white border border-gray-300 hover:bg-gray-100 text-gray-700'
                : 'bg-primary-600 text-white hover:bg-primary-700'
            }`}
          >
            <FaCheckCircle /> {email.is_read ? 'Mark Unread' : 'Mark Read'}
          </button>

          <button
            onClick={() => onStar(!email.is_starred)}
            className={`btn flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              email.is_starred
                ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                : 'bg-white border border-gray-300 hover:bg-gray-100 text-gray-700'
            }`}
          >
            <FaStar /> {email.is_starred ? 'Unstar' : 'Star'}
          </button>

          <button
            onClick={() => onReply(email)}
            className="btn flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 transition-all"
          >
            <FaReply /> Reply
          </button>

          <button
            onClick={() => onDelete(email.email_id)}
            className="btn ml-auto flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-all border border-red-200"
          >
            <FaTrash /> Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmailDetailsModal;
