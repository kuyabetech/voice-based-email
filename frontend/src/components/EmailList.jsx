/**
 * Email List Component - Reusable email list with filtering and pagination
 */

import React from 'react';
import { FaPaperclip } from 'react-icons/fa';

const EmailList = ({ emails, selectedEmail, onSelectEmail, isLoading, searchTerm }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) return 'now';
    if (hours < 24) return `${hours}h ago`;
    
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    if (days < 30) return `${Math.floor(days / 7)}w ago`;
    
    return date.toLocaleDateString();
  };

  const getInitials = (email) => {
    if (!email) return 'E';
    const parts = email.split('@')[0].split('.');
    return parts.map(p => p[0]).join('').toUpperCase().substring(0, 2);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="spinner"></div>
      </div>
    );
  }

  if (emails.length === 0) {
    return (
      <p className="text-center text-gray-500 py-12">
        {searchTerm ? '🔍 No matching emails' : '📭 No emails in your inbox'}
      </p>
    );
  }

  return (
    <div className="space-y-1">
      {emails.map((email) => (
        <div
          key={email.email_id}
          onClick={() => onSelectEmail(email)}
          className={`flex items-center gap-4 p-4 rounded-lg cursor-pointer transition-all border-b last:border-b-0 group ${
            email.is_read
              ? 'bg-white hover:bg-gray-50'
              : 'bg-blue-50 hover:bg-blue-100 font-semibold'
          } ${
            selectedEmail?.email_id === email.email_id
              ? 'bg-primary-50 border-l-4 border-l-primary-600'
              : ''
          }`}
        >
          {/* Avatar */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex-shrink-0 flex items-center justify-center">
            <span className="text-white font-semibold text-sm">
              {getInitials(email.from_address)}
            </span>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Sender and Date */}
            <div className="flex items-center justify-between gap-2 mb-1">
              <p className={`font-semibold truncate ${
                email.is_read ? 'text-gray-700' : 'text-gray-900'
              }`}>
                {email.from_address || 'Unknown Sender'}
              </p>
              <span className={`text-xs flex-shrink-0 ${
                email.is_read ? 'text-gray-400' : 'text-gray-600 font-medium'
              }`}>
                {formatDate(email.received_at)}
              </span>
            </div>

            {/* Subject and Indicators */}
            <div className="flex items-center gap-2 mb-1">
              {email.is_starred && <span className="text-yellow-500">⭐</span>}
              {email.has_attachments && <FaPaperclip className="text-primary-600 w-3 h-3" />}
              <p className={`text-sm truncate ${
                email.is_read ? 'text-gray-600' : 'text-gray-900'
              }`}>
                {email.subject || '(No subject)'}
              </p>
            </div>

            {/* Preview */}
            <p className="text-xs text-gray-500 truncate">
              {email.body?.substring(0, 100) || 'No preview available'}
            </p>
          </div>

          {/* Unread Indicator */}
          {!email.is_read && (
            <div className="w-2 h-2 bg-primary-600 rounded-full flex-shrink-0"></div>
          )}
        </div>
      ))}
    </div>
  );
};

export default EmailList;
