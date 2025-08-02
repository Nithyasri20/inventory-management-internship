package com.inventory.backend.config;

import com.inventory.backend.model.Category;
import com.inventory.backend.model.Product;
import com.inventory.backend.model.User;
import com.inventory.backend.model.Role;
import com.inventory.backend.repository.CategoryRepository;
import com.inventory.backend.repository.ProductRepository;
import com.inventory.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Component
public class DataInitializer implements CommandLineRunner {
    
    @Autowired
    private CategoryRepository categoryRepository;
    
    @Autowired
    private ProductRepository productRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Create categories with descriptions
        Category electronics = new Category();
        electronics.setName("Electronics");
        electronics.setDescription("Electronics and gadgets");
        
        Category clothing = new Category();
        clothing.setName("Clothing");
        clothing.setDescription("Apparel and accessories");
        
        Category books = new Category();
        books.setName("Books");
        books.setDescription("Books and educational materials");
        
        // Save categories and get the saved entities
        electronics = categoryRepository.save(electronics);
        clothing = categoryRepository.save(clothing);
        books = categoryRepository.save(books);

        // Create test products with all required fields
        Product laptop = new Product();
        laptop.setName("Laptop");
        laptop.setStock(10);
        laptop.setPrice(999.99);
        laptop.setDescription("High-performance laptop with latest specifications");
        laptop.setLowStockThreshold(3);
        laptop.setCategory(electronics);

        Product tshirt = new Product();
        tshirt.setName("T-Shirt");
        tshirt.setStock(50);
        tshirt.setPrice(19.99);
        tshirt.setDescription("Comfortable cotton t-shirt in various sizes");
        tshirt.setLowStockThreshold(10);
        tshirt.setCategory(clothing);

        Product book = new Product();
        book.setName("Programming Book");
        book.setStock(30);
        book.setPrice(29.99);
        book.setDescription("Comprehensive programming guide for beginners");
        book.setLowStockThreshold(5);
        book.setCategory(books);

        // Check if products already exist before saving
    if (!productRepository.existsByName("Laptop")) {
        productRepository.save(laptop);
    }
    if (!productRepository.existsByName("T-Shirt")) {
        productRepository.save(tshirt);
    }
    if (!productRepository.existsByName("Programming Book")) {
        productRepository.save(book);
    }

        // Create test user if it doesn't exist
        if (userRepository.findByEmail("test@example.com").isEmpty()) {
            User user = new User();
            user.setEmail("test@example.com");
            user.setPassword(passwordEncoder.encode("password123"));
            user.setRole(Role.USER);
            user.setUsername("TestUser");
            userRepository.save(user);
        }
    }
}
