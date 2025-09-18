import React, { useState } from 'react';
import { 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  Mail, 
  Camera,
  LogIn,
  UserPlus
} from 'lucide-react';
import { login, register } from '../utils/api';

function LoginPage({ onLogin, onRegister }) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    profilePicture: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLogin) {
      // Real login: send to backend
      try {
        const data = await login(formData.email, formData.password);
        localStorage.setItem('access_token', data.access_token);
        localStorage.setItem('currentUser', JSON.stringify(data.user));
        onLogin(data.user);
      } catch (err) {
        alert(err.message || 'Login failed');
      }
    } else {
      // Real registration: send to backend
      try {
        const data = await register(formData.name, formData.email, formData.password, formData.profilePicture);
        localStorage.setItem('access_token', data.access_token);
        localStorage.setItem('currentUser', JSON.stringify(data.user));
        onRegister(data.user);
      } catch (err) {
        alert(err.message || 'Registration failed');
      }
    }
  };

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData(prev => ({
          ...prev,
          profilePicture: e.target.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-lg shadow-xl p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <User size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="text-gray-600">
              {isLogin ? 'Sign in to your account' : 'Join us to start analyzing jobs'}
            </p>
          </div>

          {/* Profile Picture Upload (for registration) */}
          {!isLogin && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Profile Picture
              </label>
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200">
                  {formData.profilePicture ? (
                    <img 
                      src={formData.profilePicture} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-blue-500 flex items-center justify-center">
                      <User size={24} className="text-white" />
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
                    className="cursor-pointer px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center text-sm"
                  >
                    <Camera size={14} className="mr-1" />
                    Upload Photo
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your full name"
                  required={!isLogin}
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full p-3 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your email"
                  required
                />
                <Mail size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full p-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {isLogin && (
              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                  <span className="ml-2 text-sm text-gray-600">Remember me</span>
                </label>
                <a href="#" className="text-sm text-blue-600 hover:text-blue-800">
                  Forgot password?
                </a>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
            >
              {isLogin ? (
                <>
                  <LogIn size={16} className="mr-2" />
                  Sign In
                </>
              ) : (
                <>
                  <UserPlus size={16} className="mr-2" />
                  Create Account
                </>
              )}
            </button>
          </form>

          {/* Toggle Login/Register */}
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="ml-1 text-blue-600 hover:text-blue-800 font-medium"
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>

          {/* Demo Login */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <button
              onClick={async () => {
                try {
                  // Try to register/login a demo user with the backend
                  const demoEmail = 'demo@example.com';
                  const demoPassword = 'demo123';
                  
                  try {
                    // Try to login first
                    const loginData = await login(demoEmail, demoPassword);
                    localStorage.setItem('access_token', loginData.access_token);
                    localStorage.setItem('currentUser', JSON.stringify(loginData.user));
                    onLogin(loginData.user);
                  } catch (loginError) {
                    // If login fails, try to register
                    try {
                      const registerData = await register('Demo User', demoEmail, demoPassword);
                      localStorage.setItem('access_token', registerData.access_token);
                      localStorage.setItem('currentUser', JSON.stringify(registerData.user));
                      onLogin(registerData.user);
                    } catch (registerError) {
                      // If both fail, create offline demo user
                      const demoUser = {
                        id: Date.now(),
                        name: 'Demo User (Offline)',
                        email: 'demo@example.com',
                        profilePicture: '',
                        joinDate: new Date().toISOString()
                      };
                      localStorage.setItem('currentUser', JSON.stringify(demoUser));
                      onLogin(demoUser);
                      alert('Demo mode: Some features may not work without internet connection');
                    }
                  }
                } catch (error) {
                  alert('Error setting up demo user: ' + error.message);
                }
              }}
              className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors"
            >
              Continue as Demo User
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage; 