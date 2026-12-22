
CREATE POLICY "Anyone can insert enquiries"
ON public.enquiries
FOR INSERT
TO anon
WITH CHECK (true);
