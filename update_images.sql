USE marketplace;

-- ── POTTERY & CLAY (4 products) ──────────────────────────────
UPDATE products SET image = '/images/pottery-products.png'
WHERE category = 'Pottery & Clay';

-- ── HANDLOOM TEXTILES (4 products) ──────────────────────────
UPDATE products SET image = '/images/handloom-products.png'
WHERE category = 'Handloom Textiles';

-- ── WOODCRAFT (4 products) ───────────────────────────────────
UPDATE products SET image = '/images/woodcraft-products.png'
WHERE category = 'Woodcraft';

-- ── ARTISANAL JEWELLERY (4 products) ────────────────────────
UPDATE products SET image = '/images/jewellery-products.png'
WHERE category = 'Artisanal Jewellery';

-- ── HOME DECOR (4 products) ─────────────────────────────────
UPDATE products SET image = '/images/home-decor-products.png'
WHERE category = 'Home Decor';

-- ── TRADITIONAL PAINTINGS (4 products) ──────────────────────
UPDATE products SET image = '/images/paintings-products.png'
WHERE category = 'Traditional Paintings';

-- Verify
SELECT id, name, category, LEFT(image, 40) AS image_path FROM products ORDER BY category, id;
