package com.example.marketplace.config;

import com.example.marketplace.model.*;
import com.example.marketplace.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Seeds realistic demo data on first startup.
 * Checks if admin user "admin" already exists — skips if seeded.
 * Preserves all existing data. Safe to run multiple times.
 */
@Component
public class DemoDataInitializer implements ApplicationRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private ProductRepository productRepository;
    @Autowired private OrderRepository orderRepository;

    @Override
    public void run(ApplicationArguments args) {
        if (userRepository.existsByUsername("admin")) {
            System.out.println("[Demo] Demo data already exists. Skipping seed.");
            return;
        }
        System.out.println("[Demo] Seeding demo data for presentation...");
        seedAll();
        System.out.println("[Demo] ✓ Demo data seeded successfully!");
    }

    @Transactional
    public void seedAll() {
        // ── 1. USERS ───────────────────────────────────────────────────────
        User admin = createUser("admin", "admin123", "ADMIN",
                "admin@craftique.com", "9800000001", "Craftique HQ, Connaught Place, New Delhi 110001");

        User ranga = createUser("ranga_crafts", "seller123", "SELLER",
                "ranga@handicrafts.com", "9800000002", "Johri Bazaar, Jaipur, Rajasthan 302003");
        ranga.setBio("Master potter and Rajasthani handicraft artisan with 20+ years of experience.");
        userRepository.save(ranga);

        User meera = createUser("meera_artisan", "seller123", "SELLER",
                "meera@artisanstudio.com", "9800000003", "T. Nagar, Chennai, Tamil Nadu 600017");
        meera.setBio("Kalamkari artist and textile designer specialising in block printing and handwoven textiles.");
        userRepository.save(meera);

        User tamil = createUser("tamilcraft_house", "seller123", "SELLER",
                "info@tamilcrafthouse.com", "9800000004", "RS Puram, Coimbatore, Tamil Nadu 641002");
        tamil.setBio("Traditional wooden craft specialist from Coimbatore, creating hand-carved sculptures since 1995.");
        userRepository.save(tamil);

        User heritage = createUser("heritage_handmade", "seller123", "SELLER",
                "hello@heritagehandmade.com", "9800000005", "Kumartuli, Kolkata, West Bengal 700005");
        heritage.setBio("Dokra and bell-metal artisan from Kolkata, preserving Bengal's 4000-year-old metal craft tradition.");
        userRepository.save(heritage);

        User priya   = createUser("priya_sharma", "buyer123", "BUYER",
                "priya.sharma@gmail.com", "9800000006", "12, Indiranagar, Bangalore, Karnataka 560038");
        User arjun   = createUser("arjun_patel", "buyer123", "BUYER",
                "arjun.patel@gmail.com", "9800000007", "45, Koregaon Park, Pune, Maharashtra 411001");
        User kavya   = createUser("kavya_nair", "buyer123", "BUYER",
                "kavya.nair@gmail.com", "9800000008", "7, Anna Nagar East, Chennai, Tamil Nadu 600102");
        User rahul   = createUser("rahul_verma", "buyer123", "BUYER",
                "rahul.verma@gmail.com", "9800000009", "23, Civil Lines, Allahabad, UP 211001");
        User ananya  = createUser("ananya_roy", "buyer123", "BUYER",
                "ananya.roy@gmail.com", "9800000010", "56, Lake Town, Kolkata, WB 700089");
        User sanjay  = createUser("sanjay_gupta", "buyer123", "BUYER",
                "sanjay.gupta@gmail.com", "9800000011", "88, Connaught Place, New Delhi 110001");
        User deepika = createUser("deepika_menon", "buyer123", "BUYER",
                "deepika.menon@gmail.com", "9800000012", "19, Jubilee Hills, Hyderabad, TS 500033");

        // ── 2. CATEGORIES ─────────────────────────────────────────────────
        Category pottery  = findOrCreate("Pottery & Clay",
                "Handcrafted pottery, terracotta and clay art from master potters across India");
        Category textiles = findOrCreate("Textiles",
                "Handwoven fabrics, block prints and traditional Indian textiles");
        Category jewellery = findOrCreate("Jewellery",
                "Handcrafted traditional jewellery using silver, brass, terracotta and beads");
        Category wooden   = findOrCreate("Wooden Crafts",
                "Hand-carved wooden sculptures, furniture and decorative pieces");
        Category metal    = findOrCreate("Metal Crafts",
                "Brass, copper and bell-metal traditional craft art");
        Category decor    = findOrCreate("Home Decor",
                "Handmade home decoration and traditional art objects");

        // ── 3. PRODUCTS ───────────────────────────────────────────────────
        // --- Pottery & Clay (seller: ranga) ---
        Product pot1 = mkProd("Handpainted Rajasthani Terracotta Pot",
                "Beautifully handpainted terracotta pot adorned with traditional Rajasthani floral motifs using natural pigments. Ideal for home entrance decor.",
                899, 1200, 18, pottery, ranga, true,
                "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600&q=80");
        Product pot2 = mkProd("Blue Pottery Decorative Vase",
                "Authentic Jaipur blue pottery vase with intricate floral patterns in signature cobalt blue and white. Kiln-fired and food-safe.",
                1299, 1599, 15, pottery, ranga, true,
                "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=600&q=80");
        Product pot3 = mkProd("Clay Diyas Set of 12",
                "Hand-moulded unglazed clay diyas for festivals. Made from river clay, each diya has a wide wick holder. Sold as a set of 12.",
                350, 450, 40, pottery, ranga, false,
                "https://images.unsplash.com/photo-1604147495798-57beb5d6af73?w=600&q=80");
        Product pot4 = mkProd("Terracotta Kitchen Kadhai",
                "Traditional terracotta kadhai for slow-cooking gravies and curries. Retains nutrients and enhances natural flavours. Handmade by Rajasthani potters.",
                1599, 1999, 10, pottery, ranga, false,
                "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&q=80");
        Product pot5 = mkProd("Handmade Terracotta Planter",
                "Rustic terracotta planter with drainage hole. Ideal for succulents, herbs and indoor plants. Naturally porous, promotes healthy root growth.",
                499, 699, 25, pottery, ranga, false,
                "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=600&q=80");
        Product pot6 = mkProd("Black Pottery Water Jug (Bidriware)",
                "Distinctive Nizamabad black pottery water jug. The black finish is achieved through a traditional oil-smoke technique unique to Uttar Pradesh.",
                799, 999, 12, pottery, ranga, false,
                "https://images.unsplash.com/photo-1481349518771-20055b2a7b24?w=600&q=80");

        // --- Textiles (seller: meera) ---
        Product tex1 = mkProd("Kalamkari Block Print Dupatta",
                "Hand block-printed Kalamkari dupatta on fine cotton fabric. Features traditional floral and bird motifs using natural vegetable dyes. 2.5m length.",
                1200, 1600, 20, textiles, meera, true,
                "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&q=80");
        Product tex2 = mkProd("Handwoven Pochampally Ikat Saree",
                "Authentic Pochampally Ikat saree in cotton silk blend. Woven by master weavers in Telangana using the traditional resist-dyeing ikat technique.",
                3500, 4500, 8, textiles, meera, true,
                "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80");
        Product tex3 = mkProd("Block Printed Table Runner",
                "Sanganer block-printed table runner in 100% cotton. Traditional Rajasthani floral print in indigo and rust. 180cm × 35cm. Machine washable.",
                650, 899, 30, textiles, meera, false,
                "https://images.unsplash.com/photo-1606744888344-49423b812d07?w=600&q=80");
        Product tex4 = mkProd("Handloom Cotton Stole",
                "Lightweight handloom cotton stole in natural dyed indigo stripe. Woven on traditional pit loom in Tamil Nadu. Versatile for all seasons.",
                850, 1100, 22, textiles, meera, false,
                "https://images.unsplash.com/photo-1527719327859-c6ce80353573?w=600&q=80");
        Product tex5 = mkProd("Phulkari Embroidered Cushion Cover Set",
                "Set of 2 cushion covers with traditional Punjabi Phulkari embroidery. Vibrant floral patterns on cotton base. 40cm × 40cm, zipper closure.",
                1100, 1400, 15, textiles, meera, false,
                "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80");
        Product tex6 = mkProd("Bagru Hand Block Printed Bed Sheet",
                "Queen-size bed sheet with traditional Bagru hand block print on pure cotton. Natural vegetable dyes in earthy terracotta and cream tones.",
                1800, 2400, 12, textiles, meera, false,
                "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80");

        // --- Jewellery (seller: meera) ---
        Product jew1 = mkProd("Oxidised Silver Chandbali Earrings",
                "Traditional Chandbali style drop earrings in oxidised silver with turquoise stone inlay. Handcrafted by Rajasthani silversmiths. Hook closure.",
                850, 1100, 25, jewellery, meera, true,
                "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=80");
        Product jew2 = mkProd("Brass Kundan Choker Necklace",
                "Regal Kundan-work choker necklace in Jaipur gold-plated brass with meenakari enamel back. Traditional Rajputana jewellery. Adjustable length.",
                2200, 2800, 10, jewellery, meera, true,
                "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=600&q=80");
        Product jew3 = mkProd("Meenakari Bangle Set of 4",
                "Set of 4 handpainted meenakari bangles in assorted colours. Gold-plated brass base with intricate enamel floral work. Size 2.6 inches.",
                950, 1299, 18, jewellery, meera, false,
                "https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=600&q=80");
        Product jew4 = mkProd("Handmade Terracotta Earrings",
                "Lightweight handpainted terracotta earrings with peacock motif. Finished with gold metallic paint and hook fittings. Hypoallergenic.",
                450, 599, 35, jewellery, ranga, false,
                "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=600&q=80");
        Product jew5 = mkProd("Tribal Silver Anklet Pair",
                "Handcrafted tribal silver anklet pair from Rajasthan. Features traditional bell charms and embossed geometric patterns. Adjustable fit.",
                1100, 1500, 14, jewellery, meera, false,
                "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=600&q=80");
        Product jew6 = mkProd("Beaded Handcrafted Bracelet",
                "Handstrung bracelet using natural semi-precious stone beads — amethyst, turquoise and lapis. Elasticated for easy fit. Size adjustable.",
                650, 899, 28, jewellery, meera, false,
                "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80");

        // --- Wooden Crafts (seller: tamil) ---
        Product wood1 = mkProd("Rosewood Ganesha Sculpture",
                "Hand-carved rosewood Ganesha idol with intricate detailing. Made by master craftsmen in Coimbatore. Ideal for home temple and gifting. Height: 15cm.",
                2499, 3200, 8, wooden, tamil, true,
                "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=600&q=80");
        Product wood2 = mkProd("Hand-carved Sheesham Jewellery Box",
                "Elegant jewellery box in Sheesham (Indian rosewood) with brass inlay work. Features velvet-lined interior with multiple compartments.",
                1799, 2299, 12, wooden, tamil, false,
                "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=600&q=80");
        Product wood3 = mkProd("Sandalwood Carved Elephant Pair",
                "Exquisite pair of hand-carved sandalwood elephants with interlocked trunks — symbol of good luck. Natural sandalwood fragrance. Height: 8cm.",
                1200, 1599, 15, wooden, tamil, false,
                "https://images.unsplash.com/photo-1562664377-709f2c337eb2?w=600&q=80");
        Product wood4 = mkProd("Decorative Mango Wood Tray",
                "Handcrafted serving tray in mango wood with carved floral border. Wax-finished for durability. Ideal for breakfast in bed or bar cart. 35×25cm.",
                899, 1199, 18, wooden, tamil, false,
                "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&q=80");
        Product wood5 = mkProd("Hand-carved Wooden Peacock Panel",
                "Ornate wall art panel depicting a dancing peacock, hand-carved in teak wood. Lacquered finish in natural teak colour. 45×30cm.",
                3200, 4000, 6, wooden, tamil, true,
                "https://images.unsplash.com/photo-1490312278390-ab64016b5873?w=600&q=80");
        Product wood6 = mkProd("Wooden Warli Art Photo Frame",
                "Teak wood photo frame with hand-painted Warli tribal art border. Black and white Warli motifs on natural wood. Fits 4×6 inch photo.",
                699, 899, 22, wooden, tamil, false,
                "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&q=80");

        // --- Metal Crafts (seller: heritage) ---
        Product met1 = mkProd("Brass Deepam Oil Lamp (5-Tier)",
                "Traditional 5-tier brass Deepam lamp for home puja. Hand-cast using lost-wax technique. 12 wick holders. Height 45cm. Polished finish.",
                1499, 1999, 10, metal, heritage, true,
                "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80");
        Product met2 = mkProd("Handcrafted Copper Water Pot",
                "Hand-hammered pure copper water pot for storing and serving water. Copper naturally purifies water according to Ayurvedic tradition. Capacity: 2L.",
                1800, 2300, 14, metal, heritage, false,
                "https://images.unsplash.com/photo-1571115764595-644a1f56a55c?w=600&q=80");
        Product met3 = mkProd("Brass Peacock Showpiece",
                "Decorative brass peacock showpiece with detailed feather work and enamel colour inlay. Perfect for living room centrepiece. Height: 25cm.",
                2800, 3500, 7, metal, heritage, true,
                "https://images.unsplash.com/photo-1607346706628-a7a42d82e6b5?w=600&q=80");
        Product met4 = mkProd("Dokra Tribal Art Horse Figurine",
                "Authentic Dokra lost-wax cast horse figurine from Bankura, West Bengal. Each piece is unique. Dark antique finish. Height: 15cm.",
                1650, 2100, 9, metal, heritage, false,
                "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80");
        Product met5 = mkProd("Bell Metal Diya Set of 5",
                "Set of 5 handmade bell-metal diyas in graduated sizes. Traditional Assamese bell-metal craft from Sarthebari. Patterned with embossed lotus motifs.",
                750, 999, 20, metal, heritage, false,
                "https://images.unsplash.com/photo-1622434641406-a158123450f9?w=600&q=80");
        Product met6 = mkProd("Bidriware Vase with Silver Inlay",
                "Exquisite Bidriware vase from Bidar, Karnataka. Black zinc alloy body with intricate sterling silver inlay floral design. Height: 20cm.",
                3200, 4000, 5, metal, heritage, false,
                "https://images.unsplash.com/photo-1594756202469-9ff9799b2e4e?w=600&q=80");

        // --- Home Decor (seller: heritage) ---
        Product dec1 = mkProd("Macrame Boho Wall Hanging",
                "Handknotted macrame wall hanging in natural cotton rope. Bohemian design with tassel fringe. Ready to hang. Width: 45cm, Length: 80cm.",
                1299, 1699, 15, decor, heritage, true,
                "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80");
        Product dec2 = mkProd("Rajasthani Kathputli Puppet Pair",
                "Traditional Rajasthani hand puppet (Kathputli) pair — King & Queen. Made from fabric, wood and sequins. Hand-painted faces. Includes strings.",
                899, 1199, 18, decor, ranga, false,
                "https://images.unsplash.com/photo-1583394296756-bfdb919b3b5a?w=600&q=80");
        Product dec3 = mkProd("Hand-woven Bamboo Bread Basket",
                "Eco-friendly hand-woven bamboo bread/fruit basket with a natural finish. Round base with flared sides. Diameter: 30cm. Sustainably sourced.",
                549, 699, 25, decor, heritage, false,
                "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80");
        Product dec4 = mkProd("Rajasthani Jali Lantern",
                "Hand-cut Rajasthani metal jali lantern with geometric filigree pattern. Creates beautiful light patterns. For candles or fairy lights. Height: 25cm.",
                750, 999, 20, decor, heritage, false,
                "https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=600&q=80");
        Product dec5 = mkProd("Handmade Soy Candle Holder Set",
                "Set of 3 handmade terracotta candle holders with carved geometric patterns. Includes tea-light candles. Creates a warm ambient glow.",
                650, 849, 22, decor, ranga, false,
                "https://images.unsplash.com/photo-1562114808-b4b33cf6f2a0?w=600&q=80");
        Product dec6 = mkProd("Hand-painted Warli Tribal Art Canvas",
                "Original hand-painted Warli tribal art on canvas. Traditional black and white motifs depicting village life. Unframed, 30×40cm.",
                1100, 1499, 10, decor, heritage, false,
                "https://images.unsplash.com/photo-1499781350541-7783f6c6a0c8?w=600&q=80");

        // ── 4. ORDERS (realistic lifecycle) ────────────────────────────────
        // Status distribution: 3 PLACED, 2 CONFIRMED, 3 PROCESSING, 3 SHIPPED,
        //                      2 OUT_FOR_DELIVERY, 4 DELIVERED, 1 CANCELLED

        // PLACED (fresh orders)
        mkOrder(priya,  ranga,   pot2,  1, "PLACED",           priya.getAddress(),  0);
        mkOrder(arjun,  meera,   tex1,  2, "PLACED",           arjun.getAddress(),  0);
        mkOrder(kavya,  tamil,   wood1, 1, "PLACED",           kavya.getAddress(),  1);

        // CONFIRMED
        mkOrder(rahul,  meera,   jew1,  1, "CONFIRMED",        rahul.getAddress(),  1);
        mkOrder(ananya, heritage, met1, 1, "CONFIRMED",        ananya.getAddress(), 2);

        // PROCESSING
        mkOrder(sanjay, ranga,   pot1,  1, "PROCESSING",       sanjay.getAddress(), 3);
        mkOrder(deepika, meera,  tex2,  1, "PROCESSING",       deepika.getAddress(),2);
        mkOrder(priya,  heritage, met3, 1, "PROCESSING",       priya.getAddress(),  3);

        // SHIPPED
        mkOrder(arjun,  ranga,   pot4,  1, "SHIPPED",          arjun.getAddress(),  5);
        mkOrder(kavya,  meera,   jew2,  1, "SHIPPED",          kavya.getAddress(),  4);
        mkOrder(rahul,  tamil,   wood5, 1, "SHIPPED",          rahul.getAddress(),  6);

        // OUT_FOR_DELIVERY
        mkOrder(sanjay, heritage, dec1, 1, "OUT_FOR_DELIVERY", sanjay.getAddress(), 7);
        mkOrder(ananya, meera,   tex5,  2, "OUT_FOR_DELIVERY", ananya.getAddress(), 6);

        // DELIVERED
        mkOrder(deepika, ranga,  pot3,  2, "DELIVERED",        deepika.getAddress(), 12);
        mkOrder(priya,   meera,  tex6,  1, "DELIVERED",        priya.getAddress(),   10);
        mkOrder(arjun,   tamil,  wood3, 1, "DELIVERED",        arjun.getAddress(),   15);
        mkOrder(kavya,   heritage, met2, 1, "DELIVERED",       kavya.getAddress(),   8);

        // CANCELLED
        mkOrder(rahul,  tamil,   wood2, 1, "CANCELLED",        rahul.getAddress(),  9);
    }

    // ── Helpers ────────────────────────────────────────────────────────────

    private User createUser(String username, String password, String role,
                            String email, String phone, String address) {
        if (userRepository.existsByUsername(username)) {
            return userRepository.findByUsername(username).orElseThrow();
        }
        User u = new User();
        u.setUsername(username);
        u.setPassword(password);   // plain-text (app uses direct comparison)
        u.setRole(role);
        u.setEmail(email);
        u.setPhone(phone);
        u.setAddress(address);
        u.setActive(true);
        return userRepository.save(u);
    }

    private Category findOrCreate(String name, String description) {
        return categoryRepository.findAll().stream()
                .filter(c -> c.getName().equalsIgnoreCase(name))
                .findFirst()
                .orElseGet(() -> {
                    Category c = new Category();
                    c.setName(name);
                    c.setDescription(description);
                    return categoryRepository.save(c);
                });
    }

    private Product mkProd(String name, String desc, double price, double originalPrice,
                           int stock, Category cat, User seller, boolean featured, String imageUrl) {
        // Skip if product with same name already exists
        boolean exists = productRepository.findAll().stream()
                .anyMatch(p -> p.getName().equalsIgnoreCase(name));
        if (exists) {
            return productRepository.findAll().stream()
                    .filter(p -> p.getName().equalsIgnoreCase(name))
                    .findFirst().orElseThrow();
        }
        Product p = new Product();
        p.setName(name);
        p.setDescription(desc);
        p.setPrice(price);
        p.setOriginalPrice(originalPrice);
        p.setDiscountPercentage((double) Math.round((1 - price / originalPrice) * 100.0));
        p.setStock(stock);
        p.setCategoryEntity(cat);
        p.setSeller(seller);
        p.setFeatured(featured);
        p.setStatus("ACTIVE");
        p.setImage(imageUrl);
        return productRepository.save(p);
    }

    private Orders mkOrder(User buyer, User seller, Product product, int qty,
                           String status, String address, int daysAgo) {
        Orders o = new Orders();
        o.setBuyer(buyer);
        o.setSeller(seller);
        o.setProduct(product);
        o.setProductName(product.getName());
        o.setQuantity(qty);
        o.setPrice(product.getPrice());
        o.setTotalAmount(product.getPrice() * qty);
        o.setAddress(address);
        o.setStatus(status);
        o.setOrderDate(LocalDateTime.now().minusDays(daysAgo));
        return orderRepository.save(o);
    }
}
