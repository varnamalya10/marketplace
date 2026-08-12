package com.example.marketplace.service;

import com.example.marketplace.exception.BadRequestException;
import com.example.marketplace.exception.ResourceNotFoundException;
import com.example.marketplace.model.*;
import com.example.marketplace.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private OrderStatusHistoryRepository statusHistoryRepository;

    @Autowired
    private ShipmentRepository shipmentRepository;

    @Transactional
    public Orders placeOrder(Long buyerId, Long productId, Integer quantity, String address) {
        int qty = (quantity != null && quantity > 0) ? quantity : 1;

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + productId));

        if (!"ACTIVE".equalsIgnoreCase(product.getStatus())) {
            throw new BadRequestException("Product is unavailable for order");
        }

        if (product.getStock() < qty) {
            throw new BadRequestException("Insufficient stock. Only " + product.getStock() + " items available.");
        }

        User buyer = userRepository.findById(buyerId)
                .orElseThrow(() -> new ResourceNotFoundException("Buyer not found with ID: " + buyerId));

        User seller = product.getSeller();

        // 1. Deduct Inventory Stock
        product.setStock(product.getStock() - qty);
        productRepository.save(product);

        // 2. Create Order
        Orders order = new Orders();
        order.setBuyer(buyer);
        order.setSeller(seller);
        order.setProduct(product);
        order.setProductName(product.getName());
        order.setQuantity(qty);
        order.setPrice(product.getPrice());
        order.setTotalAmount(product.getPrice() * qty);
        order.setAddress(address != null ? address : buyer.getAddress());
        order.setStatus("PLACED");

        Orders savedOrder = orderRepository.save(order);

        // 3. Record status history
        statusHistoryRepository.save(new OrderStatusHistory(savedOrder, "PLACED", buyer, "Order placed by buyer"));

        // 4. In-App Notifications
        notificationService.createNotification(
                buyer,
                "Your order #" + savedOrder.getId() + " for '" + product.getName() + "' has been placed successfully!",
                "ORDER_PLACED"
        );

        if (seller != null) {
            notificationService.createNotification(
                    seller,
                    "New order #" + savedOrder.getId() + " received for '" + product.getName() + "' (Qty: " + qty + ").",
                    "ORDER_PLACED"
            );

            // Low stock alert for seller if stock <= 5
            if (product.getStock() <= 5) {
                notificationService.createNotification(
                        seller,
                        "Low stock warning: '" + product.getName() + "' has only " + product.getStock() + " items left in stock!",
                        "LOW_STOCK"
                );
            }
        }

        return savedOrder;
    }

    // Overloaded placeOrder for backward compatibility
    @Transactional
    public Orders placeOrder(Orders rawOrder) {
        if (rawOrder.getBuyer() != null && rawOrder.getBuyer().getId() != null
                && rawOrder.getProduct() != null && rawOrder.getProduct().getId() != null) {
            return placeOrder(rawOrder.getBuyer().getId(), rawOrder.getProduct().getId(),
                    rawOrder.getQuantity(), rawOrder.getAddress());
        }
        return orderRepository.save(rawOrder);
    }

    @Transactional
    public Orders updateOrderStatus(Long orderId, String newStatus) {
        return updateOrderStatus(orderId, newStatus, null, null);
    }

    @Transactional
    public Orders updateOrderStatus(Long orderId, String newStatus, Long changedByUserId, String notes) {
        Orders order = getOrderById(orderId);
        String upperStatus = newStatus.toUpperCase();

        // If order is cancelled from a non-cancelled state, restore inventory stock!
        if ("CANCELLED".equals(upperStatus) && !"CANCELLED".equals(order.getStatus())) {
            Product product = order.getProduct();
            if (product != null) {
                product.setStock(product.getStock() + order.getQuantity());
                productRepository.save(product);
            }
        }

        order.setStatus(upperStatus);
        Orders updated = orderRepository.save(order);

        // Record status history
        User changedBy = null;
        if (changedByUserId != null) {
            changedBy = userRepository.findById(changedByUserId).orElse(null);
        }
        statusHistoryRepository.save(new OrderStatusHistory(updated, upperStatus, changedBy,
                notes != null ? notes : "Status updated to " + upperStatus));

        // Notify Buyer
        if (order.getBuyer() != null) {
            notificationService.createNotification(
                    order.getBuyer(),
                    "Your order #" + order.getId() + " status updated to: " + upperStatus,
                    "ORDER_STATUS"
            );
        }

        return updated;
    }

    /**
     * Seller ships an order — creates a Shipment record and transitions status to SHIPPED.
     */
    @Transactional
    public Orders shipOrder(Long orderId, Long sellerId, Map<String, Object> shipmentData) {
        Orders order = getOrderById(orderId);

        // Validate it's the right seller
        if (order.getSeller() == null || !order.getSeller().getId().equals(sellerId)) {
            throw new BadRequestException("You are not the seller for this order.");
        }

        String currentStatus = order.getStatus().toUpperCase();
        if ("DELIVERED".equals(currentStatus) || "CANCELLED".equals(currentStatus)) {
            throw new BadRequestException("Cannot ship order in status: " + currentStatus);
        }

        User seller = userRepository.findById(sellerId)
                .orElseThrow(() -> new ResourceNotFoundException("Seller not found"));

        // Create or update shipment record
        Shipment shipment = shipmentRepository.findByOrderId(orderId).orElse(new Shipment());
        shipment.setOrder(order);
        shipment.setShippedBy(seller);
        shipment.setShipmentStatus("SHIPPED");
        shipment.setShippedAt(LocalDateTime.now());

        if (shipmentData.get("trackingNumber") != null) {
            shipment.setTrackingNumber(String.valueOf(shipmentData.get("trackingNumber")));
        }
        if (shipmentData.get("courierPartner") != null) {
            shipment.setCourierPartner(String.valueOf(shipmentData.get("courierPartner")));
        }
        if (shipmentData.get("expectedDelivery") != null) {
            try {
                shipment.setExpectedDelivery(LocalDate.parse(String.valueOf(shipmentData.get("expectedDelivery"))));
            } catch (Exception e) { /* ignore parse errors */ }
        }
        if (shipmentData.get("notes") != null) {
            shipment.setNotes(String.valueOf(shipmentData.get("notes")));
        }

        shipmentRepository.save(shipment);

        // Update order status
        String notes = "Shipped by seller" +
                (shipment.getTrackingNumber() != null ? " | Tracking: " + shipment.getTrackingNumber() : "") +
                (shipment.getCourierPartner() != null ? " via " + shipment.getCourierPartner() : "");
        return updateOrderStatus(orderId, "SHIPPED", sellerId, notes);
    }

    @Transactional
    public Orders cancelOrder(Long orderId, Long userId) {
        Orders order = getOrderById(orderId);
        if ("DELIVERED".equals(order.getStatus()) || "CANCELLED".equals(order.getStatus())) {
            throw new BadRequestException("Order cannot be cancelled in status: " + order.getStatus());
        }
        return updateOrderStatus(orderId, "CANCELLED", userId, "Cancelled by user");
    }

    public Orders getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + id));
    }

    public List<Orders> getOrdersByBuyer(Long buyerId) {
        return orderRepository.findByBuyerIdOrderByOrderDateDesc(buyerId);
    }

    public List<Orders> getOrdersBySeller(Long sellerId) {
        return orderRepository.findBySellerIdOrderByOrderDateDesc(sellerId);
    }

    public List<Orders> getAllOrders() {
        return orderRepository.findAllByOrderByOrderDateDesc();
    }

    public List<Orders> getOrdersByStatus(String status) {
        return orderRepository.findByStatus(status.toUpperCase());
    }

    public List<OrderStatusHistory> getStatusHistory(Long orderId) {
        return statusHistoryRepository.findByOrderIdOrderByChangedAtAsc(orderId);
    }
}