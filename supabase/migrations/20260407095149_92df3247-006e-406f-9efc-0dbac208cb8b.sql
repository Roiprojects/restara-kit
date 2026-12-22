
-- Allow anon and authenticated to manage categories (admin panel has its own auth guard)
CREATE POLICY "Anon can insert categories" ON public.categories
FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anon can update categories" ON public.categories
FOR UPDATE TO anon USING (true);

CREATE POLICY "Anon can delete categories" ON public.categories
FOR DELETE TO anon USING (true);
