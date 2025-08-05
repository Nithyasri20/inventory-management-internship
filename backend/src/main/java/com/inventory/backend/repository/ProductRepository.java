package com.inventory.backend.repository;

import com.inventory.backend.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByNameContainingIgnoreCase(String name);
    
    // Using a simpler method name that Spring Data JPA can parse
    @Query("SELECT p FROM Product p WHERE p.stock <= p.lowStockThreshold")
    List<Product> findLowStockProducts();
    
    List<Product> findByStockLessThanEqual(int stock);
    List<Product> findByCategory_Id(Long categoryId);
    
    boolean existsByName(String name);
}