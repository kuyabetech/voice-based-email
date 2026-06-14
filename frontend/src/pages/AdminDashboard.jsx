/**
 * Admin Dashboard - Admin controls and monitoring
 */

import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import axios from 'axios';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        // Fetch stats
        try {
          const statsResponse = await axios.get('http://localhost:5000/api/v1/admin/stats', {
            headers
          });
          setStats(statsResponse.data || {});
        } catch (statsErr) {
          console.error('Error fetching stats:', statsErr);
        } finally {
          setLoadingStats(false);
        }

        // Fetch users
        try {
          const usersResponse = await axios.get('http://localhost:5000/api/v1/admin/users', {
            headers
          });
          setUsers(usersResponse.data || []);
        } catch (usersErr) {
          console.error('Error fetching users:', usersErr);
        } finally {
          setLoadingUsers(false);
        }
      } catch (err) {
        console.error('Error fetching admin data:', err);
        setError(err.response?.data?.message || 'Failed to load admin data');
      }
    };

    fetchData();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return 'now';
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">System overview and management</p>
        </div>

        {error && (
          <div className="alert alert-warning flex items-center gap-2">
            <FaExclamationTriangle />
            <p>{error}</p>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {loadingStats ? (
            <div className="col-span-full flex justify-center py-8">
              <div className="spinner"></div>
            </div>
          ) : (
            <>
              <div className="card">
                <p className="text-sm font-medium text-gray-600 mb-2">Total Users</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.total_users || 0}</p>
              </div>
              <div className="card">
                <p className="text-sm font-medium text-gray-600 mb-2">Active Sessions</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.active_sessions || 0}</p>
              </div>
              <div className="card">
                <p className="text-sm font-medium text-gray-600 mb-2">Emails Sent</p>
                <p className="text-3xl font-bold text-gray-900">{stats?.emails_sent || 0}</p>
              </div>
              <div className="card">
                <p className="text-sm font-medium text-gray-600 mb-2">System Health</p>
                <p className="text-3xl font-bold text-green-600 flex items-center gap-2">
                  <FaCheckCircle /> Good
                </p>
              </div>
            </>
          )}
        </div>

        {/* User Management */}
        <div className="card">
          <div className="card-header">
            <h2 className="text-lg font-semibold text-gray-900">Recent Users</h2>
          </div>
          <div className="card-body">
            {loadingUsers ? (
              <div className="flex justify-center py-8">
                <div className="spinner"></div>
              </div>
            ) : users.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No users found</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.user_id}>
                        <td>{user.full_name || 'Unknown'}</td>
                        <td>{user.email}</td>
                        <td>
                          <span className={`badge badge-${
                            user.is_suspended ? 'red' : 'green'
                          }`}>
                            {user.is_suspended ? 'Suspended' : 'Active'}
                          </span>
                        </td>
                        <td>{formatDate(user.created_at)}</td>
                        <td>
                          <button className="text-primary-600 hover:text-primary-700">Edit</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
