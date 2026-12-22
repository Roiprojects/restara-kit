-- Add sample product sizes for all mattresses
INSERT INTO product_sizes (product_id, size_name, price, original_price, thickness_inches, in_stock) 
SELECT 
  id,
  'Single (36x72 inches)',
  ROUND(price * 0.7, 0),
  ROUND(original_price * 0.7, 0),
  6,
  true
FROM products WHERE category = 'Mattresses';

INSERT INTO product_sizes (product_id, size_name, price, original_price, thickness_inches, in_stock) 
SELECT 
  id,
  'Double (48x72 inches)',
  ROUND(price * 0.85, 0),
  ROUND(original_price * 0.85, 0),
  6,
  true
FROM products WHERE category = 'Mattresses';

INSERT INTO product_sizes (product_id, size_name, price, original_price, thickness_inches, in_stock) 
SELECT 
  id,
  'Queen (60x78 inches)',
  price,
  original_price,
  8,
  true
FROM products WHERE category = 'Mattresses';

INSERT INTO product_sizes (product_id, size_name, price, original_price, thickness_inches, in_stock) 
SELECT 
  id,
  'King (72x78 inches)',
  ROUND(price * 1.2, 0),
  ROUND(original_price * 1.2, 0),
  8,
  true
FROM products WHERE category = 'Mattresses';

-- Add custom size pricing for mattresses
INSERT INTO custom_size_pricing (
  product_id,
  price_per_square_inch,
  min_width_inches,
  max_width_inches,
  min_length_inches,
  max_length_inches,
  min_thickness_inches,
  max_thickness_inches,
  thickness_base_price,
  thickness_multiplier
)
SELECT 
  id,
  4.5,
  30,
  80,
  60,
  96,
  4,
  10,
  500,
  100
FROM products WHERE category = 'Mattresses';