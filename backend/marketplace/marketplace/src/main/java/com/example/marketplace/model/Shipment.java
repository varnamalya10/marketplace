package com.example.marketplace.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Shipment entity — created when a seller marks an order as shipped.
 * One-to-one with Orders.
 */
@Entity
@Table(name = "shipments")
public class Shipment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "order_id", unique = true, nullable = false)
    @JsonIgnoreProperties({"buyer", "seller", "product", "address"})
    private Orders order;

    private String trackingNumber;

    private String courierPartner; // e.g. Bluedart, DTDC, India Post, Other

    /**
     * Shipment status — independent of order status to allow fine-grained tracking.
     * NOT_SHIPPED | SHIPPED | IN_TRANSIT | OUT_FOR_DELIVERY | DELIVERED | FAILED_DELIVERY | RETURNED
     */
    private String shipmentStatus = "SHIPPED";

    private LocalDateTime shippedAt;

    private LocalDate expectedDelivery;

    private LocalDate actualDelivery;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "shipped_by_id")
    @JsonIgnoreProperties({"password", "bio", "address", "phone", "active"})
    private User shippedBy; // The seller who shipped it

    @Column(length = 1000)
    private String notes;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (shipmentStatus == null) shipmentStatus = "SHIPPED";
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // ── Getters & Setters ───────────────────────────────────────────────

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Orders getOrder() { return order; }
    public void setOrder(Orders order) { this.order = order; }

    public String getTrackingNumber() { return trackingNumber; }
    public void setTrackingNumber(String trackingNumber) { this.trackingNumber = trackingNumber; }

    public String getCourierPartner() { return courierPartner; }
    public void setCourierPartner(String courierPartner) { this.courierPartner = courierPartner; }

    public String getShipmentStatus() { return shipmentStatus; }
    public void setShipmentStatus(String shipmentStatus) { this.shipmentStatus = shipmentStatus; }

    public LocalDateTime getShippedAt() { return shippedAt; }
    public void setShippedAt(LocalDateTime shippedAt) { this.shippedAt = shippedAt; }

    public LocalDate getExpectedDelivery() { return expectedDelivery; }
    public void setExpectedDelivery(LocalDate expectedDelivery) { this.expectedDelivery = expectedDelivery; }

    public LocalDate getActualDelivery() { return actualDelivery; }
    public void setActualDelivery(LocalDate actualDelivery) { this.actualDelivery = actualDelivery; }

    public User getShippedBy() { return shippedBy; }
    public void setShippedBy(User shippedBy) { this.shippedBy = shippedBy; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
