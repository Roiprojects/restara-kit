-- Allow service role to insert products for initial seeding
-- This policy allows inserting products when there are no products in the table yet
CREATE POLICY "Allow initial product seeding"
ON public.products
FOR INSERT
TO anon, authenticated
WITH CHECK (
  (SELECT COUNT(*) FROM public.products) = 0
);