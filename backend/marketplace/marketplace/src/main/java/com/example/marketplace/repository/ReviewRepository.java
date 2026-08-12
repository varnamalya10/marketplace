package com.example.marketplace.repository;

import com.example.marketplace.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByProductIdOrderByCreatedAtDesc(Long productId);
    List<Review> findByBuyerId(Long buyerId);
    Optional<Review> findByBuyerIdAndProductId(Long buyerId, Long productId);
    Boolean existsByBuyerIdAndProductId(Long buyerId, Long productId);
}
