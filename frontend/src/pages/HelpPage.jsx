/**
 * Help Page - Voice commands and documentation
 */

import React, { useState } from 'react';
import Layout from '../components/Layout';
import { FaBook, FaMicrophone, FaVolumeUp, FaQuestionCircle, FaCheckCircle } from 'react-icons/fa';
import VoiceButton from '../components/VoiceButton';
import voiceService from '../services/voiceService';

const HelpPage = () => {
  const [activeCategory, setActiveCategory] = useState('navigation');
  const [testSpeech, setTestSpeech] = useState('');

  const commandCategories = {
    navigation: {
      title: 'Navigation Commands',
      description: 'Navigate between different sections',
      commands: [
        { phrase: 'Go to inbox / Inbox', action: 'Navigate to inbox' },
        { phrase: 'Go to contacts / Contacts', action: 'View your contacts' },
        { phrase: 'Go to profile / Profile', action: 'Open profile settings' },
        { phrase: 'Go to dashboard / Dashboard', action: 'Return to main dashboard' },
        { phrase: 'Go to help / Help', action: 'Open this help page' },
      ]
    },
    email: {
      title: 'Email Commands',
      description: 'Manage your emails',
      commands: [
        { phrase: 'Compose email / New email', action: 'Start composing a new email' },
        { phrase: 'Read email / Read emails', action: 'Read the selected email aloud' },
        { phrase: 'Search emails / Search', action: 'Search for emails' },
        { phrase: 'Mark as read / Mark read', action: 'Mark email as read' },
        { phrase: 'Star email / Star', action: 'Star/favorite an email' },
        { phrase: 'Delete email / Delete', action: 'Delete the selected email' },
      ]
    },
    contacts: {
      title: 'Contact Commands',
      description: 'Manage your contacts',
      commands: [
        { phrase: 'Add contact / New contact', action: 'Add a new contact' },
        { phrase: 'View contacts / Show contacts', action: 'Display contacts list' },
        { phrase: 'Search contacts / Find contact', action: 'Search for a specific contact' },
      ]
    },
    voice: {
      title: 'Voice Settings',
      description: 'Control voice features',
      commands: [
        { phrase: 'Voice settings / Settings', action: 'Open voice settings' },
        { phrase: 'Increase speed', action: 'Make voice faster' },
        { phrase: 'Decrease speed', action: 'Make voice slower' },
        { phrase: 'Test voice', action: 'Test voice output' },
      ]
    },
    utility: {
      title: 'Utility Commands',
      description: 'Helpful utility commands',
      commands: [
        { phrase: 'Help me / Help', action: 'Show voice help' },
        { phrase: 'Go back / Back', action: 'Navigate back' },
        { phrase: 'Repeat', action: 'Repeat last action' },
      ]
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <FaBook className="text-primary-600" />
            Voice Commands & Help
          </h1>
          <p className="text-gray-600">Learn how to use VoiceMail Assist with voice commands</p>
        </div>

        {/* Introduction */}
        <div className="card">
          <div className="card-body">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaMicrophone className="text-primary-600" />
              Getting Started with Voice
            </h2>
            <p className="text-gray-600 mb-4">
              VoiceMail Assist is fully accessible through voice commands. Simply speak clearly into your microphone 
              and the system will understand and execute your requests. Every action in the app can be performed by voice.
            </p>
            <div className="bg-primary-50 border border-primary-200 p-4 rounded-lg">
              <p className="text-primary-900 font-medium">
                💡 Tip: Click the microphone icon (🎤) anywhere in the app to start voice input, or try the voice button below!
              </p>
            </div>
          </div>
        </div>

        {/* Test Voice */}
        <div className="card bg-emerald-50 border border-emerald-200">
          <div className="card-body">
            <h3 className="font-semibold text-emerald-900 mb-4 flex items-center gap-2">
              <FaVolumeUp className="text-emerald-600" />
              Test Voice Features
            </h3>
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={testSpeech}
                  onChange={(e) => setTestSpeech(e.target.value)}
                  placeholder="Enter text to hear spoken aloud..."
                  className="input flex-1"
                />
                <button
                  onClick={() => testSpeech && voiceService.speak(testSpeech)}
                  className="btn btn-primary"
                >
                  Speak
                </button>
              </div>
              <VoiceButton 
                onTranscript={(text) => setTestSpeech(text)}
              />
            </div>
          </div>
        </div>

        {/* Voice Commands Categories */}
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">Available Voice Commands</h2>
          
          {/* Category Tabs */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {Object.entries(commandCategories).map(([key, data]) => (
              <button
                key={key}
                onClick={() => setActiveCategory(key)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  activeCategory === key
                    ? 'bg-primary-600 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {data.title}
              </button>
            ))}
          </div>

          {/* Commands Table */}
          <div className="card">
            <div className="card-body">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {commandCategories[activeCategory].title}
              </h3>
              <p className="text-gray-600 mb-4">
                {commandCategories[activeCategory].description}
              </p>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Voice Phrase</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {commandCategories[activeCategory].commands.map((cmd, idx) => (
                      <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <code className="bg-gray-100 px-3 py-1 rounded text-sm text-primary-600 font-mono">
                            "{cmd.phrase}"
                          </code>
                        </td>
                        <td className="py-3 px-4 text-gray-600">{cmd.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="card bg-blue-50 border border-blue-200">
          <div className="card-body">
            <h2 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
              <FaQuestionCircle className="text-blue-600" />
              Tips for Best Results
            </h2>
            <ul className="space-y-3 text-blue-800">
              <li className="flex items-start gap-3">
                <CheckMark />
                <span><strong>Speak clearly:</strong> Use your normal voice at a natural pace</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckMark />
                <span><strong>Minimize noise:</strong> Find a quiet location for better recognition</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckMark />
                <span><strong>Natural language:</strong> You don't need to memorize exact phrases</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckMark />
                <span><strong>Microphone permissions:</strong> Make sure your browser can access your microphone</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckMark />
                <span><strong>Test first:</strong> Use the test button above to verify voice works</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckMark />
                <span><strong>Adjust speed:</strong> Go to Profile → Voice Settings to change speech speed/pitch</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Accessibility Features */}
        <div className="card">
          <div className="card-body">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaCheckCircle className="text-emerald-600" />
              Accessibility Features
            </h2>
            <p className="text-gray-600 mb-4">
              VoiceMail Assist is built with accessibility as a core feature:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                'Text-to-speech for all emails and content',
                'Voice input for all text fields',
                'High contrast mode support',
                'Full keyboard navigation',
                'Screen reader compatible',
                'Adjustable speech speed and pitch',
                'Dark mode support',
                'Large font options'
              ].map((feature, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 bg-emerald-50 rounded-lg">
                  <FaCheckCircle className="text-emerald-600 mt-1 flex-shrink-0" />
                  <span className="text-gray-700">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Troubleshooting */}
        <div className="card bg-amber-50 border border-amber-200">
          <div className="card-body">
            <h2 className="text-lg font-semibold text-amber-900 mb-4">Troubleshooting</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-amber-900 mb-2">Voice input not working?</h3>
                <ul className="text-amber-800 space-y-1 ml-4">
                  <li>• Check that your microphone is connected and enabled</li>
                  <li>• Grant microphone permission to your browser</li>
                  <li>• Try refreshing the page</li>
                  <li>• Use a supported browser (Chrome, Firefox, Edge, Safari)</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-amber-900 mb-2">Voice not clear or hard to understand?</h3>
                <ul className="text-amber-800 space-y-1 ml-4">
                  <li>• Speak more slowly and clearly</li>
                  <li>• Reduce background noise</li>
                  <li>• Move closer to your microphone</li>
                  <li>• Check microphone settings in your OS</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

// Helper component for checkmarks
const CheckMark = () => (
  <FaCheckCircle className="text-blue-600 flex-shrink-0 mt-1" />
);

export default HelpPage;
