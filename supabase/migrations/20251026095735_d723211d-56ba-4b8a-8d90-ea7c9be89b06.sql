-- Add GST fields to orders table
ALTER TABLE orders
ADD COLUMN gst_company_name TEXT,
ADD COLUMN gst_number TEXT,
ADD COLUMN subtotal NUMERIC,
ADD COLUMN gst_amount NUMERIC DEFAULT 0,
ADD COLUMN is_gst_invoice BOOLEAN DEFAULT false;

-- Add validation for GSTIN format
ALTER TABLE orders
ADD CONSTRAINT gst_number_format 
CHECK (gst_number IS NULL OR gst_number ~ '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$');

-- Create enquiry_attachments table for support ticket file uploads
CREATE TABLE enquiry_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
  response_id UUID REFERENCES enquiry_responses(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_type TEXT NOT NULL,
  uploaded_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on enquiry_attachments
ALTER TABLE enquiry_attachments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for enquiry_attachments
CREATE POLICY "Users can view their enquiry attachments"
ON enquiry_attachments
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM enquiries 
    WHERE enquiries.id = enquiry_attachments.enquiry_id 
    AND (enquiries.user_id = auth.uid() OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'support_agent'::app_role))
  )
);

CREATE POLICY "Support staff can upload attachments"
ON enquiry_attachments
FOR INSERT
WITH CHECK (
  has_role(auth.uid(), 'admin'::app_role) 
  OR has_role(auth.uid(), 'support_agent'::app_role)
  OR EXISTS (
    SELECT 1 FROM enquiries 
    WHERE enquiries.id = enquiry_attachments.enquiry_id 
    AND enquiries.user_id = auth.uid()
  )
);

-- Create storage bucket for support attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('support-attachments', 'support-attachments', true);

-- RLS policies for support-attachments bucket
CREATE POLICY "Users can upload to their enquiry folders"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'support-attachments' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view support attachments"
ON storage.objects
FOR SELECT
USING (bucket_id = 'support-attachments');

-- Create indexes for better performance
CREATE INDEX idx_orders_gst_invoice ON orders(is_gst_invoice) WHERE is_gst_invoice = true;
CREATE INDEX idx_enquiry_attachments_enquiry_id ON enquiry_attachments(enquiry_id);
CREATE INDEX idx_enquiry_attachments_response_id ON enquiry_attachments(response_id);