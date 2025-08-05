package com.inventory.backend.service;

import com.inventory.backend.model.Category;
import com.inventory.backend.model.InventoryAdjustment;
import com.inventory.backend.model.Product;
import com.inventory.backend.model.User;
import com.inventory.backend.repository.CategoryRepository;
import com.inventory.backend.repository.InventoryAdjustmentRepository;
import com.inventory.backend.repository.ProductRepository;
import com.inventory.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Objects;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;
    
    @Autowired
    private InventoryAdjustmentRepository adjustmentRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private CategoryRepository categoryRepository;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Optional<Product> getProductById(Long id) {
        return productRepository.findById(id);
    }

    public List<Product> searchProductsByName(String name) {
        return productRepository.findByNameContainingIgnoreCase(name);
    }

    @PreAuthorize("hasRole('ADMIN')")
    public Product addProduct(Product product) {
        if (product == null) {
            throw new IllegalArgumentException("Product cannot be null");
        }
        
        if (product.getName() == null || product.getName().isEmpty()) {
            throw new IllegalArgumentException("Product name is required");
        }
        
        if (product.getStock() < 0) {
            throw new IllegalArgumentException("Stock cannot be negative");
        }
        
        if (product.getPrice() < 0) {
            throw new IllegalArgumentException("Price cannot be negative");
        }
        
        if (product.getCategory() == null) {
            throw new IllegalArgumentException("Category is required");
        }
        
        // Check if category exists
        if (product.getCategory() == null || product.getCategory().getId() == null) {
            throw new IllegalArgumentException("Category is required");
        }
        
        // Check if category exists in the database
        if (!categoryRepository.existsById(product.getCategory().getId())) {
            throw new IllegalArgumentException("Invalid category selected");
        }
        
        // Check if category is active
        Category category = categoryRepository.findById(product.getCategory().getId())
            .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        if (!category.isActive()) {
            throw new IllegalArgumentException("Selected category is inactive");
        }
        
        // Check if product name already exists (unique constraint)
        if (productRepository.existsByName(product.getName())) {
            throw new IllegalArgumentException("Product with this name already exists");
        }
        
        return productRepository.save(product);
    }

    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public Product updateProduct(Long id, Product updatedProduct) {
        if (updatedProduct == null) {
            throw new IllegalArgumentException("Updated product data cannot be null");
        }

        if (id == null || id <= 0) {
            throw new IllegalArgumentException("Product ID must be provided and valid");
        }

        Optional<Product> existingProduct = productRepository.findById(id);
        Product product = existingProduct.orElseThrow(() -> 
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found with id: " + id));

        try {
            // Only update fields that are actually provided
            if (updatedProduct.getName() != null && !updatedProduct.getName().trim().isEmpty()) {
                product.setName(updatedProduct.getName().trim());
            }

            // Use Double wrapper class for price
            Double updatedPrice = updatedProduct.getPrice();
            if (updatedPrice != null && updatedPrice >= 0) {
                product.setPrice(updatedPrice);
            }

            // Use Integer wrapper class for stock and threshold
            Integer updatedStock = updatedProduct.getStock();
            Integer currentStock = product.getStock();
            if (updatedStock != null) {
                if (!Objects.equals(updatedStock, currentStock)) { // Use Objects.equals for null-safe comparison
                    trackInventoryAdjustment(product, updatedStock);
                    product.setStock(updatedStock);
                    product.setQuantity(updatedStock); // Update both fields since they're both used
                }
            }

            if (updatedProduct.getDescription() != null) {
                product.setDescription(updatedProduct.getDescription().trim());
            }

            Integer updatedThreshold = updatedProduct.getLowStockThreshold();
            if (updatedThreshold != null && updatedThreshold >= 0) {
                product.setLowStockThreshold(updatedThreshold);
            }

            // Only update category if it's provided and valid
            if (updatedProduct.getCategory() != null && updatedProduct.getCategory().getId() != null) {
                if (!categoryRepository.existsById(updatedProduct.getCategory().getId())) {
                    throw new IllegalArgumentException("Invalid category selected");
                }
                product.setCategory(updatedProduct.getCategory());
            }

            return productRepository.save(product);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, 
                "Failed to update product: " + e.getMessage(), e);
        }
    }

    private void trackInventoryAdjustment(Product product, int newQuantity) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new RuntimeException("User authentication not found");
        }
        
        Object principal = auth.getPrincipal();
        String username;
        if (principal instanceof UserDetails) {
            username = ((UserDetails) principal).getUsername();
        } else if (principal instanceof String) {
            username = (String) principal;
        } else {
            throw new RuntimeException("Invalid user principal type");
        }
        
        int previousStock = product.getStock();
        
        // Fetch the existing user from the database by email
        User adjustedBy = userRepository.findByEmail(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        InventoryAdjustment adjustment = new InventoryAdjustment(
            product,
            previousStock,
            newQuantity,
            adjustedBy,
            "Stock updated"
        );
        adjustmentRepository.save(adjustment);
    }

    @PreAuthorize("hasRole('ADMIN')")
    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found with id: " + id);
        }
        productRepository.deleteById(id);
    }


}
