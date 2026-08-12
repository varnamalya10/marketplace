package com.example.marketplace.service;

import com.example.marketplace.exception.BadRequestException;
import com.example.marketplace.exception.ResourceNotFoundException;
import com.example.marketplace.model.CartItem;
import com.example.marketplace.model.Product;
import com.example.marketplace.model.User;
import com.example.marketplace.repository.CartRepository;
import com.example.marketplace.repository.ProductRepository;
import com.example.marketplace.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    public List<CartItem> getCartByUserId(Long userId) {
        return cartRepository.findByUserId(userId);
    }

    public CartItem addToCart(Long userId, Long productId, Integer quantity) {
        int qtyToAdd = (quantity != null && quantity > 0) ? quantity : 1;

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + productId));

        if (!"ACTIVE".equalsIgnoreCase(product.getStatus())) {
            throw new BadRequestException("This product is currently unavailable");
        }

        if (product.getStock() <= 0) {
            throw new BadRequestException("Product is out of stock");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        Optional<CartItem> existingOpt = cartRepository.findByUserIdAndProductId(userId, productId);
        CartItem cartItem;

        if (existingOpt.isPresent()) {
            cartItem = existingOpt.get();
            int newQty = cartItem.getQuantity() + qtyToAdd;
            if (newQty > product.getStock()) {
                throw new BadRequestException("Cannot add more. Stock limit of " + product.getStock() + " reached.");
            }
            cartItem.setQuantity(newQty);
        } else {
            if (qtyToAdd > product.getStock()) {
                throw new BadRequestException("Requested quantity exceeds available stock of " + product.getStock());
            }
            cartItem = new CartItem(user, product, qtyToAdd);
        }

        return cartRepository.save(cartItem);
    }

    public CartItem updateCartQuantity(Long cartItemId, Integer quantity) {
        CartItem cartItem = cartRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found with ID: " + cartItemId));

        if (quantity <= 0) {
            cartRepository.deleteById(cartItemId);
            return null;
        }

        if (quantity > cartItem.getProduct().getStock()) {
            throw new BadRequestException("Quantity cannot exceed available stock of " + cartItem.getProduct().getStock());
        }

        cartItem.setQuantity(quantity);
        return cartRepository.save(cartItem);
    }

    public void removeCartItem(Long cartItemId) {
        if (!cartRepository.existsById(cartItemId)) {
            throw new ResourceNotFoundException("Cart item not found with ID: " + cartItemId);
        }
        cartRepository.deleteById(cartItemId);
    }

    @Transactional
    public void clearCart(Long userId) {
        cartRepository.deleteByUserId(userId);
    }
}
