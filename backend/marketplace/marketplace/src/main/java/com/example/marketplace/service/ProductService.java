package com.example.marketplace.service;

import com.example.marketplace.exception.BadRequestException;
import com.example.marketplace.exception.ResourceNotFoundException;
import com.example.marketplace.model.Category;
import com.example.marketplace.model.Product;
import com.example.marketplace.model.User;
import com.example.marketplace.repository.CategoryRepository;
import com.example.marketplace.repository.ProductRepository;
import com.example.marketplace.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Base64;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    public Product addProduct(String name, String description, Double price, Integer stock, String categoryName, Long sellerId, MultipartFile imageFile, String imageUrlString, Double discountPercentage, Boolean featured) {
        User seller = userRepository.findById(sellerId)
                .orElseThrow(() -> new ResourceNotFoundException("Seller not found with ID: " + sellerId));

        Product product = new Product();
        product.setName(name);
        product.setDescription(description);
        product.setPrice(price);
        product.setStock(stock != null ? stock : 10);
        product.setSeller(seller);
        product.setFeatured(featured != null ? featured : false);
        product.setStatus("ACTIVE");

        if (discountPercentage != null && discountPercentage > 0) {
            product.setOriginalPrice(price);
            product.setDiscountPercentage(discountPercentage);
            product.setPrice(price - (price * (discountPercentage / 100.0)));
        }

        if (categoryName != null && !categoryName.trim().isEmpty()) {
            product.setCategory(categoryName);
            Category cat = categoryRepository.findByNameIgnoreCase(categoryName).orElse(null);
            if (cat != null) {
                product.setCategoryEntity(cat);
            }
        }

        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                product.setImage("data:" + imageFile.getContentType() + ";base64," + Base64.getEncoder().encodeToString(imageFile.getBytes()));
            } catch (IOException e) {
                throw new BadRequestException("Failed to process image file");
            }
        } else if (imageUrlString != null && !imageUrlString.trim().isEmpty()) {
            product.setImage(imageUrlString);
        }

        return productRepository.save(product);
    }

    public Product updateProduct(Long id, String name, String description, Double price, Integer stock, String categoryName, Double discountPercentage, Boolean featured, MultipartFile imageFile, String imageUrlString) {
        Product product = getProductById(id);

        if (name != null) product.setName(name);
        if (description != null) product.setDescription(description);
        if (stock != null) product.setStock(stock);
        if (featured != null) product.setFeatured(featured);

        if (discountPercentage != null && discountPercentage >= 0) {
            Double basePrice = (price != null) ? price : (product.getOriginalPrice() != null ? product.getOriginalPrice() : product.getPrice());
            product.setOriginalPrice(basePrice);
            product.setDiscountPercentage(discountPercentage);
            product.setPrice(basePrice - (basePrice * (discountPercentage / 100.0)));
        } else if (price != null) {
            product.setPrice(price);
        }

        if (categoryName != null && !categoryName.trim().isEmpty()) {
            product.setCategory(categoryName);
            Category cat = categoryRepository.findByNameIgnoreCase(categoryName).orElse(null);
            product.setCategoryEntity(cat);
        }

        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                product.setImage("data:" + imageFile.getContentType() + ";base64," + Base64.getEncoder().encodeToString(imageFile.getBytes()));
            } catch (IOException e) {
                throw new BadRequestException("Failed to process image file");
            }
        } else if (imageUrlString != null && !imageUrlString.trim().isEmpty()) {
            product.setImage(imageUrlString);
        }

        return productRepository.save(product);
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public List<Product> getActiveProducts() {
        return productRepository.findByStatus("ACTIVE");
    }

    public List<Product> getFeaturedProducts() {
        List<Product> featured = productRepository.findByFeaturedTrueAndStatus("ACTIVE");
        if (featured.isEmpty()) {
            return productRepository.findByStatus("ACTIVE").stream().limit(4).collect(Collectors.toList());
        }
        return featured;
    }

    public List<Product> getProductsBySeller(Long sellerId) {
        return productRepository.findBySellerId(sellerId);
    }

    public List<Product> searchAndFilterProducts(String status, Long sellerId, String category, Double minPrice, Double maxPrice, String search, String sortBy) {
        List<Product> results = productRepository.searchAndFilterProducts(
                status, sellerId, category, minPrice, maxPrice, search
        );

        if (sortBy != null) {
            switch (sortBy.toLowerCase()) {
                case "price_asc":
                case "price-asc":
                    results.sort(Comparator.comparing(Product::getPrice));
                    break;
                case "price_desc":
                case "price-desc":
                    results.sort(Comparator.comparing(Product::getPrice).reversed());
                    break;
                case "newest":
                    results.sort(Comparator.comparing(Product::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())));
                    break;
                default:
                    break;
            }
        }

        return results;
    }

    public Product toggleStatus(Long id) {
        Product product = getProductById(id);
        if ("ACTIVE".equalsIgnoreCase(product.getStatus())) {
            product.setStatus("HIDDEN");
        } else {
            product.setStatus("ACTIVE");
        }
        return productRepository.save(product);
    }

    public Product toggleFeatured(Long id) {
        Product product = getProductById(id);
        product.setFeatured(!Boolean.TRUE.equals(product.getFeatured()));
        return productRepository.save(product);
    }

    public Product updateStock(Long id, Integer stock) {
        if (stock < 0) {
            throw new BadRequestException("Stock cannot be negative");
        }
        Product product = getProductById(id);
        product.setStock(stock);
        return productRepository.save(product);
    }

    public void deleteProduct(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found with ID: " + id);
        }
        productRepository.deleteById(id);
    }
}