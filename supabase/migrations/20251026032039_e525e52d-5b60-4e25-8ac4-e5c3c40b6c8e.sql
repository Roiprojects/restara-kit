-- Fix security warnings: Add search_path to functions

-- Update get_category_path function with search_path
CREATE OR REPLACE FUNCTION get_category_path(category_id UUID)
RETURNS TABLE (id UUID, name TEXT, slug TEXT, level INTEGER) 
LANGUAGE SQL 
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH RECURSIVE category_tree AS (
    SELECT c.id, c.name, c.slug, c.parent_id, 0 as level
    FROM categories c
    WHERE c.id = category_id
    
    UNION ALL
    
    SELECT c.id, c.name, c.slug, c.parent_id, ct.level + 1
    FROM categories c
    INNER JOIN category_tree ct ON c.id = ct.parent_id
  )
  SELECT id, name, slug, level FROM category_tree ORDER BY level DESC;
$$;

-- Update calculate_custom_size_price function with search_path
CREATE OR REPLACE FUNCTION calculate_custom_size_price(
  p_product_id UUID,
  p_width_inches INTEGER,
  p_length_inches INTEGER,
  p_thickness_inches INTEGER
)
RETURNS NUMERIC 
LANGUAGE plpgsql 
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_price_per_sq_inch NUMERIC;
  v_thickness_base NUMERIC;
  v_thickness_multiplier NUMERIC;
  v_base_price NUMERIC;
  v_thickness_price NUMERIC;
BEGIN
  SELECT 
    price_per_square_inch,
    thickness_base_price,
    thickness_multiplier
  INTO 
    v_price_per_sq_inch,
    v_thickness_base,
    v_thickness_multiplier
  FROM custom_size_pricing
  WHERE product_id = p_product_id;
  
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  
  v_base_price := p_width_inches * p_length_inches * v_price_per_sq_inch;
  v_thickness_price := v_thickness_base + (p_thickness_inches * v_thickness_multiplier);
  
  RETURN v_base_price + v_thickness_price;
END;
$$;