
ALTER TABLE public.product_sizes
  ADD COLUMN IF NOT EXISTS size_category text,
  ADD COLUMN IF NOT EXISTS length_inches numeric,
  ADD COLUMN IF NOT EXISTS width_inches numeric,
  ADD COLUMN IF NOT EXISTS length_ft numeric,
  ADD COLUMN IF NOT EXISTS width_ft numeric;
