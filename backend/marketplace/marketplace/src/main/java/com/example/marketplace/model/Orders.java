package com.example.marketplace.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
public class Orders {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "buyer_id")
    @JsonIgnoreProperties({"password", "bio", "address", "phone", "createdAt", "active"})
    private User buyer;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "seller_id")
    @JsonIgnoreProperties({"password", "bio", "address", "phone", "createdAt", "active"})
    private User seller;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "product_id")
    @JsonIgnoreProperties({"description", "seller", "categoryEntity", "createdAt", "featured", "status"})
    private Product product;

    private String productName;

    private Integer quantity = 1;

    private Double price; // Unit price

    private Double totalAmount;

    @Column(length = 1000)
    private String address;

    private String status = "PLACED"; // PLACED, CONFIRMED, PROCESSING, SHIPPED, OUT_FOR_DELIVERY, DELIVERED, CANCELLED

    private LocalDateTime orderDate;

    @PrePersist
    protected void onCreate() {
        if (orderDate == null) {
            orderDate = LocalDateTime.now();
        }
        if (status == null) {
            status = "PLACED";
        }
        if (totalAmount == null && price != null && quantity != null) {
            totalAmount = price * quantity;
        }
    }

    public Orders() {}

    public Orders(String productName, Integer quantity, Double price, String address) {
        this.productName = productName;
        this.quantity = quantity;
        this.price = price;
        this.address = address;
        this.totalAmount = price != null && quantity != null ? price * quantity : price;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getBuyer() { return buyer; }
    public void setBuyer(User buyer) { this.buyer = buyer; }

    public User getSeller() { return seller; }
    public void setSeller(User seller) { this.seller = seller; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }

    public String getProductName() {
        if (productName != null) return productName;
        if (product != null) return product.getName();
        return null;
    }
    public void setProductName(String productName) { this.productName = productName; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }

    public Double getTotalAmount() {
        if (totalAmount != null) return totalAmount;
        if (price != null && quantity != null) return price * quantity;
        return price;
    }
    public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getOrderDate() { return orderDate; }
    public void setOrderDate(LocalDateTime orderDate) { this.orderDate = orderDate; }
}