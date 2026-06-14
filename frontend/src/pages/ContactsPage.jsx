/**
 * Contacts Page - Manage contacts
 */

import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { FaUsers, FaPlus, FaExclamationTriangle } from 'react-icons/fa';
import { contactAPI } from '../utils/api';

const ContactsPage = () => {
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        setLoading(true);
        const response = await contactAPI.getContacts();
        const contactsData = Array.isArray(response.data) ? response.data : (response.data?.contacts || []);
        setContacts(contactsData);
        setFilteredContacts(contactsData);
        setError(null);
      } catch (err) {
        console.error('Error fetching contacts:', err);
        setError(err.response?.data?.message || 'Failed to load contacts');
      } finally {
        setLoading(false);
      }
    };

    fetchContacts();
  }, []);

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    
    if (!Array.isArray(contacts)) {
      setFilteredContacts([]);
      return;
    }

    if (term === '') {
      setFilteredContacts(contacts);
    } else {
      setFilteredContacts(
        contacts.filter(contact =>
          contact.name?.toLowerCase().includes(term) ||
          contact.email?.toLowerCase().includes(term) ||
          contact.phone?.includes(term)
        )
      );
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <FaUsers className="text-primary-600" />
              Contacts
            </h1>
            <p className="text-gray-600">Manage your email contacts</p>
          </div>
          <button className="btn btn-primary flex items-center gap-2">
            <FaPlus /> Add Contact
          </button>
        </div>

        {/* Contacts List */}
        <div className="card">
          <div className="card-header">
            <input
              type="text"
              placeholder="Search contacts..."
              className="input w-full"
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <div className="card-body">
            {loading && (
              <div className="flex justify-center py-12">
                <div className="spinner"></div>
              </div>
            )}
            
            {error && (
              <div className="alert alert-warning flex items-center gap-2">
                <FaExclamationTriangle />
                <p>{error}</p>
              </div>
            )}
            
            {!loading && !error && filteredContacts.length === 0 && (
              <p className="text-center text-gray-500 py-8">
                {contacts.length === 0 ? 'No contacts yet' : 'No matching contacts'}
              </p>
            )}
            
            {!loading && filteredContacts.length > 0 && (
              <div className="space-y-3">
                {filteredContacts.map((contact) => (
                  <div
                    key={contact.contact_id}
                    className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors border-b last:border-b-0"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                        <span className="text-white font-semibold text-sm">{contact.name?.[0]?.toUpperCase() || 'C'}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{contact.name || 'Unknown Contact'}</p>
                        <p className="text-sm text-gray-500">{contact.email || contact.phone || 'No contact info'}</p>
                      </div>
                    </div>
                    <button className="text-gray-400 hover:text-gray-600">⋮</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ContactsPage;
