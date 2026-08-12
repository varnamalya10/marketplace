package com.example.marketplace.controller;

import com.example.marketplace.model.Orders;
import com.example.marketplace.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private OrderService orderService;

    // Place order
    @PostMapping("/place")
    public ResponseEntity<Orders> placeOrder(@RequestBody Map<String, Object> body) {
        if (body.containsKey("buyerId") && body.containsKey("productId")) {
            Long buyerId = ((Number) body.get("buyerId")).longValue();
            Long productId = ((Number) body.get("productId")).longValue();
            Integer quantity = body.get("quantity") != null ? ((Number) body.get("quantity")).intValue() : 1;
            String address = (String) body.get("address");

            return ResponseEntity.ok(orderService.placeOrder(buyerId, productId, quantity, address));
        }
        
        // Fallback for object binding
        return ResponseEntity.ok(orderService.placeOrder(new Orders(
                (String) body.get("productName"),
                body.get("quantity") != null ? ((Number) body.get("quantity")).intValue() : 1,
                body.get("price") != null ? ((Number) body.get("price")).doubleValue() : 0.0,
                (String) body.get("address")
        )));
    }

    // Get buyer orders
    @GetMapping("/buyer/{buyerId}")
    public ResponseEntity<List<Orders>> getBuyerOrders(@PathVariable Long buyerId) {
        return ResponseEntity.ok(orderService.getOrdersByBuyer(buyerId));
    }

    // Get seller orders
    @GetMapping("/seller/{sellerId}")
    public ResponseEntity<List<Orders>> getSellerOrders(@PathVariable Long sellerId) {
        return ResponseEntity.ok(orderService.getOrdersBySeller(sellerId));
    }

    // Get all orders (Admin)
    @GetMapping("/all")
    public ResponseEntity<List<Orders>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    // Get order by ID
    @GetMapping("/{id}")
    public ResponseEntity<Orders> getOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.getOrderById(id));
    }

    // Update status
    @PutMapping("/{id}/status")
    public ResponseEntity<Orders> updateOrderStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String status = body.get("status");
        return ResponseEntity.ok(orderService.updateOrderStatus(id, status));
    }

    // Cancel order
    @PostMapping("/cancel/{id}")
    public ResponseEntity<Orders> cancelOrder(
            @PathVariable Long id,
            @RequestParam(required = false) Long userId) {
        return ResponseEntity.ok(orderService.cancelOrder(id, userId));
    }
}