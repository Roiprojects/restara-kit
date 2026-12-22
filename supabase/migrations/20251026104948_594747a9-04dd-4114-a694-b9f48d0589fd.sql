-- Create inner_page_banners table
CREATE TABLE IF NOT EXISTS public.inner_page_banners (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  page_route TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  background_image TEXT,
  gradient_overlay TEXT NOT NULL DEFAULT 'primary',
  cta_text TEXT,
  cta_link TEXT,
  height TEXT NOT NULL DEFAULT 'medium',
  breadcrumbs JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.inner_page_banners ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Everyone can view active inner page banners"
  ON public.inner_page_banners
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins and marketing managers can manage inner page banners"
  ON public.inner_page_banners
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'marketing_manager'::app_role));

-- Seed existing inner page banners
INSERT INTO public.inner_page_banners (page_route, title, subtitle, background_image, gradient_overlay, cta_text, cta_link, height, breadcrumbs) VALUES
  ('/about', 'Crafted with Pride in Bengaluru', 'Sleep Crafted with Precision, Pride & Comfort — 🇮🇳 Proudly Made in India', 'factory-bengaluru.jpg', 'accent', 'Schedule Factory Visit', '/contact', 'large', '[{"label":"Home","href":"/"},{"label":"About Us"}]'),
  ('/contact', 'We''re Here to Help', 'Have questions? Our team is ready to assist you with any enquiries about our products and services', 'lifestyle-comfort.jpg', 'secondary', null, null, 'medium', '[{"label":"Home","href":"/"},{"label":"Contact"}]'),
  ('/products', 'Discover Your Perfect Sleep', 'Handcrafted mattresses designed for ultimate comfort and support — Proudly Made in India 🇮🇳', 'product-orthopedic.jpg', 'primary', null, null, 'medium', '[{"label":"Home","href":"/"},{"label":"Products"}]')
ON CONFLICT (page_route) DO NOTHING;