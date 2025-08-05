package com.inventory.backend.repository;

import com.inventory.backend.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByNameContainingIgnoreCase(String name);
    
    @Query("SELECT c FROM Category c LEFT JOIN FETCH c.subCategories WHERE c.active = true")
    List<Category> findByActiveTrue();
    
    @Query("SELECT c FROM Category c LEFT JOIN FETCH c.subCategories WHERE c.parent IS NULL AND c.active = true")
    List<Category> findByParentIsNullAndActiveTrue();
    
    @Query("SELECT c FROM Category c LEFT JOIN FETCH c.subCategories WHERE c.parent.id = :parentId AND c.active = true")
    List<Category> findByParentIdAndActiveTrue(@Param("parentId") Long parentId);
    
    List<Category> findByParentIsNull();
    List<Category> findByParentId(Long parentId);
}
