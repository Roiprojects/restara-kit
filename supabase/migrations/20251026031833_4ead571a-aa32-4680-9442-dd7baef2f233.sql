-- Phase 1.2: Create all tables, indexes, functions, and RLS policies

-- ============================================
-- 1. CREATE NEW TABLES
-- ============================================

-- 1.1 Categories Table (Unlimited Hierarchy)
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  parent_id UUID REFERENCES categories(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  image_url TEXT,
  meta_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 1.2 Master Attributes System
CREATE TABLE IF NOT EXISTS master_attributes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('size', 'thickness', 'firmness', 'material', 'color', 'other')),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS master_attribute_values (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attribute_id UUID NOT NULL REFERENCES master_attributes(id) ON DELETE CASCADE,
  value TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(attribute_id, value)
);

-- 1.3 Product-Attribute Relationship
CREATE TABLE IF NOT EXISTS product_attributes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  attribute_id UUID NOT NULL REFERENCES master_attributes(id) ON DELETE CASCADE,
  attribute_value_id UUID NOT NULL REFERENCES master_attribute_values(id) ON DELETE CASCADE,
  price NUMERIC,
  original_price NUMERIC,
  in_stock BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(product_id, attribute_id, attribute_value_id)
);

-- 1.4 Customer Enquiries System
CREATE TABLE IF NOT EXISTS enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'assigned', 'in_progress', 'resolved', 'closed')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  assigned_to UUID,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  enquiry_type TEXT DEFAULT 'general' CHECK (enquiry_type IN ('general', 'product', 'order', 'callback_request', 'custom_size')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  resolved_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS enquiry_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  message TEXT NOT NULL,
  is_internal_note BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 1.5 Banner Management System
CREATE TABLE IF NOT EXISTS banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  link_url TEXT,
  position TEXT NOT NULL DEFAULT 'hero' CHECK (position IN ('hero', 'sidebar', 'footer', 'popup', 'category')),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  start_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  end_date TIMESTAMPTZ,
  target_audience TEXT NOT NULL DEFAULT 'all' CHECK (target_audience IN ('all', 'new_users', 'existing_customers', 'specific_users')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS banner_targets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  banner_id UUID NOT NULL REFERENCES banners(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(banner_id, user_id)
);

-- 1.6 Notification System
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  type TEXT NOT NULL CHECK (type IN ('order_status', 'promotional', 'system', 'enquiry_response', 'stock_alert')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  send_email BOOLEAN DEFAULT false,
  send_sms BOOLEAN DEFAULT false,
  is_read BOOLEAN DEFAULT false,
  related_order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
  related_enquiry_id UUID REFERENCES enquiries(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  sent_at TIMESTAMPTZ,
  read_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  order_confirmed BOOLEAN DEFAULT true,
  order_dispatched BOOLEAN DEFAULT true,
  order_delivered BOOLEAN DEFAULT true,
  order_cancelled BOOLEAN DEFAULT true,
  promotional_email BOOLEAN DEFAULT true,
  promotional_sms BOOLEAN DEFAULT false,
  enquiry_response BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 2. ALTER EXISTING TABLES
-- ============================================

-- Add category_id to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES categories(id) ON DELETE SET NULL;

-- Add thickness columns to product_sizes
ALTER TABLE product_sizes ADD COLUMN IF NOT EXISTS thickness_inches INTEGER CHECK (thickness_inches IS NULL OR thickness_inches IN (4, 6, 8, 10));
ALTER TABLE product_sizes ADD COLUMN IF NOT EXISTS thickness_price_modifier NUMERIC DEFAULT 0;

-- Add thickness pricing to custom_size_pricing
ALTER TABLE custom_size_pricing ADD COLUMN IF NOT EXISTS thickness_base_price NUMERIC DEFAULT 500;
ALTER TABLE custom_size_pricing ADD COLUMN IF NOT EXISTS thickness_multiplier NUMERIC DEFAULT 100;
ALTER TABLE custom_size_pricing ADD COLUMN IF NOT EXISTS min_thickness_inches INTEGER DEFAULT 4;
ALTER TABLE custom_size_pricing ADD COLUMN IF NOT EXISTS max_thickness_inches INTEGER DEFAULT 10;

-- Add shipping management to orders
ALTER TABLE orders ADD COLUMN IF NOT EXISTS courier_partner TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS pickup_date DATE;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS expected_delivery_date DATE;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS actual_delivery_date DATE;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_label_url TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS internal_notes TEXT;

-- ============================================
-- 3. CREATE INDEXES
-- ============================================

-- Categories indexes
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_active ON categories(is_active);

-- Master attributes indexes
CREATE INDEX IF NOT EXISTS idx_master_attribute_values_attribute_id ON master_attribute_values(attribute_id);

-- Product attributes indexes
CREATE INDEX IF NOT EXISTS idx_product_attributes_product_id ON product_attributes(product_id);
CREATE INDEX IF NOT EXISTS idx_product_attributes_attribute_id ON product_attributes(attribute_id);

-- Products indexes
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);

-- Enquiries indexes
CREATE INDEX IF NOT EXISTS idx_enquiries_user_id ON enquiries(user_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_assigned_to ON enquiries(assigned_to);
CREATE INDEX IF NOT EXISTS idx_enquiry_responses_enquiry_id ON enquiry_responses(enquiry_id);

-- Banners indexes
CREATE INDEX IF NOT EXISTS idx_banners_active ON banners(is_active);
CREATE INDEX IF NOT EXISTS idx_banners_position ON banners(position);
CREATE INDEX IF NOT EXISTS idx_banners_dates ON banners(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_banner_targets_banner_id ON banner_targets(banner_id);

-- Notifications indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- Orders indexes
CREATE INDEX IF NOT EXISTS idx_orders_courier_partner ON orders(courier_partner);
CREATE INDEX IF NOT EXISTS idx_orders_tracking_number ON orders(tracking_number);

-- ============================================
-- 4. CREATE FUNCTIONS
-- ============================================

-- Function to get category hierarchy path (for breadcrumbs)
CREATE OR REPLACE FUNCTION get_category_path(category_id UUID)
RETURNS TABLE (id UUID, name TEXT, slug TEXT, level INTEGER) AS $$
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
$$ LANGUAGE SQL STABLE;

-- Function to calculate custom size price
CREATE OR REPLACE FUNCTION calculate_custom_size_price(
  p_product_id UUID,
  p_width_inches INTEGER,
  p_length_inches INTEGER,
  p_thickness_inches INTEGER
)
RETURNS NUMERIC AS $$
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
$$ LANGUAGE plpgsql STABLE;

-- Function to auto-create notification preferences on user signup
CREATE OR REPLACE FUNCTION create_notification_preferences()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO notification_preferences (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ============================================
-- 5. CREATE TRIGGERS
-- ============================================

DROP TRIGGER IF EXISTS on_auth_user_notification_prefs ON auth.users;
CREATE TRIGGER on_auth_user_notification_prefs
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_notification_preferences();

-- ============================================
-- 6. ENABLE RLS
-- ============================================

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_attributes ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_attribute_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_attributes ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiry_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE banner_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 7. CREATE RLS POLICIES
-- ============================================

-- Categories Policies
CREATE POLICY "Everyone can view active categories"
  ON categories FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins and inventory managers can manage categories"
  ON categories FOR ALL
  USING (
    has_role(auth.uid(), 'admin'::app_role) OR 
    has_role(auth.uid(), 'inventory_manager'::app_role)
  );

-- Master Attributes Policies
CREATE POLICY "Everyone can view active attributes"
  ON master_attributes FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins and inventory managers can manage attributes"
  ON master_attributes FOR ALL
  USING (
    has_role(auth.uid(), 'admin'::app_role) OR 
    has_role(auth.uid(), 'inventory_manager'::app_role)
  );

-- Master Attribute Values Policies
CREATE POLICY "Everyone can view active attribute values"
  ON master_attribute_values FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins and inventory managers can manage attribute values"
  ON master_attribute_values FOR ALL
  USING (
    has_role(auth.uid(), 'admin'::app_role) OR 
    has_role(auth.uid(), 'inventory_manager'::app_role)
  );

-- Product Attributes Policies
CREATE POLICY "Everyone can view product attributes"
  ON product_attributes FOR SELECT
  USING (true);

CREATE POLICY "Admins and inventory managers can manage product attributes"
  ON product_attributes FOR ALL
  USING (
    has_role(auth.uid(), 'admin'::app_role) OR 
    has_role(auth.uid(), 'inventory_manager'::app_role)
  );

-- Enquiries Policies
CREATE POLICY "Users can view their own enquiries"
  ON enquiries FOR SELECT
  USING (
    user_id = auth.uid() OR
    has_role(auth.uid(), 'admin'::app_role) OR
    has_role(auth.uid(), 'support_agent'::app_role) OR
    has_role(auth.uid(), 'order_manager'::app_role)
  );

CREATE POLICY "Anyone can create enquiries"
  ON enquiries FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Support staff can update enquiries"
  ON enquiries FOR UPDATE
  USING (
    has_role(auth.uid(), 'admin'::app_role) OR
    has_role(auth.uid(), 'support_agent'::app_role) OR
    has_role(auth.uid(), 'order_manager'::app_role)
  );

CREATE POLICY "Only admins can delete enquiries"
  ON enquiries FOR DELETE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Enquiry Responses Policies
CREATE POLICY "Users can view their enquiry responses"
  ON enquiry_responses FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM enquiries 
      WHERE enquiries.id = enquiry_responses.enquiry_id 
      AND (enquiries.user_id = auth.uid() OR is_internal_note = false)
    ) OR
    has_role(auth.uid(), 'admin'::app_role) OR
    has_role(auth.uid(), 'support_agent'::app_role)
  );

CREATE POLICY "Support staff can create responses"
  ON enquiry_responses FOR INSERT
  WITH CHECK (
    has_role(auth.uid(), 'admin'::app_role) OR
    has_role(auth.uid(), 'support_agent'::app_role) OR
    has_role(auth.uid(), 'order_manager'::app_role)
  );

-- Banners Policies
CREATE POLICY "Everyone can view active banners"
  ON banners FOR SELECT
  USING (
    is_active = true AND
    start_date <= now() AND
    (end_date IS NULL OR end_date >= now())
  );

CREATE POLICY "Admins and marketing managers can manage banners"
  ON banners FOR ALL
  USING (
    has_role(auth.uid(), 'admin'::app_role) OR
    has_role(auth.uid(), 'marketing_manager'::app_role)
  );

-- Banner Targets Policies
CREATE POLICY "Users can view their banner targets"
  ON banner_targets FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Marketing managers can manage banner targets"
  ON banner_targets FOR ALL
  USING (
    has_role(auth.uid(), 'admin'::app_role) OR
    has_role(auth.uid(), 'marketing_manager'::app_role)
  );

-- Notifications Policies
CREATE POLICY "Users can view their own notifications"
  ON notifications FOR SELECT
  USING (user_id = auth.uid() OR user_id IS NULL);

CREATE POLICY "Users can update their own notifications"
  ON notifications FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Staff can create notifications"
  ON notifications FOR INSERT
  WITH CHECK (
    has_role(auth.uid(), 'admin'::app_role) OR
    has_role(auth.uid(), 'marketing_manager'::app_role) OR
    has_role(auth.uid(), 'support_agent'::app_role) OR
    has_role(auth.uid(), 'order_manager'::app_role)
  );

-- Notification Preferences Policies
CREATE POLICY "Users can view their own preferences"
  ON notification_preferences FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can update their own preferences"
  ON notification_preferences FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "System can insert preferences"
  ON notification_preferences FOR INSERT
  WITH CHECK (true);

-- ============================================
-- 8. SEED SAMPLE DATA
-- ============================================

-- Insert main categories
INSERT INTO categories (name, slug, description, parent_id, display_order, is_active) VALUES
('Mattresses', 'mattresses', 'Premium handcrafted mattresses for perfect sleep', NULL, 1, true),
('Pillows', 'pillows', 'Ergonomic pillows for neck and head support', NULL, 2, true),
('Mattress Protectors', 'mattress-protectors', 'Protect your mattress investment', NULL, 3, true)
ON CONFLICT (slug) DO NOTHING;

-- Insert mattress subcategories
INSERT INTO categories (name, slug, description, parent_id, display_order, is_active)
SELECT 'Orthopedic', 'orthopedic', 'Medically designed for spine support', id, 1, true FROM categories WHERE slug = 'mattresses'
UNION ALL
SELECT 'Memory Foam', 'memory-foam', 'Contouring comfort technology', id, 2, true FROM categories WHERE slug = 'mattresses'
UNION ALL
SELECT 'Latex', 'latex', 'Natural and eco-friendly', id, 3, true FROM categories WHERE slug = 'mattresses'
ON CONFLICT (slug) DO NOTHING;

-- Insert orthopedic sub-subcategories
INSERT INTO categories (name, slug, description, parent_id, display_order, is_active)
SELECT 'Firm Support', 'firm-support', 'Extra firm for back pain relief', id, 1, true FROM categories WHERE slug = 'orthopedic'
UNION ALL
SELECT 'Medium Support', 'medium-support', 'Balanced comfort and support', id, 2, true FROM categories WHERE slug = 'orthopedic'
ON CONFLICT (slug) DO NOTHING;

-- Insert pillow subcategories
INSERT INTO categories (name, slug, description, parent_id, display_order, is_active)
SELECT 'Neck Support', 'neck-support', 'Cervical support pillows', id, 1, true FROM categories WHERE slug = 'pillows'
UNION ALL
SELECT 'Cooling Pillows', 'cooling-pillows', 'Temperature regulating pillows', id, 2, true FROM categories WHERE slug = 'pillows'
ON CONFLICT (slug) DO NOTHING;

-- Insert protector subcategories
INSERT INTO categories (name, slug, description, parent_id, display_order, is_active)
SELECT 'Waterproof', 'waterproof', 'Complete liquid protection', id, 1, true FROM categories WHERE slug = 'mattress-protectors'
UNION ALL
SELECT 'Hypoallergenic', 'hypoallergenic', 'Dust mite and allergen barrier', id, 2, true FROM categories WHERE slug = 'mattress-protectors'
ON CONFLICT (slug) DO NOTHING;

-- Insert master attributes
INSERT INTO master_attributes (name, slug, type, display_order, is_active) VALUES
('Size', 'size', 'size', 1, true),
('Thickness', 'thickness', 'thickness', 2, true),
('Firmness', 'firmness', 'firmness', 3, true),
('Material', 'material', 'material', 4, true)
ON CONFLICT (slug) DO NOTHING;

-- Insert size attribute values
INSERT INTO master_attribute_values (attribute_id, value, display_order, is_active)
SELECT id, 'Single', 1, true FROM master_attributes WHERE slug = 'size'
UNION ALL
SELECT id, 'Double', 2, true FROM master_attributes WHERE slug = 'size'
UNION ALL
SELECT id, 'Queen', 3, true FROM master_attributes WHERE slug = 'size'
UNION ALL
SELECT id, 'King', 4, true FROM master_attributes WHERE slug = 'size'
UNION ALL
SELECT id, 'Custom', 5, true FROM master_attributes WHERE slug = 'size'
ON CONFLICT (attribute_id, value) DO NOTHING;

-- Insert thickness attribute values
INSERT INTO master_attribute_values (attribute_id, value, display_order, is_active)
SELECT id, '4 inch', 1, true FROM master_attributes WHERE slug = 'thickness'
UNION ALL
SELECT id, '6 inch', 2, true FROM master_attributes WHERE slug = 'thickness'
UNION ALL
SELECT id, '8 inch', 3, true FROM master_attributes WHERE slug = 'thickness'
UNION ALL
SELECT id, '10 inch', 4, true FROM master_attributes WHERE slug = 'thickness'
ON CONFLICT (attribute_id, value) DO NOTHING;

-- Insert firmness attribute values
INSERT INTO master_attribute_values (attribute_id, value, display_order, is_active)
SELECT id, 'Soft', 1, true FROM master_attributes WHERE slug = 'firmness'
UNION ALL
SELECT id, 'Medium', 2, true FROM master_attributes WHERE slug = 'firmness'
UNION ALL
SELECT id, 'Firm', 3, true FROM master_attributes WHERE slug = 'firmness'
UNION ALL
SELECT id, 'Extra Firm', 4, true FROM master_attributes WHERE slug = 'firmness'
ON CONFLICT (attribute_id, value) DO NOTHING;

-- Insert material attribute values
INSERT INTO master_attribute_values (attribute_id, value, display_order, is_active)
SELECT id, 'Memory Foam', 1, true FROM master_attributes WHERE slug = 'material'
UNION ALL
SELECT id, 'Latex', 2, true FROM master_attributes WHERE slug = 'material'
UNION ALL
SELECT id, 'Orthopedic', 3, true FROM master_attributes WHERE slug = 'material'
UNION ALL
SELECT id, 'Cotton', 4, true FROM master_attributes WHERE slug = 'material'
UNION ALL
SELECT id, 'Cooling Gel', 5, true FROM master_attributes WHERE slug = 'material'
ON CONFLICT (attribute_id, value) DO NOTHING;