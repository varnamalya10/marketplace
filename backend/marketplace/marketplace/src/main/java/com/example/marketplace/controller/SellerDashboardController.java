package com.example.marketplace.controller;

import com.example.marketplace.service.SellerDashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/seller/dashboard")
@CrossOrigin(origins = "*")
public class SellerDashboardController {

    @Autowired
    private SellerDashboardService sellerDashboardService;

    @GetMapping("/{sellerId}")
    public ResponseEntity<Map<String, Object>> getDashboardStats(@PathVariable Long sellerId) {
        return ResponseEntity.ok(sellerDashboardService.getSellerDashboardStats(sellerId));
    }
}
