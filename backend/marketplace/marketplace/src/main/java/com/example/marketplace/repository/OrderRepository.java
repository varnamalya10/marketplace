package com.example.marketplace.repository;

import com.example.marketplace.model.Orders;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderRepository extends JpaRepository<Orders, Long> {
    List<Orders> findByBuyerIdOrderByOrderDateDesc(Long buyerId);
    List<Orders> findBySellerIdOrderByOrderDateDesc(Long sellerId);
    List<Orders> findByBuyerIdAndProductIdAndStatus(Long buyerId, Long productId, String status);
    List<Orders> findByStatus(String status);
    List<Orders> findAllByOrderByOrderDateDesc();
}