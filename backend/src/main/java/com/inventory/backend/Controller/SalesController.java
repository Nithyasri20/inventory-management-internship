package com.inventory.backend.Controller;

import com.inventory.backend.model.Order;
import com.inventory.backend.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/sales")
public class SalesController {
    
    @Autowired
    private OrderService orderService;

    @GetMapping
    @PreAuthorize("hasRole('STAFF')")
    public List<Order> getAllSales() {
        return orderService.getAllSales();
    }

    @PostMapping("/filter")
    @PreAuthorize("hasRole('STAFF')")
    public List<Order> filterSales(@RequestBody Map<String, String> filterParams) {
        return orderService.filterSales(filterParams);
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('STAFF')")
    public Map<String, Object> getSalesStatistics() {
        return orderService.getSalesStatistics();
    }
}
