package com.inventory.backend.Controller;

import com.inventory.backend.model.Product;
import com.inventory.backend.service.StockAlertService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stock")
@CrossOrigin(origins = "http://localhost:3000")
public class StockAlertController {

    @Autowired
    private StockAlertService stockAlertService;

    @GetMapping("/low-stock")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<List<Product>> getLowStockProducts() {
        List<Product> lowStockProducts = stockAlertService.getLowStockProducts();
        return ResponseEntity.ok(lowStockProducts);
    }

    @GetMapping("/critical-stock")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<List<Product>> getCriticalStockProducts() {
        List<Product> criticalStockProducts = stockAlertService.getCriticalStockProducts();
        return ResponseEntity.ok(criticalStockProducts);
    }

    @GetMapping("/report")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<List<Product>> getFullStockReport() {
        List<Product> stockReport = stockAlertService.getFullStockReport();
        return ResponseEntity.ok(stockReport);
    }

    @GetMapping("/report/category/{categoryId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    public ResponseEntity<List<Product>> getCategoryStockReport(@PathVariable Long categoryId) {
        List<Product> categoryReport = stockAlertService.getCategoryStockReport(categoryId);
        return ResponseEntity.ok(categoryReport);
    }
}
