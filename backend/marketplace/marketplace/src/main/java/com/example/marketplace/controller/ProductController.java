package com.example.marketplace.controller;

import com.example.marketplace.model.Product;
import com.example.marketplace.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {

    @Autowired
    private ProductService productService;

    // Get active products for buyer dashboard
    @GetMapping("/all")
    public ResponseEntity<List<Product>> getAllProducts() {
        return ResponseEntity.ok(productService.getActiveProducts());
    }

    // Get featured products for home page
    @GetMapping("/featured")
    public ResponseEntity<List<Product>> getFeaturedProducts() {
        return ResponseEntity.ok(productService.getFeaturedProducts());
    }

    // Filter & search products
    @GetMapping("/search")
    public ResponseEntity<List<Product>> searchProducts(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long sellerId,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String sortBy
    ) {
        String activeStatus = (status != null && !status.isEmpty()) ? status : "ACTIVE";
        return ResponseEntity.ok(productService.searchAndFilterProducts(activeStatus, sellerId, category, minPrice, maxPrice, search, sortBy));
    }

    // Get seller products
    @GetMapping("/seller/{sellerId}")
    public ResponseEntity<List<Product>> getSellerProducts(@PathVariable Long sellerId) {
        return ResponseEntity.ok(productService.getProductsBySeller(sellerId));
    }

    // Get product by ID
    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    // Add product (Form Data with optional file upload or image URL)
    @PostMapping("/add")
    public ResponseEntity<Product> addProduct(
            @RequestParam String name,
            @RequestParam String description,
            @RequestParam Double price,
            @RequestParam(required = false) Integer stock,
            @RequestParam(required = false) String category,
            @RequestParam Long sellerId,
            @RequestParam(required = false) MultipartFile image,
            @RequestParam(required = false) String imageUrl,
            @RequestParam(required = false) Double discountPercentage,
            @RequestParam(required = false) Boolean featured
    ) {
        Product product = productService.addProduct(
                name, description, price, stock, category, sellerId, image, imageUrl, discountPercentage, featured
        );
        return ResponseEntity.ok(product);
    }

    // Add product (JSON Body fallback)
    @PostMapping
    public ResponseEntity<Product> addProductJson(@RequestBody Map<String, Object> body) {
        String name = (String) body.get("name");
        String description = (String) body.get("description");
        Double price = ((Number) body.get("price")).doubleValue();
        Integer stock = body.get("stock") != null ? ((Number) body.get("stock")).intValue() : 10;
        String category = (String) body.get("category");
        Long sellerId = ((Number) body.get("sellerId")).longValue();
        String imageUrl = (String) body.get("image");
        Double discountPercentage = body.get("discountPercentage") != null ? ((Number) body.get("discountPercentage")).doubleValue() : 0.0;
        Boolean featured = body.get("featured") != null ? (Boolean) body.get("featured") : false;

        Product product = productService.addProduct(
                name, description, price, stock, category, sellerId, null, imageUrl, discountPercentage, featured
        );
        return ResponseEntity.ok(product);
    }

    // Update product
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(
            @PathVariable Long id,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) Double price,
            @RequestParam(required = false) Integer stock,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Double discountPercentage,
            @RequestParam(required = false) Boolean featured,
            @RequestParam(required = false) MultipartFile image,
            @RequestParam(required = false) String imageUrl
    ) {
        Product updated = productService.updateProduct(
                id, name, description, price, stock, category, discountPercentage, featured, image, imageUrl
        );
        return ResponseEntity.ok(updated);
    }

    // Toggle product status (ACTIVE <-> HIDDEN)
    @PutMapping("/{id}/status")
    public ResponseEntity<Product> toggleStatus(@PathVariable Long id) {
        return ResponseEntity.ok(productService.toggleStatus(id));
    }

    // Toggle product featured
    @PutMapping("/{id}/featured")
    public ResponseEntity<Product> toggleFeatured(@PathVariable Long id) {
        return ResponseEntity.ok(productService.toggleFeatured(id));
    }

    // Update stock
    @PutMapping("/{id}/stock")
    public ResponseEntity<Product> updateStock(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        Integer stock = body.get("stock");
        return ResponseEntity.ok(productService.updateStock(id, stock));
    }

    // Delete product
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok(Map.of("message", "Product deleted successfully"));
    }
}