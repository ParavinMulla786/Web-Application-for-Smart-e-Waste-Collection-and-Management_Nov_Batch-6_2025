/**
 * Admin Request Detail Component
 * Shows detailed view of a pickup request with date change functionality
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import '../../styles/AdminRequestDetail.css';

const AdminRequestDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [showDateModal, setShowDateModal] = useState(false);
  const [newPickupDate, setNewPickupDate] = useState('');
  const [dateChangeReason, setDateChangeReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchRequestDetails();
  }, [id]);

  const fetchRequestDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/admin/pickup-requests/${id}`);
      setRequest(response.data);
      if (response.data.pickupDate) {
        // Format for datetime-local input
        const date = new Date(response.data.pickupDate);
        setNewPickupDate(date.toISOString().slice(0, 16));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load request details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    const statusMap = {
      'PENDING': 'status-pending',
      'ON_HOLD': 'status-on-hold',
      'NEW': 'status-new',
      'IN_PROGRESS': 'status-progress',
      'RESOLVED': 'status-completed',
      'REJECTED': 'status-rejected'
    };
    return statusMap[status] || 'status-default';
  };

  const getStatusText = (status) => {
    const textMap = {
      'PENDING': 'Pending Review',
      'ON_HOLD': 'On Hold',
      'NEW': 'Approved',
      'IN_PROGRESS': 'In Progress',
      'RESOLVED': 'Completed',
      'REJECTED': 'Rejected'
    };
    return textMap[status] || status;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleUpdateDate = async (e) => {
    e.preventDefault();
    
    if (!newPickupDate) {
      setError('Please select a new pickup date');
      return;
    }

    if (!dateChangeReason.trim()) {
      setError('Please provide a reason for the date change');
      return;
    }

    try {
      setProcessing(true);
      setError('');
      
      await api.put(`/admin/pickup-requests/${id}/update-date`, {
        pickupDate: new Date(newPickupDate).toISOString(),
        reason: dateChangeReason
      });

      setSuccess('Pickup date updated successfully! User has been notified via email.');
      setShowDateModal(false);
      setDateChangeReason('');
      
      // Refresh request details
      await fetchRequestDetails();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update pickup date');
    } finally {
      setProcessing(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!window.confirm(`Are you sure you want to change status to ${newStatus}?`)) return;

    try {
      setProcessing(true);
      await api.put(`/admin/pickup-requests/${id}`, {
        status: newStatus,
        adminNotes: `Status updated to ${newStatus}`
      });
      setSuccess('Status updated successfully!');
      await fetchRequestDetails();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-request-detail-page">
        <div className="admin-detail-container">
          <div className="loading">Loading request details...</div>
        </div>
      </div>
    );
  }

  if (error && !request) {
    return (
      <div className="admin-request-detail-page">
        <div className="admin-detail-container">
          <div className="alert alert-error">{error}</div>
          <button onClick={() => navigate(-1)} className="btn btn-secondary">
            ← Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-request-detail-page">
      <div className="admin-detail-container">
        <div className="detail-header">
          <button onClick={() => navigate(-1)} className="btn btn-back">
            ← Back
          </button>
          <h1>Request Details</h1>
          <div className={`status-badge ${getStatusClass(request.status)}`}>
            {getStatusText(request.status)}
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="detail-content">
          {/* Action Buttons */}
          <div className="action-section">
            <h2>⚡ Quick Actions</h2>
            <div className="action-buttons">
              <button
                onClick={() => setShowDateModal(true)}
                className="btn btn-primary"
                disabled={processing}
              >
                📅 Change Pickup Date
              </button>
              <button
                onClick={() => handleStatusChange('IN_PROGRESS')}
                className="btn btn-info"
                disabled={processing || request.status === 'IN_PROGRESS'}
              >
                🚀 Mark In Progress
              </button>
              <button
                onClick={() => handleStatusChange('RESOLVED')}
                className="btn btn-success"
                disabled={processing || request.status === 'RESOLVED'}
              >
                ✅ Mark Completed
              </button>
            </div>
          </div>

          {/* Request Information */}
          <div className="detail-section">
            <h2>📋 Request Information</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Request ID:</label>
                <span className="request-id">{request.id}</span>
              </div>
              <div className="info-item">
                <label>Submitted On:</label>
                <span>{formatDate(request.createdAt)}</span>
              </div>
              <div className="info-item">
                <label>Last Updated:</label>
                <span>{formatDate(request.updatedAt)}</span>
              </div>
              <div className="info-item">
                <label>Status:</label>
                <span className={getStatusClass(request.status)}>
                  {getStatusText(request.status)}
                </span>
              </div>
            </div>
          </div>

          {/* User Information */}
          <div className="detail-section">
            <h2>👤 User Information</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Name:</label>
                <span>{request.userName}</span>
              </div>
              <div className="info-item">
                <label>Email:</label>
                <span>{request.userEmail}</span>
              </div>
              <div className="info-item">
                <label>User ID:</label>
                <span className="user-id">{request.userId}</span>
              </div>
            </div>
          </div>

          {/* Device Details */}
          <div className="detail-section">
            <h2>📱 Device Details</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Device Type:</label>
                <span>{request.deviceType}</span>
              </div>
              <div className="info-item">
                <label>Brand:</label>
                <span>{request.brand}</span>
              </div>
              <div className="info-item">
                <label>Model:</label>
                <span>{request.model}</span>
              </div>
              <div className="info-item">
                <label>Condition:</label>
                <span className={`condition-badge condition-${request.condition?.toLowerCase()}`}>
                  {request.condition}
                </span>
              </div>
              <div className="info-item">
                <label>Quantity:</label>
                <span>{request.quantity} unit(s)</span>
              </div>
            </div>
          </div>

          {/* Pickup Details */}
          <div className="detail-section">
            <h2>📍 Pickup Details</h2>
            <div className="info-grid">
              <div className="info-item full-width">
                <label>Pickup Address:</label>
                <span className="address">{request.pickupAddress}</span>
              </div>
              <div className="info-item">
                <label>Scheduled Pickup Date:</label>
                <span className="pickup-date">{formatDate(request.pickupDate)}</span>
              </div>
              {request.remarks && (
                <div className="info-item full-width">
                  <label>User Remarks:</label>
                  <span className="remarks">{request.remarks}</span>
                </div>
              )}
            </div>
          </div>

          {/* Admin Notes */}
          {request.adminNotes && (
            <div className="detail-section">
              <h2>📝 Admin Notes</h2>
              <div className="admin-notes">
                <p>{request.adminNotes}</p>
              </div>
            </div>
          )}

          {/* Images Gallery */}
          {request.images && request.images.length > 0 && (
            <div className="detail-section">
              <h2>🖼️ Device Images</h2>
              <div className="image-gallery">
                {request.images.map((imageUrl, index) => (
                  <div key={index} className="image-item" onClick={() => setSelectedImage(imageUrl)}>
                    <img src={imageUrl} alt={`Device ${index + 1}`} />
                    <div className="image-overlay">
                      <span>Click to enlarge</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Date Change Modal */}
      {showDateModal && (
        <div className="modal-overlay" onClick={() => setShowDateModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Change Pickup Date</h3>
              <button className="modal-close" onClick={() => setShowDateModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleUpdateDate}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Current Pickup Date:</label>
                  <div className="current-date">{formatDate(request.pickupDate)}</div>
                </div>
                <div className="form-group">
                  <label htmlFor="newPickupDate">New Pickup Date: <span className="required">*</span></label>
                  <input
                    type="datetime-local"
                    id="newPickupDate"
                    value={newPickupDate}
                    onChange={(e) => setNewPickupDate(e.target.value)}
                    min={new Date().toISOString().slice(0, 16)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="reason">Reason for Change: <span className="required">*</span></label>
                  <textarea
                    id="reason"
                    value={dateChangeReason}
                    onChange={(e) => setDateChangeReason(e.target.value)}
                    placeholder="Explain why the pickup date is being changed..."
                    rows="4"
                    required
                  />
                  <small className="form-help">This reason will be sent to the user via email</small>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShowDateModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={processing}>
                  {processing ? 'Updating...' : 'Update Date'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {selectedImage && (
        <div className="image-modal" onClick={() => setSelectedImage(null)}>
          <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="image-modal-close" onClick={() => setSelectedImage(null)}>
              ×
            </button>
            <img src={selectedImage} alt="Enlarged view" />
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRequestDetail;
