/**
 * Authentication Context
 * 
 * Provides global authentication state and methods throughout the app.
 * 
 * Features:
 * - Stores user and token in state
 * - Persists auth data to localStorage
 * - Provides login/logout methods
 * - Auto-loads auth on app start
 * 
 * Usage:
 * const { user, token, login, logout, isAuthenticated } = useAuth();
 */

import React, { createContext, useContext, useState, useEffect } from 'react';

// Create Context
const AuthContext = createContext(null);

/**
 * AuthProvider Component
 * 
 * Wraps the app to provide authentication context
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Load authentication data from localStorage on mount
   */
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    const storedRole = localStorage.getItem('role');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      setRole(storedRole);
    }

    setLoading(false);
  }, []);

  /**
   * Login function
   * 
   * Stores token, user data, and role in state and localStorage
   * 
   * @param {string} token - JWT token
   * @param {object} userData - User information
   * @param {string} userRole - User role (USER or ADMIN)
   */
  const login = (token, userData, userRole = 'USER') => {
    setToken(token);
    setUser(userData);
    setRole(userRole);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('role', userRole);
  };

  /**
   * Logout function
   * 
   * Clears token, user data, and role from state and localStorage
   */
  const logout = () => {
    setToken(null);
    setUser(null);
    setRole(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
  };

  /**
   * Check if user is authenticated
   */
  const isAuthenticated = () => {
    return token !== null && user !== null;
  };

  // Context value
  const value = {
    user,
    token,
    role,
    loading,
    login,
    logout,
    isAuthenticated: isAuthenticated(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook to use authentication context
 * 
 * Usage:
 * const { user, login, logout, isAuthenticated } = useAuth();
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};
