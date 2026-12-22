-- Drop existing constraint and recreate with proper unique key
ALTER TABLE product_sizes DROP CONSTRAINT IF EXISTS product_sizes_product_id_size_name_key;
ALTER TABLE product_sizes ADD CONSTRAINT product_sizes_unique_size UNIQUE (product_id, size_name, thickness_inches);

-- Update thickness constraint to allow 4, 6, 8, 10 inch options
ALTER TABLE product_sizes DROP CONSTRAINT IF EXISTS product_sizes_thickness_inches_check;
ALTER TABLE product_sizes ADD CONSTRAINT product_sizes_thickness_inches_check 
  CHECK (thickness_inches IS NULL OR thickness_inches IN (4, 6, 8, 10));

-- Delete existing product sizes for mattresses to rebuild with new structure
DELETE FROM product_sizes 
WHERE product_id IN (
  SELECT id FROM products WHERE category = 'Mattresses'
);

-- Insert comprehensive size matrix for all mattress products
DO $$
DECLARE
  product_record RECORD;
  base_price NUMERIC;
BEGIN
  FOR product_record IN 
    SELECT id, name, price FROM products WHERE category = 'Mattresses'
  LOOP
    base_price := product_record.price;
    
    -- Single (36" x 72") - 4 thickness options
    INSERT INTO product_sizes (product_id, size_name, thickness_inches, price, in_stock) VALUES
      (product_record.id, 'Single (36" x 72")', 4, ROUND(base_price * 1.0 * 0.85, 2), true),
      (product_record.id, 'Single (36" x 72")', 6, ROUND(base_price * 1.0 * 1.0, 2), true),
      (product_record.id, 'Single (36" x 72")', 8, ROUND(base_price * 1.0 * 1.15, 2), true),
      (product_record.id, 'Single (36" x 72")', 10, ROUND(base_price * 1.0 * 1.30, 2), true);
    
    -- Single XL (36" x 78") - 4 thickness options
    INSERT INTO product_sizes (product_id, size_name, thickness_inches, price, in_stock) VALUES
      (product_record.id, 'Single XL (36" x 78")', 4, ROUND(base_price * 1.08 * 0.85, 2), true),
      (product_record.id, 'Single XL (36" x 78")', 6, ROUND(base_price * 1.08 * 1.0, 2), true),
      (product_record.id, 'Single XL (36" x 78")', 8, ROUND(base_price * 1.08 * 1.15, 2), true),
      (product_record.id, 'Single XL (36" x 78")', 10, ROUND(base_price * 1.08 * 1.30, 2), true);
    
    -- Double (48" x 72") - 4 thickness options
    INSERT INTO product_sizes (product_id, size_name, thickness_inches, price, in_stock) VALUES
      (product_record.id, 'Double (48" x 72")', 4, ROUND(base_price * 1.33 * 0.85, 2), true),
      (product_record.id, 'Double (48" x 72")', 6, ROUND(base_price * 1.33 * 1.0, 2), true),
      (product_record.id, 'Double (48" x 72")', 8, ROUND(base_price * 1.33 * 1.15, 2), true),
      (product_record.id, 'Double (48" x 72")', 10, ROUND(base_price * 1.33 * 1.30, 2), true);
    
    -- Double XL (48" x 78") - 4 thickness options
    INSERT INTO product_sizes (product_id, size_name, thickness_inches, price, in_stock) VALUES
      (product_record.id, 'Double XL (48" x 78")', 4, ROUND(base_price * 1.44 * 0.85, 2), true),
      (product_record.id, 'Double XL (48" x 78")', 6, ROUND(base_price * 1.44 * 1.0, 2), true),
      (product_record.id, 'Double XL (48" x 78")', 8, ROUND(base_price * 1.44 * 1.15, 2), true),
      (product_record.id, 'Double XL (48" x 78")', 10, ROUND(base_price * 1.44 * 1.30, 2), true);
    
    -- Queen (60" x 72") - 4 thickness options
    INSERT INTO product_sizes (product_id, size_name, thickness_inches, price, in_stock) VALUES
      (product_record.id, 'Queen (60" x 72")', 4, ROUND(base_price * 1.67 * 0.85, 2), true),
      (product_record.id, 'Queen (60" x 72")', 6, ROUND(base_price * 1.67 * 1.0, 2), true),
      (product_record.id, 'Queen (60" x 72")', 8, ROUND(base_price * 1.67 * 1.15, 2), true),
      (product_record.id, 'Queen (60" x 72")', 10, ROUND(base_price * 1.67 * 1.30, 2), true);
    
    -- Queen XL (60" x 78") - 4 thickness options
    INSERT INTO product_sizes (product_id, size_name, thickness_inches, price, in_stock) VALUES
      (product_record.id, 'Queen XL (60" x 78")', 4, ROUND(base_price * 1.81 * 0.85, 2), true),
      (product_record.id, 'Queen XL (60" x 78")', 6, ROUND(base_price * 1.81 * 1.0, 2), true),
      (product_record.id, 'Queen XL (60" x 78")', 8, ROUND(base_price * 1.81 * 1.15, 2), true),
      (product_record.id, 'Queen XL (60" x 78")', 10, ROUND(base_price * 1.81 * 1.30, 2), true);
    
    -- King (72" x 72") - 4 thickness options
    INSERT INTO product_sizes (product_id, size_name, thickness_inches, price, in_stock) VALUES
      (product_record.id, 'King (72" x 72")', 4, ROUND(base_price * 2.0 * 0.85, 2), true),
      (product_record.id, 'King (72" x 72")', 6, ROUND(base_price * 2.0 * 1.0, 2), true),
      (product_record.id, 'King (72" x 72")', 8, ROUND(base_price * 2.0 * 1.15, 2), true),
      (product_record.id, 'King (72" x 72")', 10, ROUND(base_price * 2.0 * 1.30, 2), true);
    
    -- King XL (72" x 78") - 4 thickness options
    INSERT INTO product_sizes (product_id, size_name, thickness_inches, price, in_stock) VALUES
      (product_record.id, 'King XL (72" x 78")', 4, ROUND(base_price * 2.17 * 0.85, 2), true),
      (product_record.id, 'King XL (72" x 78")', 6, ROUND(base_price * 2.17 * 1.0, 2), true),
      (product_record.id, 'King XL (72" x 78")', 8, ROUND(base_price * 2.17 * 1.15, 2), true),
      (product_record.id, 'King XL (72" x 78")', 10, ROUND(base_price * 2.17 * 1.30, 2), true);
    
    -- Super King (78" x 72") - 4 thickness options
    INSERT INTO product_sizes (product_id, size_name, thickness_inches, price, in_stock) VALUES
      (product_record.id, 'Super King (78" x 72")', 4, ROUND(base_price * 2.17 * 0.85, 2), true),
      (product_record.id, 'Super King (78" x 72")', 6, ROUND(base_price * 2.17 * 1.0, 2), true),
      (product_record.id, 'Super King (78" x 72")', 8, ROUND(base_price * 2.17 * 1.15, 2), true),
      (product_record.id, 'Super King (78" x 72")', 10, ROUND(base_price * 2.17 * 1.30, 2), true);
    
  END LOOP;
END $$;