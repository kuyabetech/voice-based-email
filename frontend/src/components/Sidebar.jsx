/**
 * Professional Sidebar Navigation Component
 */

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import { FaBars, FaTachometerAlt, FaEnvelope, FaUsers, FaUser, FaLock } from 'react-icons/fa';

const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuthContext();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: FaTachometerAlt },
    { path: '/inbox', label: 'Inbox', icon: FaEnvelope },
    { path: '/contacts', label: 'Contacts', icon: FaUsers },
    { path: '/profile', label: 'Profile', icon: FaUser },
  ];

  const adminMenuItems = [
    { path: '/admin', label: 'Admin Panel', icon: FaLock },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className={`${isCollapsed ? 'w-20' : 'w-64'} bg-gradient-to-b from-secondary-800 to-secondary-900 text-white transition-all duration-300 sticky top-16 h-screen overflow-y-auto shadow-lg`}>
      {/* Toggle Button */}
      <div className="p-4 flex justify-end">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="btn btn-icon hover:bg-secondary-700"
          aria-label="Toggle sidebar"
        >
          <FaBars className="w-5 h-5" />
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="px-4 py-6 space-y-2">
        <div className={`${isCollapsed ? 'hidden' : ''} text-xs font-bold text-secondary-400 uppercase tracking-wider mb-4`}>
          Main Menu
        </div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive(item.path)
                  ? 'bg-primary-600 text-white shadow-lg'
                  : 'text-secondary-300 hover:bg-secondary-700'
              }`}
              title={item.label}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span className="text-sm font-medium">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Admin Menu */}
      {user?.role === 'admin' && (
        <>
          <div className="border-t border-secondary-700 px-4 py-6 space-y-2">
            <div className={`${isCollapsed ? 'hidden' : ''} text-xs font-bold text-secondary-400 uppercase tracking-wider mb-4`}>
              Administration
            </div>
            {adminMenuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive(item.path)
                      ? 'bg-red-600 text-white shadow-lg'
                      : 'text-secondary-300 hover:bg-secondary-700'
                  }`}
                  title={item.label}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {!isCollapsed && <span className="text-sm font-medium">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </>
      )}

      {/* Footer Info */}
      {!isCollapsed && (
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-secondary-800 border-t border-secondary-700">
          <p className="text-xs text-secondary-400">
            Logged in as <br />
            <strong className="text-secondary-100 truncate">{user?.email}</strong>
          </p>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
