package com.ewaste.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

/**
 * PickupRequest Entity
 * Stores e-waste pickup requests submitted by users
 */
@Data
@Document(collection = "pickup_requests")
public class PickupRequest {
    
    @Id
    private String id;
    
    // User information
    private String userId;
    private String userName;
    private String userEmail;
    
    // E-waste details
    private String deviceType; // Laptop, Mobile, TV, etc.
    private String brand;
    private String model;
    private String condition; // Working, Damaged, Dead
    private Integer quantity;
    
    // Pickup details
    private String pickupAddress;
    private String remarks;
    private List<String> images; // Image URLs/paths
    private LocalDateTime pickupDate; // Preferred/Scheduled pickup date
    
    // Request status
    private String status; // PENDING, APPROVED, REJECTED, IN_PROGRESS, RESOLVED
    private String adminNotes;
    private String assignedTo; // Admin who is handling the request
    
    // Timestamps
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public PickupRequest() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        this.status = "PENDING";
    }
}
