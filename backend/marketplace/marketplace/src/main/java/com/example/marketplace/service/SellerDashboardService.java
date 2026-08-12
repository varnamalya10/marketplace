package com.example.marketplace.service;

import com.example.marketplace.model.Orders;
import com.example.marketplace.model.Product;
import com.example.marketplace.repository.OrderRepository;
import com.example.marketplace.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class SellerDashboardService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    public Map<String, Object> getSellerDashboardStats(Long sellerId) {
        List<Product> products = productRepository.findBySellerId(sellerId);
        List<Orders> orders = orderRepository.findBySellerIdOrderByOrderDateDesc(sellerId);

        long totalProducts = products.size();
        long totalOrders = orders.size();

        double totalSales = orders.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getStatus()))
                .mapToDouble(o -> o.getTotalAmount() != null ? o.getTotalAmount() : 0.0)
                .sum();

        long pendingOrders = orders.stream()
                .filter(o -> Arrays.asList("PLACED", "CONFIRMED", "PROCESSING", "SHIPPED", "OUT_FOR_DELIVERY").contains(o.getStatus().toUpperCase()))
                .count();

        long deliveredOrders = orders.stream()
                .filter(o -> "DELIVERED".equalsIgnoreCase(o.getStatus()))
                .count();

        long cancelledOrders = orders.stream()
                .filter(o -> "CANCELLED".equalsIgnoreCase(o.getStatus()))
                .count();

        List<Product> lowStockProducts = products.stream()
                .filter(p -> p.getStock() != null && p.getStock() <= 5)
                .collect(Collectors.toList());

        List<Orders> recentOrders = orders.stream().limit(5).collect(Collectors.toList());

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalProducts", totalProducts);
        stats.put("totalOrders", totalOrders);
        stats.put("totalSales", Math.round(totalSales * 100.0) / 100.0);
        stats.put("pendingOrders", pendingOrders);
        stats.put("deliveredOrders", deliveredOrders);
        stats.put("cancelledOrders", cancelledOrders);
        stats.put("lowStockProducts", lowStockProducts);
        stats.put("recentOrders", recentOrders);
        stats.put("products", products);

        return stats;
    }
}
