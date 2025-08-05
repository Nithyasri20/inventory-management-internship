package com.inventory.backend.Controller;

import com.inventory.backend.dto.CategoryDTO;
import com.inventory.backend.dto.ResponseError;
import com.inventory.backend.model.Category;
import com.inventory.backend.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.persistence.EntityNotFoundException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "http://localhost:5173")
public class CategoryController {

    @Autowired
    private CategoryRepository categoryRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<List<Category>> getAllCategories() {
        try {
            List<Category> categories = categoryRepository.findByActiveTrue();
            return ResponseEntity.ok(categories);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Collections.emptyList());
        }
    }

    @GetMapping("/root")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<List<Category>> getRootCategories() {
        try {
            List<Category> categories = categoryRepository.findByParentIsNullAndActiveTrue();
            return ResponseEntity.ok(categories);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Collections.emptyList());
        }
    }

    @GetMapping("/{id}/subcategories")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<List<Category>> getSubCategories(@PathVariable Long id) {
        try {
            List<Category> categories = categoryRepository.findByParentIdAndActiveTrue(id);
            return ResponseEntity.ok(categories);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Collections.emptyList());
        }
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addCategory(@RequestBody CategoryDTO categoryDTO, HttpServletRequest request) {
        try {
            if (categoryDTO == null) {
                throw new EntityNotFoundException("Category DTO cannot be null");
            }
            
            Category category = new Category();
            category.setName(categoryDTO.getName());
            category.setDescription(categoryDTO.getDescription());
            
            // Use Long wrapper class for parent category ID
            Long parentCategoryId = categoryDTO.getParentCategoryId();
            if (parentCategoryId != null) {
                Optional<Category> parentCategory = categoryRepository.findById(parentCategoryId);
                if (parentCategory.isPresent()) {
                    category.setParent(parentCategory.get());
                }
            }
            
            Category savedCategory = categoryRepository.save(category);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedCategory);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ResponseError(HttpStatus.NOT_FOUND.value(), e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ResponseError(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Failed to add category: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateCategory(@PathVariable Long id, @RequestBody CategoryDTO categoryDTO) {
        try {
            if (categoryDTO == null) {
                throw new EntityNotFoundException("Category DTO cannot be null");
            }
            
            Category existingCategory = categoryRepository.findById(id)
                    .orElseThrow(() -> new EntityNotFoundException("Category not found"));
            
            // Only update if values are provided
            if (categoryDTO.getName() != null) {
                existingCategory.setName(categoryDTO.getName());
            }
            if (categoryDTO.getDescription() != null) {
                existingCategory.setDescription(categoryDTO.getDescription());
            }
            
            // Only update parent if new parent ID is provided
            Long parentCategoryId = categoryDTO.getParentCategoryId();
            if (parentCategoryId != null) {
                Optional<Category> parentCategory = categoryRepository.findById(parentCategoryId);
                if (parentCategory.isPresent()) {
                    existingCategory.setParent(parentCategory.get());
                }
            }
            
            Category updatedCategory = categoryRepository.save(existingCategory);
            return ResponseEntity.ok(updatedCategory);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ResponseError(HttpStatus.NOT_FOUND.value(), e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ResponseError(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Failed to update category: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id) {
        try {
            Category category = categoryRepository.findById(id)
                    .orElseThrow(() -> new EntityNotFoundException("Category not found"));
            
            // Check if category has any subcategories before deleting
            List<Category> subcategories = categoryRepository.findByParentIdAndActiveTrue(id);
            if (!subcategories.isEmpty()) {
                throw new EntityNotFoundException("Cannot delete category with subcategories");
            }
            
            // Soft delete by setting active to false instead of actually deleting
            category.setActive(false);
            categoryRepository.save(category);
            
            return ResponseEntity.ok().build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ResponseError(HttpStatus.NOT_FOUND.value(), e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new ResponseError(HttpStatus.INTERNAL_SERVER_ERROR.value(), "Failed to delete category: " + e.getMessage()));
        }
    }
}
