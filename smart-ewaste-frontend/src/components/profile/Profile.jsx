/**
 * Profile Component
 * 
 * Features:
 * - Display user profile information
 * - Edit profile functionality
 * - Update profile API integration
 * - Logout functionality
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Navbar from '../dashboard/Navbar';
import '../../styles/Profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const { user: authUser, logout } = useAuth();

  // Profile state
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form state (for editing)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
  });

  // UI state
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  /**
   * Fetch user profile on component mount
   */
  useEffect(() => {
    fetchProfile();
  }, []);

  /**
   * Fetch user profile from API
   */
  const fetchProfile = async () => {
    try {
      const response = await api.get('/user/profile');
      setUser(response.data);
      
      // Initialize form data
      setFormData({
        name: response.data.name || '',
        phone: response.data.phone || '',
        address: response.data.address || '',
      });
      
      setLoading(false);
    } catch (err) {
      setError('Failed to load profile');
      setLoading(false);
    }
  };

  /**
   * Handle input changes
   */
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
    setSuccess('');
  };

  /**
   * Validate form before submission
   */
  const validateForm = () => {
    if (!formData.name || formData.name.length < 2) {
      setError('Name must be at least 2 characters long');
      return false;
    }

    if (!formData.phone || formData.phone.length < 10) {
      setError('Phone number must be at least 10 digits');
      return false;
    }

    return true;
  };

  /**
   * Handle form submission (update profile)
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validate form
    if (!validateForm()) {
      return;
    }

    setUpdating(true);

    try {
      // Call update API
      const response = await api.put('/user/update', formData);
      
      // Update local state
      setUser(response.data);
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to update profile');
      }
    } finally {
      setUpdating(false);
    }
  };

  /**
   * Cancel editing
   */
  const handleCancel = () => {
    // Reset form data
    setFormData({
      name: user.name || '',
      phone: user.phone || '',
      address: user.address || '',
    });
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  /**
   * Handle logout
   */
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Loading state
  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  // Error state
  if (!user) {
    return (
      <div className="error-container">
        <p>Failed to load profile</p>
        <button onClick={fetchProfile}>Retry</button>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <Navbar />
      <div className="profile-container">
        <div className="profile-card">
          <div className="profile-header">
            <h2>My Profile</h2>
          </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {!isEditing ? (
          // View Mode
          <div className="profile-view">
            <div className="profile-field">
              <label>Name:</label>
              <p>{user.name}</p>
            </div>

            <div className="profile-field">
              <label>Email:</label>
              <p>{user.email}</p>
            </div>

            <div className="profile-field">
              <label>Phone:</label>
              <p>{user.phone}</p>
            </div>

            <div className="profile-field">
              <label>Address:</label>
              <p>{user.address || 'Not provided'}</p>
            </div>

            <button
              onClick={() => setIsEditing(true)}
              className="edit-button"
            >
              Edit Profile
            </button>
          </div>
        ) : (
          // Edit Mode
          <form onSubmit={handleSubmit} className="profile-form">
            <div className="form-group">
              <label htmlFor="name">Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email (Cannot be changed)</label>
              <input
                type="email"
                value={user.email}
                disabled
                className="disabled-input"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone *</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="address">Address</label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter your address"
                rows="3"
              />
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="save-button"
                disabled={updating}
              >
                {updating ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="cancel-button"
                disabled={updating}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
      </div>
    </div>
  );
};

export default Profile;
