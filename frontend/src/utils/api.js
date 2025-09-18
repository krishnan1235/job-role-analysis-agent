// API utility functions for making authenticated requests to the backend

const API_BASE_URL = 'http://localhost:8000';

// Get the access token from localStorage
const getAccessToken = () => {
  return localStorage.getItem('access_token');
};

// Make an authenticated API request
export const authenticatedRequest = async (endpoint, options = {}) => {
  const access_token = getAccessToken();
  
  if (!access_token) {
    throw new Error('No access token found. Please log in.');
  }

  const defaultOptions = {
    headers: {
      'Authorization': `Bearer ${access_token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...defaultOptions,
    ...options,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

// Make a public API request (no authentication required)
export const publicRequest = async (endpoint, options = {}) => {
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...defaultOptions,
    ...options,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
  }

  return response.json();
};

// Login function
export const login = async (email, password) => {
  return publicRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
};

// Register function
export const register = async (name, email, password, profile_picture = null) => {
  return publicRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password, profile_picture }),
  });
};

// Analyze job function
export const analyzeJob = async (jobDescription) => {
  return authenticatedRequest('/api/analyze', {
    method: 'POST',
    body: JSON.stringify({ job_description: jobDescription }),
  });
};

// Get user analyses
export const getUserAnalyses = async () => {
  return authenticatedRequest('/api/user/analyses');
};

// Get current user info
export const getCurrentUser = async () => {
  return authenticatedRequest('/api/auth/me');
}; 