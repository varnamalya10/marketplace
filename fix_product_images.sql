-- ============================================================
-- CRAFTIQUE - Fix Product Images (Unique per-product URLs)
-- Restores individual product-specific Unsplash images.
-- Run this to undo the category-level images from update_images.sql
-- ============================================================

USE marketplace;

-- ── POTTERY & CLAY ───────────────────────────────────────────
UPDATE products SET image =
  'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Handpainted Rajasthani Terracotta Pot';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Blue Pottery Decorative Vase';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1604147495798-57beb5d6af73?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Clay Diyas Set of 12';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Terracotta Kitchen Kadhai';

-- ── HANDLOOM TEXTILES ────────────────────────────────────────
UPDATE products SET image =
  'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Pure Kanjeevaram Silk Saree';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1606744888344-49423b812d07?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Banarasi Brocade Table Runner';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Khadi Cotton Kurta Fabric';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Handloom Woollen Dhurrie';

-- ── WOODCRAFT ────────────────────────────────────────────────
UPDATE products SET image =
  'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Sheesham Inlay Bedside Lamp';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Ganesha Wood Sculpture';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Carved Wooden Jewellery Box';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1490312278390-ab64016b5873?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Wooden Wall Art Peacock Panel';

-- ── ARTISANAL JEWELLERY ──────────────────────────────────────
UPDATE products SET image =
  'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Oxidised Silver Chandbali Earrings';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Brass Kundan Choker Necklace';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Meenakari Bangle Set (Set of 6)';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Tribal Silver Toe Ring Pair';

-- ── HOME DECOR ───────────────────────────────────────────────
-- NOTE: Using unique photos distinct from the Pottery & Clay category above.
UPDATE products SET image =
  'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80'
WHERE name = 'Brass Deepam Oil Lamp';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80'
WHERE name LIKE '%Block Printed Cushion%';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1571115764595-644a1f56a55c?auto=format&fit=crop&w=600&q=80'
WHERE name LIKE '%Copper%Matka%';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1583394296756-bfdb919b3b5a?auto=format&fit=crop&w=600&q=80'
WHERE name LIKE '%Kathputli%';

-- ── TRADITIONAL PAINTINGS ────────────────────────────────────
UPDATE products SET image =
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=600&q=80'
WHERE name LIKE '%Madhubani%';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1580137189272-c9379f8864fd?auto=format&fit=crop&w=600&q=80'
WHERE name LIKE '%Tanjore%';

-- NOTE: Using unique photo distinct from the Woodcraft Ganesha Sculpture above.
UPDATE products SET image =
  'https://images.unsplash.com/photo-1564596823821-79b0a4f06d5d?auto=format&fit=crop&w=600&q=80'
WHERE name LIKE '%Pattachitra%';

UPDATE products SET image =
  'https://images.unsplash.com/photo-1579541814924-49fef17c5be5?auto=format&fit=crop&w=600&q=80'
WHERE name LIKE '%Warli%';

-- ── Verify ───────────────────────────────────────────────────
SELECT id, name, category, LEFT(image, 60) AS image_url
FROM products
ORDER BY category, id;
