import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Import Components
import Navigation from './components/Navigation.jsx';
import HomePage from './components/HomePage.jsx';
import HistoryPage from './components/HistoryPage.jsx';
import AnalyticsPage from './components/AnalyticsPage.jsx';
import SettingsPage from './components/SettingsPage.jsx';
import LoginPage from './components/LoginPage.jsx';

function App() {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Global analysis state
  const [globalAnalysisState, setGlobalAnalysisState] = useState({
    jobDescription: '',
    analysis: null,
    loading: false,
    error: ''
  });

  useEffect(() => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('currentUser');
    const accessToken = localStorage.getItem('access_token');
    
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      
      // Only set authenticated if we have both user data and access token
      // OR if it's an offline demo user
      if (accessToken || userData.name?.includes('(Offline)')) {
        setIsAuthenticated(true);
      } else {
        // Clear invalid session
        localStorage.removeItem('currentUser');
        setUser(null);
        setIsAuthenticated(false);
      }
    }

    // Load persisted analysis state
    const savedAnalysisState = localStorage.getItem('currentAnalysisState');
    if (savedAnalysisState) {
      setGlobalAnalysisState(JSON.parse(savedAnalysisState));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleRegister = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('access_token');
    localStorage.removeItem('currentAnalysisState');
    setGlobalAnalysisState({
      jobDescription: '',
      analysis: null,
      loading: false,
      error: ''
    });
  };

  // Update global analysis state and persist to localStorage
  const updateGlobalAnalysisState = (newState) => {
    const updatedState = { ...globalAnalysisState, ...newState };
    setGlobalAnalysisState(updatedState);
    localStorage.setItem('currentAnalysisState', JSON.stringify(updatedState));
  };

  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return (
      <LoginPage 
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation user={user} onLogout={handleLogout} />
        <Routes>
          <Route path="/" element={<HomePage user={user} globalAnalysisState={globalAnalysisState} updateGlobalAnalysisState={updateGlobalAnalysisState} />} />
          <Route path="/history" element={<HistoryPage user={user} />} />
          <Route path="/analytics" element={<AnalyticsPage user={user} />} />
          <Route path="/profile" element={<SettingsPage user={user} onUpdateUser={handleUpdateUser} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App; 