package com.example.marketplace.config;

import com.example.marketplace.model.Category;
import com.example.marketplace.model.Product;
import com.example.marketplace.model.User;
import com.example.marketplace.repository.CategoryRepository;
import com.example.marketplace.repository.ProductRepository;
import com.example.marketplace.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Seeds the database with default categories and products on startup
 * if products are not already present.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private ProductRepository productRepository;

    @Override
    public void run(String... args) {
        seedUsersIfEmpty();
        seedCategoriesAndProducts();
    }

    // ──────────────────────────────────────────────
    // 1. DEFAULT USERS (only if completely empty)
    // ──────────────────────────────────────────────
    private void seedUsersIfEmpty() {
        if (userRepository.count() == 0) {
            userRepository.save(createUser("admin",   "admin123",  "ADMIN",  "admin@craftique.in", null));
            userRepository.save(createUser("artisan1","seller123", "SELLER", "artisan1@craftique.in",
                    "Master potter from Jaipur with 20 years of experience in traditional Rajasthani pottery."));
            userRepository.save(createUser("artisan2","seller123", "SELLER", "artisan2@craftique.in",
                    "National Award-winning Madhubani artist from Bihar."));
            userRepository.save(createUser("artisan3","seller123", "SELLER", "artisan3@craftique.in",
                    "Third-generation woodcarver from Saharanpur specialising in Sheesham inlay work."));
            userRepository.save(createUser("artisan4","seller123", "SELLER", "artisan4@craftique.in",
                    "Traditional handloom weaver from Kanchipuram known for pure Kanjeevaram silk sarees."));
            userRepository.save(createUser("buyer1",  "buyer123",  "BUYER",  "buyer1@craftique.in", null));
        }
    }

    private User createUser(String username, String password, String role, String email, String bio) {
        User u = new User();
        u.setUsername(username);
        u.setPassword(password);
        u.setRole(role);
        u.setEmail(email);
        u.setBio(bio);
        u.setActive(true);
        return u;
    }

    // ──────────────────────────────────────────────
    // 2. CATEGORIES & PRODUCTS
    // ──────────────────────────────────────────────
    private void seedCategoriesAndProducts() {
        // Only seed if no products exist yet
        if (productRepository.count() > 0) return;

        // Pick any existing SELLER to attribute products to, or skip
        List<User> sellers = userRepository.findByRole("SELLER");
        if (sellers.isEmpty()) {
            System.out.println("[DataInitializer] No sellers found – skipping product seed.");
            return;
        }

        // Distribute products across available sellers (cycle through them)
        User s0 = sellers.get(0);
        User s1 = sellers.size() > 1 ? sellers.get(1) : s0;
        User s2 = sellers.size() > 2 ? sellers.get(2) : s0;
        User s3 = sellers.size() > 3 ? sellers.get(3) : s0;

        System.out.println("[DataInitializer] Seeding categories and products using sellers: "
                + s0.getUsername() + ", " + s1.getUsername() + ", " + s2.getUsername() + ", " + s3.getUsername());

        // ── POTTERY & CLAY ──────────────────────────
        Category pottery = getOrCreateCategory("Pottery & Clay",
                "Traditional terracotta and clay pottery handcrafted by artisans.",
                "/images/hero-pottery.png");

        saveProduct("Handpainted Rajasthani Terracotta Pot",
                "An exquisite terracotta pot handpainted with traditional Rajasthani motifs using natural clay pigments. Perfect as a centrepiece or for storing water the traditional way.",
                1250.0, 1600.0, 22.0,
                "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=600&q=80",
                pottery, s0, 15, true);

        saveProduct("Blue Pottery Decorative Vase",
                "Authentic Jaipur Blue Pottery vase made from quartz stone powder and decorated with Persian floral patterns in cobalt blue and white glazes.",
                1850.0, 2200.0, 16.0,
                "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80",
                pottery, s0, 8, true);

        saveProduct("Clay Diyas Set of 12",
                "Handcrafted traditional clay diyas made from pure Gangetic clay. Comes as a set of 12, ideal for festivals and home décor.",
                450.0, null, null,
                "https://images.unsplash.com/photo-1604147495798-57beb5d6af73?auto=format&fit=crop&w=600&q=80",
                pottery, s0, 50, false);

        saveProduct("Terracotta Kitchen Kadhai",
                "Traditional terracotta cooking kadhai (wok) that retains natural minerals and gives an authentic earthy flavour to your food.",
                980.0, 1200.0, 18.0,
                "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80",
                pottery, s0, 12, false);

        // ── HANDLOOM TEXTILES ────────────────────────
        Category handloom = getOrCreateCategory("Handloom Textiles",
                "Pure handwoven sarees, rugs, and table linens by master weavers.",
                "/images/handloom-textiles.jpg");

        saveProduct("Pure Kanjeevaram Silk Saree",
                "A magnificent pure Kanjeevaram silk saree woven with real gold zari, featuring traditional temple border designs. Each saree takes 3-4 weeks to complete on traditional pit-looms.",
                18500.0, 22000.0, 16.0,
                "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80",
                handloom, s1, 5, true);

        saveProduct("Banarasi Brocade Table Runner",
                "Handwoven Banarasi brocade table runner (12×60 inches) with gold and silver zari thread work on deep maroon silk.",
                2200.0, 2800.0, 21.0,
                "https://images.unsplash.com/photo-1606744888344-49423b812d07?auto=format&fit=crop&w=600&q=80",
                handloom, s1, 20, true);

        saveProduct("Khadi Cotton Kurta Fabric",
                "2.5 metres of hand-spun, hand-woven khadi cotton fabric in natural off-white. Breathable, eco-friendly, and ideal for making summer kurtas.",
                850.0, null, null,
                "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80",
                handloom, s1, 30, false);

        saveProduct("Handloom Woollen Dhurrie",
                "Large handwoven wool dhurrie (4×6 ft) in earthy geometric patterns. Made by master weavers on traditional pit-looms in Rajasthan.",
                3600.0, 4200.0, 14.0,
                "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80",
                handloom, s1, 10, false);

        // ── WOODCRAFT ────────────────────────────────
        Category woodcraft = getOrCreateCategory("Woodcraft",
                "Sheesham carvings, wooden sculptures and brass inlay work by master craftsmen.",
                "/images/home-decor.jpg");

        saveProduct("Sheesham Inlay Bedside Lamp",
                "Solid Sheesham rosewood lamp with hand-carved floral lattice shade and brass inlay base. Warm amber light creates a cosy ambience.",
                2800.0, 3500.0, 20.0,
                "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80",
                woodcraft, s2, 7, true);

        saveProduct("Ganesha Wood Sculpture",
                "Intricately hand-carved Ganesha idol in solid rosewood. Each piece is unique, taking 4-5 days of skilled craftsmanship.",
                3200.0, null, null,
                "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=600&q=80",
                woodcraft, s2, 6, true);

        saveProduct("Carved Wooden Jewellery Box",
                "Handcrafted mango wood jewellery box with intricate Mughal-inspired floral carvings. Features velvet lining and a small drawer.",
                1650.0, 2000.0, 17.0,
                "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80",
                woodcraft, s2, 15, false);

        saveProduct("Wooden Wall Art Panel",
                "Large wall art panel (24×18 inches) with hand-carved peacock motif in Sheesham wood. Natural finish with eco-friendly teak oil.",
                4500.0, 5200.0, 13.0,
                "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80",
                woodcraft, s2, 4, false);

        // ── ARTISANAL JEWELLERY ──────────────────────
        Category jewellery = getOrCreateCategory("Artisanal Jewellery",
                "Handcrafted brass, silver, and oxidised jewellery by skilled artisans.",
                "/images/hero-handloom.png");

        saveProduct("Oxidised Silver Chandbali Earrings",
                "Traditional Chandbali earrings in oxidised silver with semi-precious turquoise stone drops. Handcrafted by tribal artisans of Rajasthan.",
                1200.0, 1500.0, 20.0,
                "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80",
                jewellery, s3, 25, true);

        saveProduct("Brass Kundan Choker Necklace",
                "Elaborate Kundan choker necklace in antique brass with red and green stone settings. Inspired by Mughal jewellery traditions.",
                2400.0, 3000.0, 20.0,
                "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=600&q=80",
                jewellery, s3, 12, true);

        saveProduct("Meenakari Bangle Set",
                "Set of 6 hand-painted Meenakari bangles in gold-plated brass with vibrant enamel floral designs. Comes in a premium gift box.",
                1800.0, null, null,
                "https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=600&q=80",
                jewellery, s3, 20, false);

        saveProduct("Tribal Silver Toe Ring Pair",
                "Hand-forged pure silver toe ring pair with traditional Rajasthani tribal motifs. Adjustable sizing.",
                650.0, 800.0, 19.0,
                "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=600&q=80",
                jewellery, s3, 35, false);

        // ── HOME DECOR ───────────────────────────────
        Category homeDecor = getOrCreateCategory("Home Decor",
                "Brass lamps, Diya bowls, wall hanging art and traditional home accessories.",
                "/images/home-decor.jpg");

        saveProduct("Brass Deepam Oil Lamp",
                "Heavy solid brass traditional Deepam lamp on a turned wooden base. Height 12 inches. Burns pure sesame or coconut oil.",
                1850.0, 2200.0, 16.0,
                "https://images.unsplash.com/photo-1604147495798-57beb5d6af73?auto=format&fit=crop&w=600&q=80",
                homeDecor, s2, 18, true);

        saveProduct("Hand-Block Printed Cushion Covers (Set of 2)",
                "Set of 2 hand-block printed cushion covers (16×16 inches) in natural cotton. Printed with traditional Bagru mud-resist block printing from Rajasthan.",
                780.0, null, null,
                "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80",
                homeDecor, s1, 40, false);

        saveProduct("Copper Handcrafted Matka Water Pot",
                "Pure copper water pot with hand-hammered texture and lotus engraving. Copper water has Ayurvedic health benefits. Capacity: 2 litres.",
                2200.0, 2600.0, 15.0,
                "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80",
                homeDecor, s2, 10, true);

        saveProduct("Rajasthani Kathputli Puppets (Pair)",
                "Traditional Rajasthani hand-puppets (Kathputli) in colourful attire. Handcrafted from cloth, wood and metal thread. Great for decor and gifting.",
                960.0, 1200.0, 20.0,
                "https://images.unsplash.com/photo-1583394296756-bfdb919b3b5a?auto=format&fit=crop&w=600&q=80",
                homeDecor, s1, 22, false);

        // ── TRADITIONAL PAINTINGS ────────────────────
        Category paintings = getOrCreateCategory("Traditional Paintings",
                "Authentic Madhubani, Tanjore and Pattachitra art by award-winning painters.",
                "/images/traditional-paintings.jpg");

        saveProduct("Madhubani Radha Krishna Painting",
                "Original hand-painted Madhubani artwork on handmade paper depicting Radha-Krishna in the traditional Bihar folk art style using natural colours. Size: 18×24 inches.",
                3500.0, 4000.0, 13.0,
                "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=600&q=80",
                paintings, s1, 8, true);

        saveProduct("Tanjore Gold Leaf Lakshmi Painting",
                "Traditional Tanjore painting of Goddess Lakshmi with genuine gold foil work, semi-precious stone embellishments on wooden board. Size: 12×16 inches. Framed.",
                6500.0, 7800.0, 17.0,
                "https://images.unsplash.com/photo-1580137189272-c9379f8864fd?auto=format&fit=crop&w=600&q=80",
                paintings, s1, 5, true);

        saveProduct("Pattachitra Elephant Scroll",
                "Traditional Odisha Pattachitra painting on specially prepared cloth (patta) depicting intricate elephant procession with temple motifs.",
                2800.0, null, null,
                "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=600&q=80",
                paintings, s0, 10, false);

        saveProduct("Warli Tribal Folk Art Canvas",
                "Large Warli tribal folk art on canvas (24×30 inches). The white motifs on earthy red background depict village life, harvest festivals and nature.",
                4200.0, 5000.0, 16.0,
                "https://images.unsplash.com/photo-1579541814924-49fef17c5be5?auto=format&fit=crop&w=600&q=80",
                paintings, s0, 6, false);

        System.out.println("[DataInitializer] Successfully seeded 24 products across 6 categories.");
    }

    // ──────────────────────────────────────────────
    // HELPER METHODS
    // ──────────────────────────────────────────────
    private Category getOrCreateCategory(String name, String description, String imageUrl) {
        return categoryRepository.findByNameIgnoreCase(name).orElseGet(() -> {
            Category cat = new Category();
            cat.setName(name);
            cat.setDescription(description);
            cat.setImageUrl(imageUrl);
            return categoryRepository.save(cat);
        });
    }

    private void saveProduct(String name, String description, Double price,
                             Double originalPrice, Double discountPct,
                             String imageUrl, Category category, User seller,
                             int stock, boolean featured) {
        Product p = new Product();
        p.setName(name);
        p.setDescription(description);
        p.setPrice(price);
        p.setOriginalPrice(originalPrice);
        p.setDiscountPercentage(discountPct);
        p.setImage(imageUrl);
        p.setCategoryEntity(category);
        p.setCategory(category.getName());
        p.setSeller(seller);
        p.setStock(stock);
        p.setStatus("ACTIVE");
        p.setFeatured(featured);
        productRepository.save(p);
    }
}
