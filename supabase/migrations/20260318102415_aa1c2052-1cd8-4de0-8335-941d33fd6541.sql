
-- Add missing columns to existing tables
ALTER TABLE public.banners ADD COLUMN IF NOT EXISTS target_audience TEXT DEFAULT 'all';
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL;
ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS last_viewed_by UUID;
ALTER TABLE public.enquiries ADD COLUMN IF NOT EXISTS last_viewed_at TIMESTAMPTZ;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS send_email BOOLEAN DEFAULT false;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS send_sms BOOLEAN DEFAULT false;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS sent_at TIMESTAMPTZ;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS target_type TEXT DEFAULT 'all';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.custom_size_pricing ADD COLUMN IF NOT EXISTS min_thickness_inches NUMERIC DEFAULT 4;
ALTER TABLE public.custom_size_pricing ADD COLUMN IF NOT EXISTS max_thickness_inches NUMERIC DEFAULT 12;

-- Master attributes table
CREATE TABLE public.master_attributes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL DEFAULT 'other',
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.master_attributes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read master_attributes" ON public.master_attributes FOR SELECT USING (true);
CREATE POLICY "Admins manage master_attributes" ON public.master_attributes FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Master attribute values table
CREATE TABLE public.master_attribute_values (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attribute_id UUID REFERENCES public.master_attributes(id) ON DELETE CASCADE NOT NULL,
  value TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.master_attribute_values ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read master_attribute_values" ON public.master_attribute_values FOR SELECT USING (true);
CREATE POLICY "Admins manage master_attribute_values" ON public.master_attribute_values FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Enquiry responses table
CREATE TABLE public.enquiry_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID REFERENCES public.enquiries(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  message TEXT NOT NULL,
  is_internal_note BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.enquiry_responses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage enquiry_responses" ON public.enquiry_responses FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Enquiry attachments table
CREATE TABLE public.enquiry_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID REFERENCES public.enquiries(id) ON DELETE CASCADE NOT NULL,
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.enquiry_attachments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage enquiry_attachments" ON public.enquiry_attachments FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users view own enquiry attachments" ON public.enquiry_attachments FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.enquiries WHERE enquiries.id = enquiry_attachments.enquiry_id AND enquiries.user_id = auth.uid())
);
