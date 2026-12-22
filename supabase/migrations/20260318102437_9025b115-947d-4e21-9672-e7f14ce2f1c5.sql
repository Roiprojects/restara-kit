
-- Add missing columns to inner_page_banners
ALTER TABLE public.inner_page_banners ADD COLUMN IF NOT EXISTS background_image TEXT;
ALTER TABLE public.inner_page_banners ADD COLUMN IF NOT EXISTS gradient_overlay TEXT DEFAULT 'primary';
ALTER TABLE public.inner_page_banners ADD COLUMN IF NOT EXISTS cta_text TEXT;
ALTER TABLE public.inner_page_banners ADD COLUMN IF NOT EXISTS cta_link TEXT;
ALTER TABLE public.inner_page_banners ADD COLUMN IF NOT EXISTS height TEXT DEFAULT 'medium';
ALTER TABLE public.inner_page_banners ADD COLUMN IF NOT EXISTS breadcrumbs JSONB DEFAULT '[]';

-- Add missing columns to testimonials for admin form compatibility
ALTER TABLE public.testimonials ADD COLUMN IF NOT EXISTS customer_location TEXT;
ALTER TABLE public.testimonials ADD COLUMN IF NOT EXISTS review_text TEXT;
ALTER TABLE public.testimonials ADD COLUMN IF NOT EXISTS product_id UUID REFERENCES public.products(id) ON DELETE SET NULL;
