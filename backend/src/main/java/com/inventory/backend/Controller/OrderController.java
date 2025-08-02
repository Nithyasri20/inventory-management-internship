package com.inventory.backend.Controller;

import com.inventory.backend.model.Order;
import com.inventory.backend.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import com.inventory.backend.dto.CreateOrderRequest;
import com.inventory.backend.dto.UpdateOrderStatusRequest;
import java.util.Map;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    
    @Autowired
    private OrderService orderService;
    
    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @GetMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<Order>> getOrders() {
        List<Order> orders = orderService.getOrdersByUser();
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/staff")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<List<Order>> getAllOrders() {
        List<Order> orders = orderService.getAllOrders();
        return ResponseEntity.ok(orders);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('USER', 'STAFF')")
    public ResponseEntity<Order> createOrder(@RequestBody CreateOrderRequest request) {
        Order order = orderService.createOrder(request.getProductId(), request.getQuantity());
        return ResponseEntity.status(HttpStatus.CREATED).body(order);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long id, 
                                                  @RequestBody UpdateOrderStatusRequest request) {
        Order updatedOrder = orderService.updateOrderStatus(id, request.getStatus(), request.getNotes());
        
        // Send WebSocket notification to user
        if (updatedOrder.getUser() != null && updatedOrder.getUser().getEmail() != null) {
            messagingTemplate.convertAndSend(
                "/topic/orders/" + updatedOrder.getUser().getEmail(),
                updatedOrder
            );
        }
        
        return ResponseEntity.ok(updatedOrder);
    }

    @GetMapping("/sales")
    @PreAuthorize("hasRole('STAFF')")
    public List<Order> getSales() {
        return orderService.getAllSales();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<Order> getOrder(@PathVariable Long id) {
        Order order = orderService.getOrderById(id);
        if (order == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(order);
    }

    @PostMapping("/sales/filter")
    @PreAuthorize("hasRole('STAFF')")
    public List<Order> filterSales(@RequestBody Map<String, String> filterParams) {
        return orderService.filterSales(filterParams);
    }

    @GetMapping("/sales/stats")
    @PreAuthorize("hasRole('STAFF')")
    public Map<String, Object> getSalesStats() {
        return orderService.getSalesStatistics();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<Void> deleteOrder(@PathVariable Long id) {
        try {
            orderService.deleteOrder(id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(null);
        }
    }
}
