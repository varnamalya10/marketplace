package com.example.marketplace.controller;

import com.example.marketplace.model.Review;
import com.example.marketplace.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "*")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @GetMapping("/product/{productId}")
    public ResponseEntity<Map<String, Object>> getProductReviews(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getProductReviewSummary(productId));
    }

    @PostMapping
    public ResponseEntity<Review> addReview(@RequestBody Map<String, Object> body) {
        Long buyerId = ((Number) body.get("buyerId")).longValue();
        Long productId = ((Number) body.get("productId")).longValue();
        Integer rating = ((Number) body.get("rating")).intValue();
        String comment = (String) body.get("comment");
        return ResponseEntity.ok(reviewService.addReview(buyerId, productId, rating, comment));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Review> updateReview(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        Long buyerId = ((Number) body.get("buyerId")).longValue();
        Integer rating = body.get("rating") != null ? ((Number) body.get("rating")).intValue() : null;
        String comment = (String) body.get("comment");
        return ResponseEntity.ok(reviewService.updateReview(id, buyerId, rating, comment));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteReview(
            @PathVariable Long id,
            @RequestParam Long userId) {
        reviewService.deleteReview(id, userId);
        return ResponseEntity.ok(Map.of("message", "Review deleted successfully"));
    }
}
