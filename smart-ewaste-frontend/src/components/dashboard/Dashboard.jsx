/**
 * User Dashboard Component
 * 
 * Main dashboard for logged-in users showing:
 * - Statistics (total pickups, pending, completed, etc.)
 * - Recent pickup requests activity
 * - Quick actions (schedule pickup, view requests)
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';
import api from '../../services/api';
import '../../styles/Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPickups: 0,
    onHoldPickups: 0,
    inProgress: 0,
    completedPickups: 0
  });

  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserRequests();
  }, []);

  const fetchUserRequests = async () => {
    try {
      setLoading(true);
      const response = await api.get('/user/pickup-requests');
      const requests = response.data;
      
      // Calculate statistics based on request statuses
      const calculatedStats = {
        totalPickups: requests.length,
        onHoldPickups: requests.filter(req => req.status === 'ON_HOLD').length,
        inProgress: requests.filter(req => req.status === 'IN_PROGRESS' || req.status === 'NEW').length,
        completedPickups: requests.filter(req => req.status === 'RESOLVED').length
      };
      
      setStats(calculatedStats);
      
      // Set recent activity (show latest 5 requests)
      const recentRequests = requests
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5)
        .map(request => ({
          id: request.id,
          type: `${request.deviceType} - ${request.brand}`,
          date: new Date(request.createdAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          }),
          status: request.status.toLowerCase().replace('_', '-'),
          icon: getDeviceIcon(request.deviceType)
        }));
      
      setRecentActivity(recentRequests);
    } catch (error) {
      console.error('Failed to fetch user requests:', error);
      // Keep stats at zero on error
    } finally {
      setLoading(false);
    }
  };

  const getDeviceIcon = (deviceType) => {
    const iconMap = {
      'Laptop': '💻',
      'Desktop': '🖥️',
      'Mobile Phone': '📱',
      'Tablet': '📱',
      'Monitor': '🖥️',
      'Keyboard': '⌨️',
      'Mouse': '🖱️',
      'Printer': '🖨️',
      'Other': '📦'
    };
    return iconMap[deviceType] || '📦';
  };

  const getStatusClass = (status) => {
    switch(status) {
      case 'on-hold': return 'status-on-hold';
      case 'in-progress': 
      case 'new': 
        return 'status-progress';
      case 'resolved': 
      case 'completed': 
        return 'status-completed';
      case 'rejected': return 'status-rejected';
      default: return '';
    }
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'on-hold': return 'On Hold';
      case 'new': return 'Approved';
      case 'in-progress': return 'In Progress';
      case 'resolved': return 'Completed';
      case 'rejected': return 'Rejected';
      default: return status;
    }
  };

  return (
    <div className="dashboard-container">
      <Navbar />
      
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="dashboard-subtitle">Welcome to Smart E-Waste Portal</p>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card stat-total">
            <div className="stat-icon-wrapper stat-icon-red">
              <span className="stat-icon">📦</span>
            </div>
            <div className="stat-info">
              <h3 className="stat-number">{stats.totalPickups}</h3>
              <p className="stat-label">Total Requests</p>
            </div>
          </div>

          <div className="stat-card stat-on-hold">
            <div className="stat-icon-wrapper stat-icon-yellow">
              <span className="stat-icon">⏳</span>
            </div>
            <div className="stat-info">
              <h3 className="stat-number">{stats.onHoldPickups}</h3>
              <p className="stat-label">On Hold</p>
            </div>
          </div>

          <div className="stat-card stat-progress">
            <div className="stat-icon-wrapper stat-icon-blue">
              <span className="stat-icon">🚚</span>
            </div>
            <div className="stat-info">
              <h3 className="stat-number">{stats.inProgress}</h3>
              <p className="stat-label">In Progress</p>
            </div>
          </div>

          <div className="stat-card stat-completed">
            <div className="stat-icon-wrapper stat-icon-green">
              <span className="stat-icon">✅</span>
            </div>
            <div className="stat-info">
              <h3 className="stat-number">{stats.completedPickups}</h3>
              <p className="stat-label">Completed</p>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="dashboard-grid">
          {/* Recent Activity Section */}
          <div className="dashboard-section recent-activity-section">
            <h2 className="section-title">Recent Activity</h2>
            <div className="activity-list">
              {loading ? (
                <div className="empty-state">
                  <p>Loading...</p>
                </div>
              ) : recentActivity.length > 0 ? (
                recentActivity.map((activity) => (
                  <div key={activity.id} className="activity-item">
                    <div className="activity-icon-wrapper">
                      <span className="activity-device-icon">{activity.icon}</span>
                    </div>
                    <div className="activity-details">
                      <p className="activity-type">{activity.type}</p>
                      <p className="activity-date">{activity.date}</p>
                    </div>
                    <span className={`activity-status ${getStatusClass(activity.status)}`}>
                      {getStatusText(activity.status)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <span className="empty-icon">📭</span>
                  <p>No recent activity</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions Section */}
          <div className="dashboard-section quick-actions-section">
            <h2 className="section-title">Quick Actions</h2>
            <div className="actions-list">
              <Link to="/schedule-pickup" className="action-button action-primary">
                <span className="action-icon">➕</span>
                <span className="action-text">Schedule New Pickup</span>
              </Link>
              
              <Link to="/my-requests" className="action-button action-secondary">
                <span className="action-icon">📋</span>
                <span className="action-text">View All Requests</span>
              </Link>

              <Link to="/recycling-info" className="action-button action-secondary">
                <span className="action-icon">ℹ️</span>
                <span className="action-text">Recycling Guidelines</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
