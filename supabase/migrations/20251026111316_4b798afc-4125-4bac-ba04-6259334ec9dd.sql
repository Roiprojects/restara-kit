-- Add youtube_url column to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS youtube_url TEXT;

-- Update Orthopedic Mattress with multiple images and YouTube link
UPDATE products 
SET 
  images = ARRAY[
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80',
    'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=800&q=80',
    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80',
    'https://images.unsplash.com/photo-1616627988857-8f8b0b6d0f7c?w=800&q=80',
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80'
  ],
  youtube_url = 'https://www.youtube.com/watch?v=MZmaNX4bCPE'
WHERE slug = 'orthopedic-mattress-deluxe';

-- Update Memory Foam Mattress with multiple images and YouTube link
UPDATE products 
SET 
  images = ARRAY[
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=80',
    'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=80',
    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800&q=80',
    'https://images.unsplash.com/photo-1556228578-dd339a8f7be0?w=800&q=80',
    'https://images.unsplash.com/photo-1505693314120-0d443867891c?w=800&q=80'
  ],
  youtube_url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
WHERE slug = 'memory-foam-comfort';

-- Update Luxury Latex Mattress with multiple images and YouTube link
UPDATE products 
SET 
  images = ARRAY[
    'https://images.unsplash.com/photo-1505692433770-36f19f51681d?w=800&q=80',
    'https://images.unsplash.com/photo-1615526675159-22f50c3e979e?w=800&q=80',
    'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&q=80',
    'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=800&q=80',
    'https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=800&q=80'
  ],
  youtube_url = 'https://www.youtube.com/watch?v=ScMzIvxBSi4'
WHERE slug = 'luxury-latex-mattress';

-- Update Memory Foam Pillow with multiple images and YouTube link
UPDATE products 
SET 
  images = ARRAY[
    'https://images.unsplash.com/photo-1584949091550-c3dcfe35a4e2?w=800&q=80',
    'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800&q=80',
    'https://images.unsplash.com/photo-1615184697985-c9bde1b07da7?w=800&q=80',
    'https://images.unsplash.com/photo-1631049552240-59c37f38802b?w=800&q=80',
    'https://images.unsplash.com/photo-1631049035634-c04c635e26c4?w=800&q=80'
  ],
  youtube_url = 'https://www.youtube.com/watch?v=2FfpB0WQa8s'
WHERE slug = 'memory-foam-pillow';

-- Update Waterproof Mattress Protector with more images and YouTube link
UPDATE products 
SET 
  images = ARRAY[
    'https://images.unsplash.com/photo-1505692433770-36f19f51681d?w=800&q=80',
    'https://images.unsplash.com/photo-1615526675159-22f50c3e979e?w=800&q=80',
    'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&q=80',
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80',
    'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=800&q=80'
  ],
  youtube_url = 'https://www.youtube.com/watch?v=bNyUyrR0PHo'
WHERE slug = 'waterproof-mattress-protector';