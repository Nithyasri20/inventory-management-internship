package com.inventory.backend.service;

import com.inventory.backend.model.Order;
import com.inventory.backend.model.Product;
import com.inventory.backend.model.User;
import com.inventory.backend.repository.OrderRepository;
import com.inventory.backend.repository.ProductRepository;
import com.inventory.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Autowired
    public OrderService(OrderRepository orderRepository, ProductRepository productRepository, UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    public List<Order> getOrdersByUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        
        return orderRepository.findByUserOrderByCreatedAtDesc(user);
    }

    @PreAuthorize("hasRole('STAFF')")
    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    @PreAuthorize("hasRole('STAFF')")
    public Order updateOrderStatus(Long orderId, String status, String notes) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        // Validate status before updating
        if (!status.equals("pending") && !status.equals("processing") && 
            !status.equals("completed") && !status.equals("cancelled")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid order status");
        }

        // Update order status and notes
        order.setStatus(status);
        order.setNotes(notes);
        
        // Check if status is COMPLETED and update product stock
        if (status.equals("completed") && order.getProduct() != null) {
            Product product = order.getProduct();
            product.setStock(product.getStock() - order.getQuantity());
            productRepository.save(product);
        }
        
        return orderRepository.save(order);
    }

    public Order createOrder(Long productId, int quantity) {
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userRepository.findByEmail(auth.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (product.getStock() < quantity) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Insufficient stock");
        }

        Order order = new Order(product, user, quantity);
        return orderRepository.save(order);
    }

    @PreAuthorize("hasRole('STAFF')")
    public List<Order> getAllSales() {
        return orderRepository.findAllWithUserByOrderByCreatedAtDesc();
    }

    @PreAuthorize("hasRole('STAFF')")
    public Order getOrderById(Long id) {
        return orderRepository.findByIdWithUser(id);
    }

    @PreAuthorize("hasRole('STAFF')")
    public List<Order> filterSales(Map<String, String> filterParams) {
        String startDate = filterParams.get("startDate");
        String endDate = filterParams.get("endDate");
        String status = filterParams.get("status");
        
        return orderRepository.findByFilters(startDate, endDate, status);
    }

    @PreAuthorize("hasRole('STAFF')")
    public Map<String, Object> getSalesStatistics() {
        List<Order> orders = orderRepository.findAllByOrderByCreatedAtDesc();
        
        double totalRevenue = orders.stream()
            .mapToDouble(Order::getTotalAmount)
            .sum();
            
        long completedSales = orders.stream()
            .filter(order -> "completed".equals(order.getStatus()))
            .count();
            
        long pendingSales = orders.stream()
            .filter(order -> "pending".equals(order.getStatus()))
            .count();
            
        long cancelledSales = orders.stream()
            .filter(order -> "cancelled".equals(order.getStatus()))
            .count();
            
        return Map.of(
            "totalRevenue", totalRevenue,
            "completedSales", completedSales,
            "pendingSales", pendingSales,
            "cancelledSales", cancelledSales
        );
    }

    @PreAuthorize("hasRole('STAFF')")
    public void deleteOrder(Long id) {
        Order order = orderRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));

        // If order is completed, restore the stock
        if ("completed".equals(order.getStatus()) && order.getProduct() != null) {
            Product product = order.getProduct();
            product.setStock(product.getStock() + order.getQuantity());
            productRepository.save(product);
        }

        orderRepository.delete(order);
    }
}
