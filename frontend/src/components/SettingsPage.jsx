import React, { useState } from 'react';
import { 
  Settings, 
  User, 
  Key, 
  Bell, 
  Save, 
  Download, 
  Trash2, 
  Camera,
  Edit,
  Shield,
  Globe,
  Palette
} from 'lucide-react';

function SettingsPage({ user, onUpdateUser }) {
  const [apiKey, setApiKey] = useState('');
  const [notifications, setNotifications] = useState(true);
  const [autoSave, setAutoSave] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [userProfile, setUserProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    profilePicture: user?.profile_picture || user?.profilePicture || ''
  });

  const handleProfileUpdate = () => {
    const updatedUser = { 
      ...user, 
      ...userProfile,
      profile_picture: userProfile.profilePicture // Map to backend field name
    };
    onUpdateUser(updatedUser);
    // Save to localStorage
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    
    // Show success notification
    showNotification('Profile updated successfully!', 'success');
  };

  const showNotification = (message, type = 'info') => {
    console.log(`Attempting to show notification: ${type} - ${message}`);
    
    // Simple alert fallback for immediate testing
    alert(`${type.toUpperCase()}: ${message}`);
    
    try {
      // Remove any existing notifications first
      const existingNotifications = document.querySelectorAll('.notification-toast');
      existingNotifications.forEach(notif => notif.remove());

      // Create notification element with inline styles for reliability
      const notification = document.createElement('div');
      notification.className = 'notification-toast';
      notification.style.cssText = `
        position: fixed;
        top: 16px;
        right: 16px;
        z-index: 9999;
        padding: 16px;
        border-radius: 8px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        border: 1px solid;
        transition: all 0.3s ease;
        transform: translateX(100%);
        max-width: 320px;
        font-family: system-ui, -apple-system, sans-serif;
        ${type === 'success' ? 'background-color: #10b981; color: white; border-color: #059669;' : 
          type === 'error' ? 'background-color: #ef4444; color: white; border-color: #dc2626;' : 
          'background-color: #3b82f6; color: white; border-color: #2563eb;'}
      `;
      
      // Add content with inline styles
      const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ';
      notification.innerHTML = `
        <div style="display: flex; align-items: center;">
          <span style="font-size: 18px; margin-right: 8px;">${icon}</span>
          <span style="font-size: 14px; font-weight: 500;">${message}</span>
        </div>
      `;
      
      document.body.appendChild(notification);
      console.log('Notification element added to DOM');
      
      // Animate in with timeout instead of requestAnimationFrame
      setTimeout(() => {
        notification.style.transform = 'translateX(0)';
        console.log('Notification animated in');
      }, 50);
      
      // Remove after 4 seconds
      setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
          if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
            console.log('Notification removed from DOM');
          }
        }, 300);
      }, 4000);
      
    } catch (error) {
      console.error('Notification DOM error:', error);
    }
  };

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUserProfile(prev => ({
          ...prev,
          profilePicture: e.target.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const exportData = () => {
    const savedAnalyses = JSON.parse(localStorage.getItem(`savedAnalyses_${user?.id}`) || '[]');
    const dataStr = JSON.stringify(savedAnalyses, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `job-analyses-${user?.name || 'user'}.json`;
    link.click();
  };

  const clearHistory = () => {
    if (window.confirm('Are you sure you want to clear all your analysis history? This action cannot be undone.')) {
      localStorage.removeItem(`savedAnalyses_${user?.id}`);
      showNotification('History cleared successfully!', 'success');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Settings</h1>
          <p className="text-lg text-gray-600">
            Configure your application preferences, {user?.name || 'Guest'}
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Profile Section */}
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex items-center mb-6">
              <User className="h-8 w-8 text-blue-600 mr-3" />
              <h3 className="text-xl font-semibold text-gray-900">Profile Settings</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Profile Picture
                </label>
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-200">
                    {userProfile.profilePicture ? (
                      <img 
                        src={userProfile.profilePicture} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-blue-500 flex items-center justify-center">
                        <User size={32} className="text-white" />
                      </div>
                    )}
                  </div>
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePictureChange}
                      className="hidden"
                      id="profile-picture"
                    />
                    <label 
                      htmlFor="profile-picture"
                      className="cursor-pointer px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center"
                    >
                      <Camera size={16} className="mr-2" />
                      Change Photo
                    </label>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={userProfile.name}
                    onChange={(e) => setUserProfile(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={userProfile.email}
                    onChange={(e) => setUserProfile(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
            
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bio
              </label>
              <textarea
                value={userProfile.bio}
                onChange={(e) => setUserProfile(prev => ({ ...prev, bio: e.target.value }))}
                rows={3}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Tell us about yourself..."
              />
            </div>
            
            <button
              onClick={handleProfileUpdate}
              className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
            >
              <Save size={16} className="mr-2" />
              Save Profile
            </button>
          </div>

          {/* API Configuration */}
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex items-center mb-4">
              <Key className="h-6 w-6 text-blue-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">API Configuration</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Google API Key
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your Google API key"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                Test API Connection
              </button>
            </div>
          </div>

          {/* Preferences */}
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex items-center mb-4">
              <Settings className="h-6 w-6 text-blue-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Preferences</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">Email Notifications</p>
                  <p className="text-sm text-gray-600">Receive updates about new features</p>
                </div>
                <button
                  onClick={() => setNotifications(!notifications)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    notifications ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    notifications ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">Auto Save</p>
                  <p className="text-sm text-gray-600">Automatically save analysis results</p>
                </div>
                <button
                  onClick={() => setAutoSave(!autoSave)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    autoSave ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    autoSave ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">Dark Mode</p>
                  <p className="text-sm text-gray-600">Switch to dark theme</p>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    darkMode ? 'bg-blue-600' : 'bg-gray-200'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    darkMode ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            </div>
          </div>

          {/* Data Management */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center mb-4">
              <Shield className="h-6 w-6 text-blue-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Data Management</h3>
            </div>
            <div className="space-y-3">
              <button 
                onClick={exportData}
                className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center"
              >
                <Download size={16} className="mr-2" />
                Export All Data
              </button>
              <button 
                onClick={clearHistory}
                className="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors flex items-center"
              >
                <Trash2 size={16} className="mr-2" />
                Clear All History
              </button>
              <button className="w-full text-left p-3 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors flex items-center">
                <Trash2 size={16} className="mr-2" />
                Reset to Default Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage; 