package com.inventory.backend.Controller;

import com.inventory.backend.model.Product;
import com.inventory.backend.model.InventoryAdjustment;
import com.inventory.backend.model.Category;
import com.inventory.backend.repository.ProductRepository;
import com.inventory.backend.repository.InventoryAdjustmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.http.ResponseEntity;
import org.springframework.dao.DataAccessException;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private InventoryAdjustmentRepository adjustmentRepository;

    @GetMapping("/inventory-trends")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getInventoryTrends() {
        try {
            List<Product> products = productRepository.findAll();
            List<InventoryAdjustment> adjustments = adjustmentRepository.findTop50ByOrderByAdjustmentDateDesc();

            // Calculate inventory trends
            Map<String, Object> trends = new HashMap<>();
            
            // Inventory levels by category
            Map<String, Integer> inventoryByCategory = products.stream()
                .filter(p -> p.getCategory() != null)
                .collect(Collectors.groupingBy(
                    p -> p.getCategory().getName(),
                    Collectors.summingInt(Product::getStock)
                ));

            // Recent inventory adjustments
            List<Map<String, Object>> recentAdjustments = adjustments.stream()
                .map(adjustment -> {
                    Map<String, Object> adjustmentMap = new HashMap<>();
                    if (adjustment.getProduct() != null) {
                        adjustmentMap.put("product", adjustment.getProduct().getName());
                        adjustmentMap.put("previousStock", adjustment.getPreviousQuantity());
                        adjustmentMap.put("newStock", adjustment.getNewQuantity());
                        adjustmentMap.put("adjustmentDate", adjustment.getAdjustmentDate().toString());
                        adjustmentMap.put("reason", adjustment.getReason());
                    }
                    return adjustmentMap;
                })
                .collect(Collectors.toList());

            // Low stock alert products
            List<Map<String, Object>> lowStockProducts = products.stream()
                .filter(p -> p.getStock() <= p.getLowStockThreshold())
                .map(p -> {
                    Map<String, Object> productMap = new HashMap<>();
                    productMap.put("name", p.getName());
                    productMap.put("stock", p.getStock());
                    productMap.put("threshold", p.getLowStockThreshold());
                    if (p.getCategory() != null) {
                        productMap.put("category", p.getCategory().getName());
                    } else {
                        productMap.put("category", "N/A");
                    }
                    return productMap;
                })
                .collect(Collectors.toList());

            trends.put("inventoryByCategory", inventoryByCategory);
            trends.put("recentAdjustments", recentAdjustments);
            trends.put("lowStockProducts", lowStockProducts);

            return ResponseEntity.ok(trends);
        } catch (DataAccessException e) {
            return ResponseEntity.status(500).body("Error fetching analytics data: " + e.getMessage());
        }
    }

    @GetMapping("/stock-levels")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getStockLevels() {
        try {
            List<Product> products = productRepository.findAll();
            
            // Calculate stock levels
            Map<String, Object> stockLevels = new HashMap<>();
            
            // Total stock value
            double totalStockValue = products.stream()
                .mapToDouble((Product p) -> (double) p.getStock())
                .sum();

            // Products by stock value
            List<Map<String, Object>> productsByValue = products.stream()
                .sorted(Comparator.comparingDouble((Product p) -> (double) p.getStock()).reversed())
                .limit(10)
                .map((Product p) -> {
                    Map<String, Object> productMap = new HashMap<>();
                    productMap.put("name", p.getName());
                    productMap.put("value", (double) p.getStock());
                    productMap.put("stock", p.getStock());
                    return productMap;
                })
                .collect(Collectors.toList());

            stockLevels.put("totalStockValue", totalStockValue);
            stockLevels.put("productsByValue", productsByValue);

            return ResponseEntity.ok(stockLevels);
        } catch (DataAccessException e) {
            return ResponseEntity.status(500).body("Error fetching stock levels: " + e.getMessage());
        }
    }

    @GetMapping("/inventory-metrics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getInventoryMetrics() {
        try {
            List<Product> products = productRepository.findAll();
            
            Map<String, Object> metrics = new HashMap<>();
            
            // Total products
            metrics.put("totalProducts", products.size());
            
            // Total quantity
            metrics.put("totalQuantity", products.stream().mapToInt(Product::getStock).sum());
            
            // Average stock level
            double averageStock = products.stream()
                .mapToInt(Product::getStock)
                .average()
                .orElse(0);
            metrics.put("averageStock", averageStock);
            
            // Stock value metrics
            double totalStockValue = products.stream()
                .mapToDouble(p -> p.getPrice() * p.getStock())
                .sum();
            metrics.put("totalStockValue", totalStockValue);

            return ResponseEntity.ok(metrics);
        } catch (DataAccessException e) {
            return ResponseEntity.status(500).body("Error fetching inventory metrics: " + e.getMessage());
        }
    }
}
