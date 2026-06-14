/**
 * Professional Dashboard Page
 */

import React, { useState, useEffect } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { FaEnvelope, FaUsers, FaMicrophone, FaHdd, FaPen, FaCog } from 'react-icons/fa';
import { emailAPI, contactAPI } from '../utils/api';

const DashboardPage = () => {
  const { user } = useAuthContext();
  const [stats, setStats] = useState([
    { label: 'Unread Emails', value: '0', icon: FaEnvelope, color: 'primary' },
    { label: 'Contacts', value: '0', icon: FaUsers, color: 'emerald' },
    { label: 'Voice Commands', value: '0', icon: FaMicrophone, color: 'violet' },
    { label: 'Storage Used', value: '0 B', icon: FaHdd, color: 'amber' },
  ]);
  const [recentEmails, setRecentEmails] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch inbox emails
        try {
          const emailsResponse = await emailAPI.getInbox();
          const emails = Array.isArray(emailsResponse.data) ? emailsResponse.data : [];
          setRecentEmails(emails.slice(0, 3));

          // Update stats with real data
          const unreadCount = emails.filter(e => !e.is_read).length;
          setStats(prevStats => [
            { ...prevStats[0], value: unreadCount.toString() },
            ...prevStats.slice(1)
          ]);
        } catch (err) {
          console.error('Error fetching emails:', err);
        }

        // Fetch contacts count
        try {
          const contactsResponse = await contactAPI.getContacts();
          const contacts = Array.isArray(contactsResponse.data) ? contactsResponse.data : [];
          setStats(prevStats => [
            prevStats[0],
            { ...prevStats[1], value: (contacts.length || 0).toString() },
            ...prevStats.slice(2)
          ]);
        } catch (err) {
          console.error('Error fetching contacts:', err);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const quickActions = [
    { 
      title: 'Compose Email', 
      description: 'Start a new email',
      icon: FaPen,
      link: '/inbox',
      color: 'from-primary-500 to-primary-600'
    },
    { 
      title: 'View Contacts', 
      description: 'Manage your contacts',
      icon: FaUsers,
      link: '/contacts',
      color: 'from-emerald-500 to-emerald-600'
    },
    { 
      title: 'Settings', 
      description: 'Configure preferences',
      icon: FaCog,
      link: '/profile',
      color: 'from-violet-500 to-violet-600'
    },
    { 
      title: 'Voice Help', 
      description: 'Learn voice control',
      icon: FaMicrophone,
      link: '/help',
      color: 'from-amber-500 to-amber-600'
    },
  ];

  return (
    <Layout>
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-secondary-900 mb-2">
          Welcome back, {user?.first_name}! 👋
        </h1>
        <p className="text-secondary-600">
          Here's what's happening with your emails today
        </p>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-secondary-600 mb-2">{stat.label}</p>
                  <p className="text-3xl font-bold text-secondary-900">{stat.value}</p>
                </div>
                <div className="text-3xl text-primary-600">
                  <Icon className="w-8 h-8" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-secondary-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Link
                key={index}
                to={action.link}
                className={`bg-gradient-to-br ${action.color} rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105 cursor-pointer group`}
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                  <Icon className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-semibold mb-1">{action.title}</h3>
                <p className="text-sm opacity-90">{action.description}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Emails */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Recent Emails</h3>
          </div>
          <div className="card-body space-y-3">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="spinner"></div>
              </div>
            ) : recentEmails.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No emails yet</p>
            ) : (
              recentEmails.map((email) => (
                <div key={email.email_id} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex-shrink-0 flex items-center justify-center">
                    <span className="text-white font-semibold text-xs">{email.from_address?.[0]?.toUpperCase() || 'E'}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{email.from_address || 'Unknown'}</p>
                    <p className="text-sm text-gray-600 truncate">{email.subject || '(No subject)'}</p>
                    <p className="text-xs text-gray-400 mt-1">{email.received_at ? new Date(email.received_at).toLocaleDateString() : 'Unknown date'}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Getting Started */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">Getting Started</h3>
          </div>
          <div className="card-body space-y-3">
            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
              <input type="checkbox" className="mt-1" />
              <div>
                <p className="font-medium text-blue-900">Setup your profile</p>
                <p className="text-sm text-blue-700">Add your profile picture and personal details</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
              <input type="checkbox" className="mt-1" />
              <div>
                <p className="font-medium text-green-900">Add contacts</p>
                <p className="text-sm text-green-700">Import or add your frequently emailed contacts</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-purple-50 rounded-lg">
              <input type="checkbox" className="mt-1" />
              <div>
                <p className="font-medium text-purple-900">Learn voice commands</p>
                <p className="text-sm text-purple-700">Discover how to use voice for email management</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DashboardPage;
