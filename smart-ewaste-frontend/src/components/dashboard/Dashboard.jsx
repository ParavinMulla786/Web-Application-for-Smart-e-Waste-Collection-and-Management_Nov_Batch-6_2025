/**
 * User Dashboard Component
 * 
 * Main dashboard for logged-in users showing:
 * - Statistics (total pickups, pending, completed, etc.)
 * - Recent pickup requests activity
 * - Quick actions (schedule pickup, view requests, track)
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';
import '../../styles/Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPickups: 0,
    pendingPickups: 0,
    inProgress: 0,
    completedPickups: 0
  });

  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    // TODO: Fetch user statistics from API
    // For now, starting with zero data
    setStats({
      totalPickups: 0,
      pendingPickups: 0,
      inProgress: 0,
      completedPickups: 0
    });
  }, []);

  const getStatusClass = (status) => {
    switch(status) {
      case 'pending': return 'status-pending';
      case 'in-progress': return 'status-progress';
      case 'completed': return 'status-completed';
      default: return '';
    }
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'pending': return 'Pending';
      case 'in-progress': return 'In Progress';
      case 'completed': return 'Completed';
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

          <div className="stat-card stat-pending">
            <div className="stat-icon-wrapper stat-icon-yellow">
              <span className="stat-icon">⏳</span>
            </div>
            <div className="stat-info">
              <h3 className="stat-number">{stats.pendingPickups}</h3>
              <p className="stat-label">Pending</p>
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
              {recentActivity.length > 0 ? (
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
              
              <Link to="/track-pickup" className="action-button action-secondary">
                <span className="action-icon">📍</span>
                <span className="action-text">Track Pickup</span>
              </Link>

              <Link to="/recycling-info" className="action-button action-secondary">
                <span className="action-icon">ℹ️</span>
                <span className="action-text">Recycling Guidelines</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Environmental Impact Section */}
        <div className="dashboard-section impact-section">
          <div className="impact-content">
            <div className="impact-icon">🌍</div>
            <div className="impact-text">
              <h3>Your Environmental Impact</h3>
              <p>You've helped recycle <strong>{stats.completedPickups} devices</strong> so far!</p>
              <p className="impact-message">Start scheduling pickups to make a positive impact on the environment. Together, we're making the planet cleaner! ♻️</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
