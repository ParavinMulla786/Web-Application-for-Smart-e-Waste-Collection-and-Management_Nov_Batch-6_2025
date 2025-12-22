package com.ewaste.service;

import com.ewaste.model.PickupRequest;
import com.ewaste.repository.PickupRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Service for managing e-waste pickup requests
 */
@Service
public class PickupRequestService {
    
    @Autowired
    private PickupRequestRepository pickupRequestRepository;
    
    @Autowired
    private EmailService emailService;
    
    /**
     * Create a new pickup request
     */
    @Transactional
    public PickupRequest createPickupRequest(PickupRequest request) {
        request.setCreatedAt(LocalDateTime.now());
        request.setUpdatedAt(LocalDateTime.now());
        request.setStatus("PENDING");
        return pickupRequestRepository.save(request);
    }
    
    /**
     * Get all pickup requests (Admin)
     */
    public List<PickupRequest> getAllPickupRequests() {
        return pickupRequestRepository.findAll();
    }
    
    /**
     * Get pickup requests by user ID
     */
    public List<PickupRequest> getUserPickupRequests(String userId) {
        return pickupRequestRepository.findByUserId(userId);
    }
    
    /**
     * Get pickup request by ID
     */
    public PickupRequest getPickupRequestById(String id) {
        return pickupRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pickup request not found with id: " + id));
    }
    
    /**
     * Get pickup requests by status
     */
    public List<PickupRequest> getPickupRequestsByStatus(String status) {
        return pickupRequestRepository.findByStatus(status);
    }
    
    /**
     * Approve a pickup request
     */
    @Transactional
    public PickupRequest approvePickupRequest(String id, String adminNotes, String assignedTo) {
        PickupRequest request = getPickupRequestById(id);
        
        request.setStatus("NEW");
        request.setAdminNotes(adminNotes);
        request.setAssignedTo(assignedTo);
        request.setUpdatedAt(LocalDateTime.now());
        
        PickupRequest updatedRequest = pickupRequestRepository.save(request);
        
        // Send approval email to user
        emailService.sendPickupApprovalEmail(
            request.getUserEmail(),
            request.getUserName(),
            request.getId(),
            request.getDeviceType()
        );
        
        return updatedRequest;
    }
    
    /**
     * Reject a pickup request
     */
    @Transactional
    public PickupRequest rejectPickupRequest(String id, String reason) {
        PickupRequest request = getPickupRequestById(id);
        
        request.setStatus("REJECTED");
        request.setAdminNotes(reason);
        request.setUpdatedAt(LocalDateTime.now());
        
        PickupRequest updatedRequest = pickupRequestRepository.save(request);
        
        // Send rejection email to user
        emailService.sendPickupRejectionEmail(
            request.getUserEmail(),
            request.getUserName(),
            request.getDeviceType(),
            reason
        );
        
        return updatedRequest;
    }
    
    /**
     * Update pickup request status
     */
    @Transactional
    public PickupRequest updatePickupRequestStatus(String id, String status, String adminNotes) {
        PickupRequest request = getPickupRequestById(id);
        
        String oldStatus = request.getStatus();
        request.setStatus(status);
        if (adminNotes != null && !adminNotes.isEmpty()) {
            request.setAdminNotes(adminNotes);
        }
        request.setUpdatedAt(LocalDateTime.now());
        
        PickupRequest updatedRequest = pickupRequestRepository.save(request);
        
        // Send status update email if status changed significantly
        if (!oldStatus.equals(status) && (status.equals("IN_PROGRESS") || status.equals("RESOLVED"))) {
            emailService.sendPickupStatusUpdateEmail(
                request.getUserEmail(),
                request.getUserName(),
                request.getId(),
                request.getDeviceType(),
                status
            );
        }
        
        return updatedRequest;
    }
    
    /**
     * Update pickup date
     */
    @Transactional
    public PickupRequest updatePickupDate(String id, String newDateStr, String reason) {
        PickupRequest request = getPickupRequestById(id);
        
        LocalDateTime oldDate = request.getPickupDate();
        
        // Parse ISO 8601 string (with or without timezone)
        LocalDateTime newDate;
        try {
            // Try parsing as Instant first (handles ISO strings with 'Z')
            newDate = java.time.Instant.parse(newDateStr)
                    .atZone(java.time.ZoneId.systemDefault())
                    .toLocalDateTime();
        } catch (Exception e) {
            // Fallback to LocalDateTime parsing (for strings without timezone)
            newDate = LocalDateTime.parse(newDateStr);
        }
        
        request.setPickupDate(newDate);
        request.setUpdatedAt(LocalDateTime.now());
        
        PickupRequest updatedRequest = pickupRequestRepository.save(request);
        
        // Send date change email to user
        emailService.sendPickupDateChangeEmail(
            request.getUserEmail(),
            request.getUserName(),
            request.getId(),
            request.getDeviceType(),
            oldDate,
            newDate,
            reason
        );
        
        return updatedRequest;
    }
    
    /**
     * Delete a pickup request
     */
    @Transactional
    public void deletePickupRequest(String id) {
        if (!pickupRequestRepository.existsById(id)) {
            throw new RuntimeException("Pickup request not found with id: " + id);
        }
        pickupRequestRepository.deleteById(id);
    }
}
