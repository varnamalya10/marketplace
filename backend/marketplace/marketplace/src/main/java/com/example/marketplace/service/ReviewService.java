package com.example.marketplace.service;

import com.example.marketplace.exception.BadRequestException;
import com.example.marketplace.exception.ResourceNotFoundException;
import com.example.marketplace.exception.UnauthorizedException;
import com.example.marketplace.model.Orders;
import com.example.marketplace.model.Product;
import com.example.marketplace.model.Review;
import com.example.marketplace.model.User;
import com.example.marketplace.repository.OrderRepository;
import com.example.marketplace.repository.ProductRepository;
import com.example.marketplace.repository.ReviewRepository;
import com.example.marketplace.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderRepository orderRepository;

    public List<Review> getReviewsByProduct(Long productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId);
    }

    public Map<String, Object> getProductReviewSummary(Long productId) {
        List<Review> reviews = getReviewsByProduct(productId);
        int totalReviews = reviews.size();
        double averageRating = totalReviews > 0
                ? reviews.stream().mapToInt(Review::getRating).average().orElse(0.0)
                : 0.0;

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalReviews", totalReviews);
        summary.put("averageRating", Math.round(averageRating * 10.0) / 10.0);
        summary.put("reviews", reviews);
        return summary;
    }

    public Review addReview(Long buyerId, Long productId, Integer rating, String comment) {
        if (rating == null || rating < 1 || rating > 5) {
            throw new BadRequestException("Rating must be between 1 and 5");
        }

        User buyer = userRepository.findById(buyerId)
                .orElseThrow(() -> new ResourceNotFoundException("Buyer not found with ID: " + buyerId));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + productId));

        // Requirement: Check if buyer has purchased product and order status is DELIVERED
        List<Orders> deliveredOrders = orderRepository.findByBuyerIdAndProductIdAndStatus(buyerId, productId, "DELIVERED");
        if (deliveredOrders.isEmpty()) {
            throw new BadRequestException("You can only review products that you have purchased and received (DELIVERED)");
        }

        if (reviewRepository.existsByBuyerIdAndProductId(buyerId, productId)) {
            Review existing = reviewRepository.findByBuyerIdAndProductId(buyerId, productId).get();
            existing.setRating(rating);
            existing.setComment(comment);
            return reviewRepository.save(existing);
        }

        Review review = new Review(buyer, product, rating, comment);
        return reviewRepository.save(review);
    }

    public Review updateReview(Long reviewId, Long buyerId, Integer rating, String comment) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with ID: " + reviewId));

        if (!review.getBuyer().getId().equals(buyerId)) {
            throw new UnauthorizedException("You can only edit your own reviews");
        }

        if (rating != null && (rating < 1 || rating > 5)) {
            throw new BadRequestException("Rating must be between 1 and 5");
        }

        if (rating != null) review.setRating(rating);
        if (comment != null) review.setComment(comment);

        return reviewRepository.save(review);
    }

    public void deleteReview(Long reviewId, Long userId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with ID: " + reviewId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        if (!review.getBuyer().getId().equals(userId) && !"ADMIN".equalsIgnoreCase(user.getRole())) {
            throw new UnauthorizedException("Unauthorized to delete this review");
        }

        reviewRepository.deleteById(reviewId);
    }
}
