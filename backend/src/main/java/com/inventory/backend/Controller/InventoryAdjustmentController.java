package com.inventory.backend.Controller;

import com.inventory.backend.model.InventoryAdjustment;
import com.inventory.backend.repository.InventoryAdjustmentRepository;
import com.inventory.backend.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/inventory-adjustments")
public class InventoryAdjustmentController {
    
    @Autowired
    private InventoryAdjustmentRepository adjustmentRepository;
    

    
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<InventoryAdjustment> getAllAdjustments() {
        return adjustmentRepository.findAll();
    }
    
    @GetMapping("/product/{productId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public List<InventoryAdjustment> getAdjustmentsByProduct(@PathVariable Long productId) {
        return adjustmentRepository.findByProductIdOrderByAdjustmentDateDesc(productId);
    }
    
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public List<InventoryAdjustment> getAdjustmentsByUser(@PathVariable Long userId) {
        return adjustmentRepository.findByAdjustedBy_IdOrderByAdjustmentDateDesc(userId);
    }
    
    @GetMapping("/date-range")
    @PreAuthorize("hasRole('ADMIN')")
    public List<InventoryAdjustment> getAdjustmentsByDateRange(
            @RequestParam("start") String startDate,
            @RequestParam("end") String endDate) {
        // Convert date strings to LocalDateTime
        LocalDateTime startDateTime = LocalDateTime.parse(startDate + "T00:00:00");
        LocalDateTime endDateTime = LocalDateTime.parse(endDate + "T23:59:59");
        
        return adjustmentRepository.findByAdjustmentDateBetweenOrderByAdjustmentDateDesc(startDateTime, endDateTime);
    }

    @GetMapping("/recent")
    @PreAuthorize("hasRole('ADMIN')")
    public List<InventoryAdjustment> getRecentAdjustments() {
        return adjustmentRepository.findTop10ByOrderByAdjustmentDateDesc();
    }
}
