-- Seed Hero Banners
INSERT INTO public.banners (title, description, image_url, link_url, position, display_order, is_active, start_date, target_audience, banner_type) VALUES
(
  'ORTHOPEDIC COMFORT - NEW COLLECTION',
  'Perfect alignment for your spine and body',
  '/src/assets/hero-mattress-1.jpg',
  '/products',
  'hero',
  1,
  true,
  NOW(),
  'all',
  'hero'
),
(
  'MEMORY FOAM LUXURY - PREMIUM QUALITY',
  'Sleep deeper, wake up refreshed',
  '/src/assets/hero-mattress-2.jpg',
  '/products',
  'hero',
  2,
  true,
  NOW(),
  'all',
  'hero'
),
(
  'NATURAL LATEX - ECO-FRIENDLY',
  'Sustainable comfort for a better tomorrow',
  '/src/assets/hero-mattress-3.jpg',
  '/products',
  'hero',
  3,
  true,
  NOW(),
  'all',
  'hero'
)
ON CONFLICT DO NOTHING;