/**
 * Professional Navigation Bar Component
 */

import React, { useState } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { FaQuestionCircle, FaBell, FaChevronDown, FaSignOutAlt, FaCog } from 'react-icons/fa';
import VoiceButton from './VoiceButton';
import voiceService from '../services/voiceService';

const Navbar = () => {
  const { user, logout } = useAuthContext();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-secondary-200 shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-lg flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-lg">V</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-secondary-900">VoiceMail Assist</h1>
              <p className="text-xs text-secondary-500">Voice-Based Email</p>
            </div>
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Voice Control Button */}
            {voiceService.isSupported() && (
              <VoiceButton 
                onTranscript={(text) => console.log('Voice:', text)}
                className="hover:scale-110"
              />
            )}

            {/* Help Button */}
            <button
              aria-label="Help"
              className="btn btn-ghost btn-icon"
              title="Help"
            >
              <FaQuestionCircle className="w-5 h-5" />
            </button>

            {/* Notifications */}
            <button
              aria-label="Notifications"
              className="btn btn-ghost btn-icon relative"
              title="Notifications"
            >
              <FaBell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary-50 transition-colors focus-visible"
                aria-label="User menu"
                aria-expanded={isDropdownOpen}
              >
                <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-md">
                  {user?.first_name?.[0]?.toUpperCase()}
                </div>
                <span className="hidden sm:inline text-sm font-medium text-secondary-700">
                  {user?.first_name}
                </span>
                <FaChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Dropdown Menu */}
              {isDropdownOpen && (
                <div className="dropdown-menu right-0 left-auto">
                  <Link to="/profile" className="dropdown-item flex items-center gap-2">
                    <FaCog className="w-4 h-4" /> Settings
                  </Link>
                  <div className="divider m-0"></div>
                  <button
                    onClick={() => {
                      logout();
                      setIsDropdownOpen(false);
                    }}
                    className="dropdown-item w-full text-left text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <FaSignOutAlt className="w-4 h-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
