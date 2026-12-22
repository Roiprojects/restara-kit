-- Update actual products in database with multiple images and YouTube URLs

-- Update Easy Comfort Orthopedic Mattress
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
WHERE slug = 'easy-comfort-orthopedic';

-- Update Grand Supreme Luxury Mattress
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
WHERE slug = 'grand-supreme-luxury';

-- Update Memory Foam Mattress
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
WHERE slug = 'memory-foam-mattress';