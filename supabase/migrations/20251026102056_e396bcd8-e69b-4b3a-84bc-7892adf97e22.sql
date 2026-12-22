-- Create site_settings table for managing contact info, social media, and other site-wide settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT UNIQUE NOT NULL,
  setting_value JSONB NOT NULL,
  category TEXT NOT NULL, -- 'contact', 'social', 'general'
  updated_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Public can read all settings
CREATE POLICY "Everyone can view site settings"
ON public.site_settings
FOR SELECT
USING (true);

-- Only admins can manage settings
CREATE POLICY "Admins can manage site settings"
ON public.site_settings
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Add updated_at trigger
CREATE TRIGGER update_site_settings_updated_at
BEFORE UPDATE ON public.site_settings
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- Seed default settings
INSERT INTO public.site_settings (setting_key, setting_value, category) VALUES
('contact_header', '{"phone": "+91 98765 43210", "email": "support@restara.com", "address_short": "Bengaluru, Karnataka"}'::jsonb, 'contact'),
('contact_footer', '{"address_full": "Restara Mattress Factory\n123 Industrial Area\nBengaluru, Karnataka 560001", "email": "support@restara.com", "phone": "+91 98765 43210", "fax": "+91 80 1234 5678", "business_hours": "Monday - Saturday: 9 AM - 7 PM\nSunday: 10 AM - 5 PM"}'::jsonb, 'contact'),
('social_media_links', '{"facebook": {"url": "https://facebook.com/restara", "enabled": true, "show_header": true, "show_footer": true}, "instagram": {"url": "https://instagram.com/restara", "enabled": true, "show_header": true, "show_footer": true}, "twitter": {"url": "https://twitter.com/restara", "enabled": true, "show_header": true, "show_footer": true}, "linkedin": {"url": "https://linkedin.com/company/restara", "enabled": true, "show_header": false, "show_footer": true}, "youtube": {"url": "", "enabled": false, "show_header": false, "show_footer": false}, "whatsapp": {"number": "+919876543210", "enabled": true, "show_header": true, "show_footer": false}}'::jsonb, 'social')
ON CONFLICT (setting_key) DO NOTHING;

-- Add fields to enquiries table for better management
ALTER TABLE public.enquiries 
ADD COLUMN IF NOT EXISTS internal_notes TEXT,
ADD COLUMN IF NOT EXISTS last_viewed_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS last_viewed_at TIMESTAMPTZ;

-- Update banners table to support new positions
ALTER TABLE public.banners
ADD COLUMN IF NOT EXISTS banner_type TEXT DEFAULT 'hero';

-- Update check constraint or add validation
COMMENT ON COLUMN public.banners.position IS 'Supported positions: hero, category_banner, promo_section, testimonial_bg, inner_page';