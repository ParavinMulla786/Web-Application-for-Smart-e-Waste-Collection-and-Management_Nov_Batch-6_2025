package com.ewaste.repository;

import com.ewaste.model.PickupRequest;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository interface for PickupRequest entity
 */
@Repository
public interface PickupRequestRepository extends MongoRepository<PickupRequest, String> {
    
    /**
     * Find all pickup requests by user ID
     */
    List<PickupRequest> findByUserId(String userId);
    
    /**
     * Find pickup requests by status
     */
    List<PickupRequest> findByStatus(String status);
    
    /**
     * Find pickup requests by user email
     */
    List<PickupRequest> findByUserEmail(String userEmail);
}
