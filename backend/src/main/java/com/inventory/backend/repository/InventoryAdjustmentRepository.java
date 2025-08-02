package com.inventory.backend.repository;

import com.inventory.backend.model.InventoryAdjustment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface InventoryAdjustmentRepository extends JpaRepository<InventoryAdjustment, UUID> {
    List<InventoryAdjustment> findByProductIdOrderByAdjustmentDateDesc(Long productId);
    List<InventoryAdjustment> findByAdjustedBy_IdOrderByAdjustmentDateDesc(Long userId);
    List<InventoryAdjustment> findByAdjustmentDateBetweenOrderByAdjustmentDateDesc(LocalDateTime startDate, LocalDateTime endDate);
    List<InventoryAdjustment> findTop10ByOrderByAdjustmentDateDesc();
    List<InventoryAdjustment> findTop50ByOrderByAdjustmentDateDesc();
}
