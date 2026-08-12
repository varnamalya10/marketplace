package com.example.marketplace.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class RootController {

    @GetMapping("/")
    public ResponseEntity<Map<String, Object>> rootWelcome() {
        return ResponseEntity.ok(Map.of(
                "app", "CRAFTIQUE Marketplace REST API",
                "status", "RUNNING",
                "frontendUrl", "http://localhost:5173",
                "message", "Welcome to CRAFTIQUE API. Please open http://localhost:5173 in your browser to view the marketplace website."
        ));
    }
}
