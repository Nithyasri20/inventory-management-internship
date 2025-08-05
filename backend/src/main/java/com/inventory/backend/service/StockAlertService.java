package com.inventory.backend.service;

import com.inventory.backend.model.Product;
import com.inventory.backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StockAlertService {
    
    @Autowired
    private ProductRepository productRepository;

    public List<Product> getLowStockProducts() {
        return productRepository.findLowStockProducts();
    }

    public List<Product> getCriticalStockProducts() {
        return productRepository.findByStockLessThanEqual(0);
    }

    public List<Product> getCategoryStockReport(Long categoryId) {
        return productRepository.findByCategory_Id(categoryId);
    }

    public List<Product> getFullStockReport() {
        return productRepository.findAll();
    }
}
