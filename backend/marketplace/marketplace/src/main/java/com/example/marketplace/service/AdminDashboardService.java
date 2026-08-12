package com.example.marketplace.service;

import com.example.marketplace.model.Orders;
import com.example.marketplace.model.Product;
import com.example.marketplace.model.User;
import com.example.marketplace.repository.OrderRepository;
import com.example.marketplace.repository.ProductRepository;
import com.example.marketplace.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminDashboardService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    public Map<String, Object> getAdminDashboardStats() {
        List<User> users = userRepository.findAll();
        List<Product> products = productRepository.findAll();
        List<Orders> orders = orderRepository.findAll();

        long totalUsers = users.size();
        long totalBuyers = users.stream().filter(u -> "BUYER".equalsIgnoreCase(u.getRole())).count();
        long totalSellers = users.stream().filter(u -> "SELLER".equalsIgnoreCase(u.getRole())).count();
        long totalProducts = products.size();
        long totalOrders = orders.size();

        double totalRevenue = orders.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getStatus()))
                .mapToDouble(o -> o.getTotalAmount() != null ? o.getTotalAmount() : 0.0)
                .sum();

        long pendingOrders = orders.stream()
                .filter(o -> o.getStatus() != null &&
                        Arrays.asList("PLACED", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY")
                                .contains(o.getStatus().toUpperCase()))
                .count();

        long deliveredOrders = orders.stream()
                .filter(o -> "DELIVERED".equalsIgnoreCase(o.getStatus()))
                .count();

        long cancelledOrders = orders.stream()
                .filter(o -> "CANCELLED".equalsIgnoreCase(o.getStatus()))
                .count();

        Map<String, Long> productsByCategory = products.stream()
                .collect(Collectors.groupingBy(
                        p -> p.getCategory() != null ? p.getCategory() : "Uncategorized",
                        Collectors.counting()
                ));

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalBuyers", totalBuyers);
        stats.put("totalSellers", totalSellers);
        stats.put("totalProducts", totalProducts);
        stats.put("totalOrders", totalOrders);
        stats.put("totalRevenue", Math.round(totalRevenue * 100.0) / 100.0);
        stats.put("pendingOrders", pendingOrders);
        stats.put("deliveredOrders", deliveredOrders);
        stats.put("cancelledOrders", cancelledOrders);
        stats.put("productsByCategory", productsByCategory);

        return stats;
    }
}
