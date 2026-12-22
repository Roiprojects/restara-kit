-- Update sample products with multiple images to demonstrate multi-image feature

UPDATE products 
SET images = ARRAY[
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800',
  'https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=800',
  'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
  'https://images.unsplash.com/photo-1616627988857-8f8b0b6d0f7c?w=800'
]
WHERE slug = 'orthopedic-mattress-deluxe';

UPDATE products 
SET images = ARRAY[
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
  'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800',
  'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=800'
]
WHERE slug = 'memory-foam-comfort';

UPDATE products 
SET images = ARRAY[
  'https://images.unsplash.com/photo-1505692433770-36f19f51681d?w=800',
  'https://images.unsplash.com/photo-1615526675159-22f50c3e979e?w=800',
  'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800'
]
WHERE slug = 'waterproof-mattress-protector';