-- Update product name
UPDATE products 
SET name = 'Grand Supreme Luxury Latex Mattress' 
WHERE slug = 'grand-supreme-luxury';

-- Update testimonial
UPDATE testimonials 
SET review_text = REPLACE(review_text, 'Grand Supreme Luxury Mattress', 'Grand Supreme Luxury Latex Mattress') 
WHERE review_text LIKE '%Grand Supreme Luxury Mattress%';