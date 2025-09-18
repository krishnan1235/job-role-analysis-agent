import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  FileText, 
  BarChart3, 
  Settings, 
  Briefcase,
  User,
  LogOut,
  Bell,
  Search
} from 'lucide-react';

function Navigation({ user, onLogout }) {
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, message: 'Welcome to Job Analyzer!', type: 'info', time: '2 min ago', read: false },
    { id: 2, message: 'Your analysis was saved successfully', type: 'success', time: '5 min ago', read: false },
    { id: 3, message: 'New features available in Analytics', type: 'info', time: '1 hour ago', read: true }
  ]);

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/history', icon: FileText, label: 'History' },
    { path: '/analytics', icon: BarChart3, label: 'Analytics' },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Search through saved analyses
      const savedAnalyses = JSON.parse(localStorage.getItem(`savedAnalyses_${user?.id}`) || '[]');
      const results = savedAnalyses.filter(analysis => 
        analysis.jobDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
        analysis.analysis.summary?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        analysis.analysis.skills?.some(skill => 
          skill.skill.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
      
      // Store search results and navigate to history page
      localStorage.setItem('searchResults', JSON.stringify(results));
      localStorage.setItem('searchQuery', searchQuery);
      window.location.href = '/history';
      setShowSearch(false);
      setSearchQuery('');
    }
  };

  const markNotificationAsRead = (id) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    setShowNotifications(false);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className="bg-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Briefcase className="h-8 w-8 text-blue-600 mr-3" />
            <span className="text-xl font-bold text-gray-900">Job Analyzer</span>
          </div>
          
          <div className="flex items-center space-x-8">
            {/* Navigation Links */}
            <div className="flex space-x-8">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* User Section */}
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors relative"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg border z-50 max-h-96 overflow-y-auto">
                    <div className="p-4 border-b border-gray-200">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
                        {notifications.length > 0 && (
                          <button
                            onClick={clearAllNotifications}
                            className="text-sm text-blue-600 hover:text-blue-800"
                          >
                            Clear All
                          </button>
                        )}
                      </div>
                    </div>
                    
                    {notifications.length > 0 ? (
                      <div className="py-2">
                        {notifications.map((notification) => (
                          <div
                            key={notification.id}
                            onClick={() => markNotificationAsRead(notification.id)}
                            className={`px-4 py-3 hover:bg-gray-50 cursor-pointer border-l-4 ${
                              notification.read 
                                ? 'border-gray-200 bg-gray-50' 
                                : notification.type === 'success' 
                                  ? 'border-green-400 bg-green-50' 
                                  : 'border-blue-400 bg-blue-50'
                            }`}
                          >
                            <div className="flex items-start">
                              <div className="flex-1">
                                <p className={`text-sm ${notification.read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
                                  {notification.message}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                              </div>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full ml-2 mt-1"></div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-gray-500">
                        <Bell size={32} className="mx-auto mb-2 text-gray-300" />
                        <p>No notifications</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Search */}
              <div className="relative">
                <button 
                  onClick={() => setShowSearch(!showSearch)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Search size={20} />
                </button>
                
                {showSearch && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg p-4 z-50">
                    <form onSubmit={handleSearch}>
                      <div className="flex">
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search analyses, skills, summaries..."
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700 transition-colors"
                        >
                          <Search size={16} />
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>

              {/* User Profile */}
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 p-2 rounded-md hover:bg-gray-100 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden">
                    {(user?.profilePicture || user?.profile_picture) ? (
                      <img 
                        src={user.profilePicture || user.profile_picture} 
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-blue-500 flex items-center justify-center">
                        <User size={16} className="text-white" />
                      </div>
                    )}
                  </div>
                  <span className="text-sm font-medium text-gray-700">{user?.name || 'Guest'}</span>
                </button>

                {/* User Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-200">
                      <p className="text-sm font-medium text-gray-900">{user?.name || 'Guest User'}</p>
                      <p className="text-xs text-gray-500">{user?.email || 'guest@example.com'}</p>
                    </div>
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Profile
                    </Link>
                    <button
                      onClick={onLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                    >
                      <LogOut size={16} className="inline mr-2" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navigation; 