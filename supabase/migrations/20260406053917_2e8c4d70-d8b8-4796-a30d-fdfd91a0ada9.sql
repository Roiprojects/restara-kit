UPDATE products SET name = 'Easy Comfort Orthopedic Foam Mattress' WHERE slug = 'easy-comfort-orthopedic';

UPDATE testimonials SET review_text = REPLACE(review_text, 'Easy Comfort Orthopedic Mattress', 'Easy Comfort Orthopedic Foam Mattress') WHERE review_text LIKE '%Easy Comfort Orthopedic Mattress%';