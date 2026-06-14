/**
 * Profile Page - User settings and preferences
 */

import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { FaUser, FaMicrophone, FaLock, FaCheckCircle, FaExclamationTriangle, FaVolumeUp, FaLanguage } from 'react-icons/fa';
import { userAPI } from '../utils/api';
import voiceService from '../services/voiceService';
import VoiceButton from '../components/VoiceButton';

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState({
    first_name: '',
    last_name: '',
    email: ''
  });
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: ''
  });
  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [voice, setVoice] = useState({
    speech_speed: 1,
    speech_pitch: 1,
    language: 'en-US'
  });
  const [testMessage, setTestMessage] = useState('Welcome to VoiceMail Assist. This is a voice test.');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await userAPI.getCurrentUser();
        const userData = response.data;
        setProfile(userData);
        setFormData({
          first_name: userData.first_name || '',
          last_name: userData.last_name || ''
        });
        
        // Load voice settings
        const voiceSettings = voiceService.getSettings();
        setVoice(voiceSettings);
      } catch (err) {
        console.error('Error fetching profile:', err);
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswords(prev => ({ ...prev, [name]: value }));
  };

  const handleVoiceChange = (e) => {
    const { name, value } = e.target;
    const newVoice = { ...voice, [name]: name === 'language' ? value : parseFloat(value) };
    setVoice(newVoice);
    voiceService.updateSettings(newVoice);
  };

  const applyPreset = (preset) => {
    let newVoice = { ...voice };
    
    switch (preset) {
      case 'slow':
        newVoice.speech_speed = 0.7;
        break;
      case 'normal':
        newVoice.speech_speed = 1;
        break;
      case 'fast':
        newVoice.speech_speed = 1.5;
        break;
      default:
        break;
    }
    
    setVoice(newVoice);
    voiceService.updateSettings(newVoice);
  };

  const testVoice = async () => {
    try {
      setIsSpeaking(true);
      await voiceService.speak(testMessage, null, () => setIsSpeaking(false));
    } catch (err) {
      console.error('Error testing voice:', err);
      setError('Failed to play test voice');
      setIsSpeaking(false);
    }
  };

  const stopTestVoice = () => {
    voiceService.stopSpeaking();
    setIsSpeaking(false);
  };

  const saveProfile = async () => {
    try {
      setSaving(true);
      setError(null);
      setMessage(null);

      await userAPI.updateProfile(formData);

      setProfile(prev => ({ ...prev, ...formData }));
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    try {
      if (!passwords.current_password || !passwords.new_password || !passwords.confirm_password) {
        setError('All password fields are required');
        return;
      }
      if (passwords.new_password !== passwords.confirm_password) {
        setError('New passwords do not match');
        return;
      }

      setSaving(true);
      setError(null);
      setMessage(null);

      await userAPI.changePassword({
        current_password: passwords.current_password,
        new_password: passwords.new_password
      });

      setPasswords({ current_password: '', new_password: '', confirm_password: '' });
      setMessage('Password changed successfully!');
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center py-12">
          <div className="spinner"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <FaUser className="text-primary-600" />
            Profile Settings
          </h1>
          <p className="text-gray-600">Manage your account and preferences</p>
        </div>

        {error && (
          <div className="alert alert-error flex items-center gap-2">
            <FaExclamationTriangle />
            <p>{error}</p>
          </div>
        )}

        {message && (
          <div className="alert alert-success flex items-center gap-2">
            <FaCheckCircle />
            <p>{message}</p>
          </div>
        )}

        {/* Tabs */}
        <div className="card">
          <div className="tabs border-b border-gray-200 px-6 -mx-6 mb-0">
            <button
              onClick={() => setActiveTab('profile')}
              className={`tab-button flex items-center gap-2 ${activeTab === 'profile' ? 'active' : ''}`}
            >
              <FaUser /> Profile
            </button>
            <button
              onClick={() => setActiveTab('voice')}
              className={`tab-button flex items-center gap-2 ${activeTab === 'voice' ? 'active' : ''}`}
            >
              <FaMicrophone /> Voice Settings
            </button>
            <button
              onClick={() => setActiveTab('security')}
              className={`tab-button flex items-center gap-2 ${activeTab === 'security' ? 'active' : ''}`}
            >
              <FaLock /> Security
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'profile' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
                <div className="form-group">
                  <label className="form-label">First Name</label>
                  <input
                    type="text"
                    className="input"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleProfileChange}
                    placeholder="John"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Last Name</label>
                  <input
                    type="text"
                    className="input"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleProfileChange}
                    placeholder="Doe"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="input" value={profile.email} disabled />
                </div>
                <button
                  className="btn btn-primary"
                  onClick={saveProfile}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}

            {activeTab === 'voice' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FaMicrophone className="text-primary-600" />
                  Voice Controls
                </h3>

                {/* Voice Support Check */}
                {voiceService.isSupported() ? (
                  <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-lg flex items-start gap-3">
                    <FaCheckCircle className="text-emerald-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-emerald-900">Voice Recognition Supported</p>
                      <p className="text-sm text-emerald-800">Your browser supports voice input and output features</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg flex items-start gap-3">
                    <FaExclamationTriangle className="text-amber-600 mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-amber-900">Limited Voice Support</p>
                      <p className="text-sm text-amber-800">Some voice features may not work in your browser</p>
                    </div>
                  </div>
                )}

                {/* Speech Speed */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="form-label flex items-center gap-2 mb-0">
                      <FaVolumeUp className="text-primary-600" />
                      Speech Speed
                    </label>
                    <span className="text-sm font-semibold text-primary-600">
                      {voice.speech_speed.toFixed(1)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                    name="speech_speed"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={voice.speech_speed}
                    onChange={handleVoiceChange}
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Slower (0.5x)</span>
                    <span>Normal (1.0x)</span>
                    <span>Faster (2.0x)</span>
                  </div>

                  {/* Speed Presets */}
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => applyPreset('slow')}
                      className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                        Math.abs(voice.speech_speed - 0.7) < 0.05
                          ? 'bg-primary-600 text-white shadow-lg'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Slow
                    </button>
                    <button
                      onClick={() => applyPreset('normal')}
                      className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                        Math.abs(voice.speech_speed - 1) < 0.05
                          ? 'bg-primary-600 text-white shadow-lg'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Normal
                    </button>
                    <button
                      onClick={() => applyPreset('fast')}
                      className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                        Math.abs(voice.speech_speed - 1.5) < 0.05
                          ? 'bg-primary-600 text-white shadow-lg'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Fast
                    </button>
                  </div>
                </div>

                {/* Speech Pitch */}
                <div className="space-y-3 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <label className="form-label flex items-center gap-2 mb-0">
                      Speech Pitch
                    </label>
                    <span className="text-sm font-semibold text-primary-600">
                      {voice.speech_pitch.toFixed(1)}x
                    </span>
                  </div>
                  <input
                    type="range"
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                    name="speech_pitch"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={voice.speech_pitch}
                    onChange={handleVoiceChange}
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Lower (0.5x)</span>
                    <span>Normal (1.0x)</span>
                    <span>Higher (2.0x)</span>
                  </div>
                </div>

                {/* Language Selection */}
                <div className="space-y-3 pt-4 border-t border-gray-200">
                  <label className="form-label flex items-center gap-2">
                    <FaLanguage className="text-primary-600" />
                    Language
                  </label>
                  <select
                    name="language"
                    value={voice.language}
                    onChange={handleVoiceChange}
                    className="input"
                  >
                    <option value="en-US">English (US)</option>
                    <option value="en-GB">English (UK)</option>
                    <option value="es-ES">Spanish</option>
                    <option value="fr-FR">French</option>
                    <option value="de-DE">German</option>
                    <option value="it-IT">Italian</option>
                    <option value="ja-JP">Japanese</option>
                    <option value="zh-CN">Chinese (Simplified)</option>
                  </select>
                </div>

                {/* Test Voice */}
                <div className="space-y-3 pt-4 border-t border-gray-200">
                  <label className="form-label">Test Voice Preview</label>
                  <textarea
                    className="input resize-none"
                    rows="3"
                    value={testMessage}
                    onChange={(e) => setTestMessage(e.target.value)}
                    placeholder="Enter text to hear spoken aloud..."
                  />
                  
                  <div className="flex gap-2">
                    <button
                      onClick={testVoice}
                      disabled={isSpeaking}
                      className="btn btn-primary flex items-center gap-2 flex-1"
                    >
                      <FaVolumeUp /> {isSpeaking ? 'Speaking...' : 'Play Test'}
                    </button>
                    {isSpeaking && (
                      <button
                        onClick={stopTestVoice}
                        className="btn btn-outline"
                      >
                        Stop
                      </button>
                    )}
                    <VoiceButton 
                      onTranscript={(text) => setTestMessage(text)}
                    />
                  </div>

                  <p className="text-xs text-gray-500">
                    Click "Play Test" to hear your voice settings, or use the microphone button to add voice input to the test message.
                  </p>
                </div>

                {/* Info Box */}
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                  <p className="text-sm text-blue-900">
                    💡 <strong>Tip:</strong> Voice settings are saved automatically and will be applied across the app. 
                    Test your preferences before using voice features regularly.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Security Settings</h3>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input
                    type="password"
                    className="input"
                    name="current_password"
                    value={passwords.current_password}
                    onChange={handlePasswordChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    className="input"
                    name="new_password"
                    value={passwords.new_password}
                    onChange={handlePasswordChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input
                    type="password"
                    className="input"
                    name="confirm_password"
                    value={passwords.confirm_password}
                    onChange={handlePasswordChange}
                  />
                </div>
                <button
                  className="btn btn-primary"
                  onClick={changePassword}
                  disabled={saving}
                >
                  {saving ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProfilePage;
