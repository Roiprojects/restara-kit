-- Make pramod0605@gmail.com an admin
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role 
FROM auth.users 
WHERE email = 'pramod0605@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- Create product_sizes table for size-based pricing
CREATE TABLE IF NOT EXISTS public.product_sizes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  size_name TEXT NOT NULL,
  price NUMERIC NOT NULL,
  original_price NUMERIC,
  in_stock BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(product_id, size_name)
);

-- Create custom_size_pricing table for inch-based pricing
CREATE TABLE IF NOT EXISTS public.custom_size_pricing (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  price_per_square_inch NUMERIC NOT NULL,
  min_length_inches INTEGER NOT NULL DEFAULT 60,
  max_length_inches INTEGER NOT NULL DEFAULT 96,
  min_width_inches INTEGER NOT NULL DEFAULT 30,
  max_width_inches INTEGER NOT NULL DEFAULT 80,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(product_id)
);

-- Enable RLS
ALTER TABLE public.product_sizes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_size_pricing ENABLE ROW LEVEL SECURITY;

-- RLS Policies for product_sizes
CREATE POLICY "Product sizes viewable by everyone"
  ON public.product_sizes FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage product sizes"
  ON public.product_sizes FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for custom_size_pricing
CREATE POLICY "Custom pricing viewable by everyone"
  ON public.custom_size_pricing FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage custom pricing"
  ON public.custom_size_pricing FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- Create testimonials table
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  customer_location TEXT,
  rating NUMERIC NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT NOT NULL,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Testimonials viewable by everyone"
  ON public.testimonials FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage testimonials"
  ON public.testimonials FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- Add phone authentication support to profiles if not exists
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS bio TEXT;

-- Insert sample testimonials
INSERT INTO public.testimonials (customer_name, customer_location, rating, review_text, is_featured) VALUES
('Rajesh Kumar', 'Bangalore', 5, 'The Easy Comfort Orthopedic Mattress has completely transformed my sleep quality. My back pain has reduced significantly!', true),
('Priya Sharma', 'Mumbai', 5, 'Grand Supreme Luxury Mattress is worth every penny. The comfort and support are exceptional. Highly recommended!', true),
('Amit Patel', 'Delhi', 4.5, 'Great quality products at factory prices. The delivery was prompt and the mattress quality exceeded my expectations.', true),
('Sneha Reddy', 'Chennai', 5, 'Restara Memory Foam Pillow is amazing! No more neck pain in the mornings. Best purchase ever!', true);

-- Create triggers for updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_product_sizes_updated_at
  BEFORE UPDATE ON public.product_sizes
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_custom_size_pricing_updated_at
  BEFORE UPDATE ON public.custom_size_pricing
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_testimonials_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();