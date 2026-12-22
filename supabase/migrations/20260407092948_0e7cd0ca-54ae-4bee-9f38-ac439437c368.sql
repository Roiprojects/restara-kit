
ALTER TABLE public.products
ADD COLUMN category_id uuid REFERENCES public.categories(id);
