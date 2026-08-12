package com.example.marketplace.repository;

import com.example.marketplace.model.Shipment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ShipmentRepository extends JpaRepository<Shipment, Long> {
    Optional<Shipment> findByOrderId(Long orderId);
    boolean existsByOrderId(Long orderId);
}
