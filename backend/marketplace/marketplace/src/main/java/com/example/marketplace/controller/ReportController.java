package com.example.marketplace.controller;

import com.example.marketplace.model.Orders;
import com.example.marketplace.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportController {

    @Autowired
    private OrderService orderService;

    @GetMapping("/sales")
    public ResponseEntity<Map<String, Object>> getSalesReport(
            @RequestParam(required = false) String fromDate,
            @RequestParam(required = false) String toDate) {

        List<Orders> allOrders = orderService.getAllOrders();

        LocalDateTime from = null;
        LocalDateTime to = null;

        try {
            if (fromDate != null && !fromDate.isEmpty()) {
                from = LocalDateTime.parse(fromDate.contains("T") ? fromDate : fromDate + "T00:00:00");
            }
            if (toDate != null && !toDate.isEmpty()) {
                to = LocalDateTime.parse(toDate.contains("T") ? toDate : toDate + "T23:59:59");
            }
        } catch (DateTimeParseException e) {
            // Ignore parse errors, fallback to all dates
        }

        final LocalDateTime start = from;
        final LocalDateTime end = to;

        List<Orders> filtered = allOrders.stream()
                .filter(o -> {
                    if (o.getOrderDate() == null) return true;
                    if (start != null && o.getOrderDate().isBefore(start)) return false;
                    if (end != null && o.getOrderDate().isAfter(end)) return false;
                    return true;
                })
                .collect(Collectors.toList());

        long totalOrders = filtered.size();
        long totalProductsSold = filtered.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getStatus()))
                .mapToInt(o -> o.getQuantity() != null ? o.getQuantity() : 1)
                .sum();

        double totalSalesRevenue = filtered.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getStatus()))
                .mapToDouble(o -> o.getTotalAmount() != null ? o.getTotalAmount() : 0.0)
                .sum();

        Map<String, Object> report = new HashMap<>();
        report.put("fromDate", fromDate);
        report.put("toDate", toDate);
        report.put("totalOrders", totalOrders);
        report.put("totalProductsSold", totalProductsSold);
        report.put("totalSalesRevenue", Math.round(totalSalesRevenue * 100.0) / 100.0);
        report.put("orders", filtered);

        return ResponseEntity.ok(report);
    }
}
