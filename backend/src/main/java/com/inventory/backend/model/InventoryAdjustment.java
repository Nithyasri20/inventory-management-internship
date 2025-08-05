package com.inventory.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Entity
public class InventoryAdjustment {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    // No-argument constructor required by JPA
    public InventoryAdjustment() {
        // Default constructor for JPA
    }
    
    @ManyToOne
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;
    
    private int previousQuantity;
    private int newQuantity;
    private int adjustmentQuantity;
    
    @Column(nullable = false)
    private LocalDateTime adjustmentDate;
    
    @ManyToOne
    @JoinColumn(name = "adjusted_by", nullable = false)
    private User adjustedBy;
    
    private String reason;
    
    @Column(columnDefinition = "boolean default true")
    private boolean active = true;
    
    public InventoryAdjustment(Product product, int previousQuantity, int newQuantity, User adjustedBy, String reason) {
        this.product = product;
        this.previousQuantity = previousQuantity;
        this.newQuantity = newQuantity;
        this.adjustmentQuantity = newQuantity - previousQuantity;
        this.adjustedBy = adjustedBy;
        this.reason = reason;
        this.adjustmentDate = LocalDateTime.now();
    }
}
