
-- Allow admin users full access to master_attributes
CREATE POLICY "Admins can select master_attributes"
ON public.master_attributes FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert master_attributes"
ON public.master_attributes FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update master_attributes"
ON public.master_attributes FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete master_attributes"
ON public.master_attributes FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Allow admin users full access to master_attribute_values
CREATE POLICY "Admins can select master_attribute_values"
ON public.master_attribute_values FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert master_attribute_values"
ON public.master_attribute_values FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update master_attribute_values"
ON public.master_attribute_values FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete master_attribute_values"
ON public.master_attribute_values FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
