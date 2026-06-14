/**
 * Inbox Page - Professional email management with voice integration
 * Features: Email list, search, filtering, sorting, pagination, compose, read aloud
 */

import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import EmailList from '../components/EmailList';
import ComposeModal from '../components/ComposeModal';
import EmailDetailsModal from '../components/EmailDetailsModal';
import { FaEnvelope, FaPlus, FaSearch, FaExclamationTriangle, FaCheckCircle, FaTimes } from 'react-icons/fa';
import { emailAPI } from '../utils/api';
import voiceService from '../services/voiceService';

const EMAILS_PER_PAGE = 15;
const SORT_OPTIONS = [
  { value: 'date', label: 'Newest First' },
  { value: 'date-asc', label: 'Oldest First' },
  { value: 'sender', label: 'Sender (A-Z)' },
  { value: 'unread', label: 'Unread First' },
  { value: 'starred', label: 'Starred First' }
];

const InboxPage = () => {
  // State: Email data
  const [emails, setEmails] = useState([]);
  const [filteredEmails, setFilteredEmails] = useState([]);
  
  // State: UI
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // State: Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date');
  
  // State: Pagination
  const [currentPage, setCurrentPage] = useState(1);
  
  // State: Modals
  const [showCompose, setShowCompose] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [replyData, setReplyData] = useState(null);

  // Fetch emails on mount
  useEffect(() => {
    fetchEmails();
  }, []);

  // Filter and sort emails when data or filters change
  useEffect(() => {
    setCurrentPage(1);
    
    if (emails.length === 0) {
      setFilteredEmails([]);
      return;
    }

    let filtered = emails.filter(email => {
      const term = searchTerm.toLowerCase();
      return (
        email.from_address.toLowerCase().includes(term) ||
        email.subject.toLowerCase().includes(term) ||
        (email.body && email.body.toLowerCase().includes(term))
      );
    });

    // Sort emails
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'date-asc':
          return new Date(a.created_at) - new Date(b.created_at);
        case 'sender':
          return a.from_address.localeCompare(b.from_address);
        case 'unread':
          return (b.is_read ? 1 : 0) - (a.is_read ? 1 : 0);
        case 'starred':
          return (b.is_starred ? 1 : 0) - (a.is_starred ? 1 : 0);
        case 'date':
        default:
          return new Date(b.created_at) - new Date(a.created_at);
      }
    });

    setFilteredEmails(sorted);
  }, [emails, searchTerm, sortBy]);

  /**
   * Fetch emails from API
   */
  const fetchEmails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await emailAPI.getInbox();
      const emailsData = Array.isArray(response.data) ? response.data : (response.data?.emails || []);
      setEmails(emailsData);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to load emails';
      setError(errorMsg);
      voiceService.speak('Failed to load emails');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Handle email actions
   */
  const handleMarkAsRead = useCallback(async (emailId, shouldRead) => {
    try {
      await emailAPI.markAsRead(emailId, shouldRead);
      setEmails(emails.map(e => 
        e.email_id === emailId ? { ...e, is_read: shouldRead } : e
      ));
      if (selectedEmail?.email_id === emailId) {
        setSelectedEmail({ ...selectedEmail, is_read: shouldRead });
      }
    } catch (err) {
      setError('Failed to update email');
    }
  }, [emails, selectedEmail]);

  const handleStarEmail = useCallback(async (emailId, shouldStar) => {
    try {
      await emailAPI.starEmail(emailId, shouldStar);
      setEmails(emails.map(e =>
        e.email_id === emailId ? { ...e, is_starred: shouldStar } : e
      ));
      if (selectedEmail?.email_id === emailId) {
        setSelectedEmail({ ...selectedEmail, is_starred: shouldStar });
      }
    } catch (err) {
      setError('Failed to star email');
    }
  }, [emails, selectedEmail]);

  const handleDeleteEmail = useCallback(async (emailId) => {
    if (!window.confirm('Are you sure you want to delete this email?')) return;
    
    try {
      await emailAPI.deleteEmail(emailId);
      setEmails(emails.filter(e => e.email_id !== emailId));
      setSelectedEmail(null);
      setSuccess('Email deleted');
      voiceService.speak('Email deleted');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Failed to delete email');
    }
  }, [emails]);

  const handleSendEmail = useCallback(async (composedEmail) => {
    try {
      // Backend expects 'recipient', not 'to' or 'to_address'
      const emailPayload = {
        recipient: composedEmail.to,
        subject: composedEmail.subject,
        body: composedEmail.body
      };
      console.log('📤 Sending email with payload:', emailPayload);
      await emailAPI.sendEmail(emailPayload);
      await fetchEmails();
      setShowCompose(false);
      setReplyData(null);
      setSuccess('Email sent successfully!');
      voiceService.speak('Email sent successfully');
      setTimeout(() => setSuccess(null), 4000);
    } catch (err) {
      console.error('❌ Full error object:', err);
      console.error('❌ Error response:', err.response);
      console.error('❌ Error response data:', err.response?.data);
      console.error('❌ Error message:', err.message);
      
      // Try to extract meaningful error message
      const errorMsg = 
        err.response?.data?.message || 
        err.response?.data?.error || 
        err.message || 
        'Failed to send email';
      
      throw new Error(errorMsg);
    }
  }, [fetchEmails]);

  const handleReplyClick = useCallback((email) => {
    setReplyData({
      to: email.from_address,
      subject: `Re: ${email.subject}`,
      body: ''
    });
    setSelectedEmail(null);
    setShowCompose(true);
  }, []);

  /**
   * Pagination
   */
  const totalPages = Math.ceil(filteredEmails.length / EMAILS_PER_PAGE);
  const startIdx = (currentPage - 1) * EMAILS_PER_PAGE;
  const paginatedEmails = filteredEmails.slice(startIdx, startIdx + EMAILS_PER_PAGE);

  /**
   * Dismiss error/success messages
   */
  const dismissError = () => setError(null);
  const dismissSuccess = () => setSuccess(null);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <FaEnvelope className="text-primary-600" />
              Inbox
            </h1>
            <p className="text-gray-600">
              {filteredEmails.length} email{filteredEmails.length !== 1 ? 's' : ''}
              {searchTerm && ` matching "${searchTerm}"`}
            </p>
          </div>
          <button
            onClick={() => {
              setShowCompose(true);
              setReplyData(null);
            }}
            className="btn btn-primary flex items-center gap-2 px-6 py-3 rounded-lg font-semibold shadow-md hover:shadow-lg transition-all"
          >
            <FaPlus /> Compose
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg flex items-start justify-between">
            <div className="flex items-start gap-3">
              <FaExclamationTriangle className="text-red-600 mt-1 flex-shrink-0" />
              <p className="text-red-900">{error}</p>
            </div>
            <button onClick={dismissError} className="text-red-400 hover:text-red-600">
              <FaTimes />
            </button>
          </div>
        )}

        {success && (
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-lg flex items-start justify-between">
            <div className="flex items-start gap-3">
              <FaCheckCircle className="text-emerald-600 mt-1 flex-shrink-0" />
              <p className="text-emerald-900">{success}</p>
            </div>
            <button onClick={dismissSuccess} className="text-emerald-400 hover:text-emerald-600">
              <FaTimes />
            </button>
          </div>
        )}

        {/* Search and Filter */}
        <div className="card">
          <div className="card-body space-y-4">
            <div className="flex gap-4 flex-col sm:flex-row">
              {/* Search */}
              <div className="flex-1 relative">
                <FaSearch className="absolute left-3 top-3.5 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search by sender, subject, or content..."
                  className="input w-full pl-10 border border-gray-300 rounded-lg px-4 py-2 focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Search emails"
                />
              </div>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input border border-gray-300 rounded-lg px-4 py-2 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 flex items-center gap-2"
                aria-label="Sort emails"
              >
                {SORT_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* Active Filters Info */}
            {searchTerm && (
              <div className="text-sm text-gray-600">
                🔍 Filtering {filteredEmails.length} email{filteredEmails.length !== 1 ? 's' : ''} with "{searchTerm}"
              </div>
            )}
          </div>
        </div>

        {/* Email List */}
        <div className="card">
          <div className="card-body">
            <EmailList
              emails={paginatedEmails}
              selectedEmail={selectedEmail}
              onSelectEmail={setSelectedEmail}
              isLoading={loading}
              searchTerm={searchTerm}
            />

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 pt-4 border-t flex justify-between items-center">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="btn btn-outline px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ← Previous
                </button>
                <span className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="btn btn-outline px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Help Info */}
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
          <p className="text-sm text-blue-900">
            💡 <strong>Tip:</strong> Use the voice buttons in the compose window to add text by speaking. 
            Click an email to read it aloud or manage it.
          </p>
        </div>
      </div>

      {/* Modals */}
      <ComposeModal
        isOpen={showCompose}
        onClose={() => {
          setShowCompose(false);
          setReplyData(null);
        }}
        onSend={handleSendEmail}
        existingData={replyData}
      />

      <EmailDetailsModal
        email={selectedEmail}
        isOpen={Boolean(selectedEmail)}
        onClose={() => setSelectedEmail(null)}
        onMarkRead={handleMarkAsRead}
        onStar={handleStarEmail}
        onDelete={handleDeleteEmail}
        onReply={handleReplyClick}
      />
    </Layout>
  );
};

export default InboxPage;
