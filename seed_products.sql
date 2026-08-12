-- ============================================================
-- CRAFTIQUE - Seed Categories and Products
-- Sellers: ranga(2), subasri(7), hani(10)
-- ============================================================

USE marketplace;

-- ── Insert Categories ────────────────────────────────────────
INSERT IGNORE INTO categories (name, description, image_url) VALUES
('Pottery & Clay',        'Traditional terracotta and clay pottery handcrafted by artisans.',         '/images/hero-pottery.png'),
('Handloom Textiles',     'Pure handwoven sarees, rugs, and table linens by master weavers.',          '/images/handloom-textiles.jpg'),
('Woodcraft',             'Sheesham carvings, wooden sculptures and brass inlay work.',                '/images/home-decor.jpg'),
('Artisanal Jewellery',   'Handcrafted brass, silver, and oxidised jewellery by skilled artisans.',   '/images/hero-handloom.png'),
('Home Decor',            'Brass lamps, Diya bowls, wall hanging art and traditional home accessories.','/images/home-decor.jpg'),
('Traditional Paintings', 'Authentic Madhubani, Tanjore and Pattachitra art by award-winning painters.','/images/traditional-paintings.jpg');

-- ── Get category IDs into variables ─────────────────────────
SET @pottery   = (SELECT id FROM categories WHERE name = 'Pottery & Clay' LIMIT 1);
SET @handloom  = (SELECT id FROM categories WHERE name = 'Handloom Textiles' LIMIT 1);
SET @woodcraft = (SELECT id FROM categories WHERE name = 'Woodcraft' LIMIT 1);
SET @jewellery = (SELECT id FROM categories WHERE name = 'Artisanal Jewellery' LIMIT 1);
SET @homedecor = (SELECT id FROM categories WHERE name = 'Home Decor' LIMIT 1);
SET @paintings = (SELECT id FROM categories WHERE name = 'Traditional Paintings' LIMIT 1);

-- ── POTTERY & CLAY (seller_id=2 ranga) ──────────────────────
INSERT INTO products (name, description, price, original_price, discount_percentage, image, category, category_id, seller_id, stock, status, featured, created_at) VALUES
('Handpainted Rajasthani Terracotta Pot',
 'An exquisite terracotta pot handpainted with traditional Rajasthani motifs using natural clay pigments. Perfect as a centrepiece or for storing water the traditional way.',
 1250.0, 1600.0, 22.0,
 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=600&q=80',
 'Pottery & Clay', @pottery, 2, 15, 'ACTIVE', 1, NOW()),

('Blue Pottery Decorative Vase',
 'Authentic Jaipur Blue Pottery vase made from quartz stone powder and decorated with Persian floral patterns in cobalt blue and white glazes.',
 1850.0, 2200.0, 16.0,
 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80',
 'Pottery & Clay', @pottery, 2, 8, 'ACTIVE', 1, NOW()),

('Clay Diyas Set of 12',
 'Handcrafted traditional clay diyas made from pure Gangetic clay. Ideal for festivals and home decor.',
 450.0, NULL, NULL,
 'https://images.unsplash.com/photo-1604147495798-57beb5d6af73?auto=format&fit=crop&w=600&q=80',
 'Pottery & Clay', @pottery, 2, 50, 'ACTIVE', 0, NOW()),

('Terracotta Kitchen Kadhai',
 'Traditional terracotta cooking kadhai that retains natural minerals and gives authentic earthy flavour.',
 980.0, 1200.0, 18.0,
 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
 'Pottery & Clay', @pottery, 2, 12, 'ACTIVE', 0, NOW());

-- ── HANDLOOM TEXTILES (seller_id=7 subasri) ─────────────────
INSERT INTO products (name, description, price, original_price, discount_percentage, image, category, category_id, seller_id, stock, status, featured, created_at) VALUES
('Pure Kanjeevaram Silk Saree',
 'A magnificent pure Kanjeevaram silk saree woven with real gold zari, featuring traditional temple border designs. Each saree takes 3-4 weeks to complete.',
 18500.0, 22000.0, 16.0,
 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80',
 'Handloom Textiles', @handloom, 7, 5, 'ACTIVE', 1, NOW()),

('Banarasi Brocade Table Runner',
 'Handwoven Banarasi brocade table runner (12x60 inches) with gold and silver zari thread work on deep maroon silk.',
 2200.0, 2800.0, 21.0,
 'https://images.unsplash.com/photo-1606744888344-49423b812d07?auto=format&fit=crop&w=600&q=80',
 'Handloom Textiles', @handloom, 7, 20, 'ACTIVE', 1, NOW()),

('Khadi Cotton Kurta Fabric',
 '2.5 metres of hand-spun, hand-woven khadi cotton fabric in natural off-white. Breathable and eco-friendly.',
 850.0, NULL, NULL,
 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80',
 'Handloom Textiles', @handloom, 7, 30, 'ACTIVE', 0, NOW()),

('Handloom Woollen Dhurrie',
 'Large handwoven wool dhurrie (4x6 ft) in earthy geometric patterns from Rajasthan.',
 3600.0, 4200.0, 14.0,
 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
 'Handloom Textiles', @handloom, 7, 10, 'ACTIVE', 0, NOW());

-- ── WOODCRAFT (seller_id=10 hani) ───────────────────────────
INSERT INTO products (name, description, price, original_price, discount_percentage, image, category, category_id, seller_id, stock, status, featured, created_at) VALUES
('Sheesham Inlay Bedside Lamp',
 'Solid Sheesham rosewood lamp with hand-carved floral lattice shade and brass inlay base. Warm amber light.',
 2800.0, 3500.0, 20.0,
 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80',
 'Woodcraft', @woodcraft, 10, 7, 'ACTIVE', 1, NOW()),

('Ganesha Wood Sculpture',
 'Intricately hand-carved Ganesha idol in solid rosewood. Each piece is unique, taking 4-5 days of skilled work.',
 3200.0, NULL, NULL,
 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=600&q=80',
 'Woodcraft', @woodcraft, 10, 6, 'ACTIVE', 1, NOW()),

('Carved Wooden Jewellery Box',
 'Handcrafted mango wood jewellery box with intricate Mughal-inspired floral carvings. Velvet lining inside.',
 1650.0, 2000.0, 17.0,
 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80',
 'Woodcraft', @woodcraft, 10, 15, 'ACTIVE', 0, NOW()),

('Wooden Wall Art Peacock Panel',
 'Large wall art panel (24x18 inches) with hand-carved peacock motif in Sheesham wood. Natural teak oil finish.',
 4500.0, 5200.0, 13.0,
 'https://images.unsplash.com/photo-1490312278390-ab64016b5873?auto=format&fit=crop&w=600&q=80',
 'Woodcraft', @woodcraft, 10, 4, 'ACTIVE', 0, NOW());

-- ── ARTISANAL JEWELLERY (seller_id=2 ranga) ─────────────────
INSERT INTO products (name, description, price, original_price, discount_percentage, image, category, category_id, seller_id, stock, status, featured, created_at) VALUES
('Oxidised Silver Chandbali Earrings',
 'Traditional Chandbali earrings in oxidised silver with semi-precious turquoise stone drops. Handcrafted in Rajasthan.',
 1200.0, 1500.0, 20.0,
 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80',
 'Artisanal Jewellery', @jewellery, 2, 25, 'ACTIVE', 1, NOW()),

('Brass Kundan Choker Necklace',
 'Elaborate Kundan choker necklace in antique brass with red and green stone settings. Inspired by Mughal jewellery.',
 2400.0, 3000.0, 20.0,
 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=600&q=80',
 'Artisanal Jewellery', @jewellery, 2, 12, 'ACTIVE', 1, NOW()),

('Meenakari Bangle Set (Set of 6)',
 'Set of 6 hand-painted Meenakari bangles in gold-plated brass with vibrant enamel floral designs. Premium gift box included.',
 1800.0, NULL, NULL,
 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=600&q=80',
 'Artisanal Jewellery', @jewellery, 2, 20, 'ACTIVE', 0, NOW()),

('Tribal Silver Toe Ring Pair',
 'Hand-forged pure silver toe ring pair with traditional Rajasthani tribal motifs. Adjustable sizing.',
 650.0, 800.0, 19.0,
 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=600&q=80',
 'Artisanal Jewellery', @jewellery, 2, 35, 'ACTIVE', 0, NOW());

-- ── HOME DECOR (seller_id=7 subasri) ────────────────────────
INSERT INTO products (name, description, price, original_price, discount_percentage, image, category, category_id, seller_id, stock, status, featured, created_at) VALUES
('Brass Deepam Oil Lamp',
 'Heavy solid brass traditional Deepam lamp on turned wooden base. Height 12 inches. Burns sesame or coconut oil.',
 1850.0, 2200.0, 16.0,
 'https://images.unsplash.com/photo-1604147495798-57beb5d6af73?auto=format&fit=crop&w=600&q=80',
 'Home Decor', @homedecor, 7, 18, 'ACTIVE', 1, NOW()),

('Hand-Block Printed Cushion Covers (Set of 2)',
 'Set of 2 hand-block printed cushion covers (16x16 in) in natural cotton. Traditional Bagru block printing from Rajasthan.',
 780.0, NULL, NULL,
 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
 'Home Decor', @homedecor, 7, 40, 'ACTIVE', 0, NOW()),

('Copper Handcrafted Matka Water Pot',
 'Pure copper water pot with hand-hammered texture and lotus engraving. Ayurvedic benefits. Capacity: 2 litres.',
 2200.0, 2600.0, 15.0,
 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
 'Home Decor', @homedecor, 7, 10, 'ACTIVE', 1, NOW()),

('Rajasthani Kathputli Puppet Pair',
 'Traditional Rajasthani hand-puppets in colourful attire. Handcrafted from cloth, wood and metal thread. Perfect for decor and gifting.',
 960.0, 1200.0, 20.0,
 'https://images.unsplash.com/photo-1583394296756-bfdb919b3b5a?auto=format&fit=crop&w=600&q=80',
 'Home Decor', @homedecor, 7, 22, 'ACTIVE', 0, NOW());

-- ── TRADITIONAL PAINTINGS (seller_id=10 hani) ───────────────
INSERT INTO products (name, description, price, original_price, discount_percentage, image, category, category_id, seller_id, stock, status, featured, created_at) VALUES
('Madhubani Radha Krishna Painting',
 'Original hand-painted Madhubani artwork on handmade paper depicting Radha-Krishna in traditional Bihar folk art style. Size: 18x24 inches.',
 3500.0, 4000.0, 13.0,
 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=600&q=80',
 'Traditional Paintings', @paintings, 10, 8, 'ACTIVE', 1, NOW()),

('Tanjore Gold Leaf Lakshmi Painting',
 'Traditional Tanjore painting of Goddess Lakshmi with genuine gold foil work, semi-precious stones on wooden board. 12x16 in. Framed.',
 6500.0, 7800.0, 17.0,
 'https://images.unsplash.com/photo-1580137189272-c9379f8864fd?auto=format&fit=crop&w=600&q=80',
 'Traditional Paintings', @paintings, 10, 5, 'ACTIVE', 1, NOW()),

('Pattachitra Elephant Scroll',
 'Traditional Odisha Pattachitra painting on specially prepared cloth depicting intricate elephant procession with temple motifs.',
 2800.0, NULL, NULL,
 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=600&q=80',
 'Traditional Paintings', @paintings, 10, 10, 'ACTIVE', 0, NOW()),

('Warli Tribal Folk Art Canvas',
 'Large Warli tribal folk art on canvas (24x30 inches). White motifs on earthy red background depicting village life and harvest festivals.',
 4200.0, 5000.0, 16.0,
 'https://images.unsplash.com/photo-1579541814924-49fef17c5be5?auto=format&fit=crop&w=600&q=80',
 'Traditional Paintings', @paintings, 10, 6, 'ACTIVE', 0, NOW());

SELECT CONCAT('✅ Seeded ', COUNT(*), ' products across 6 categories.') AS result FROM products;
SELECT name, COUNT(*) as product_count FROM categories c JOIN products p ON p.category_id = c.id GROUP BY c.name;
