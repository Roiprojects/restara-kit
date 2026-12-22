import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.76.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmailRequest {
  to: string;
  subject: string;
  orderNumber: string;
  status: string;
  trackingNumber?: string;
  orderDetails: any;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    
    if (!resendApiKey) {
      console.log('RESEND_API_KEY not configured, skipping email');
      return new Response(
        JSON.stringify({ success: false, message: 'Email service not configured' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { to, subject, orderNumber, status, trackingNumber, orderDetails }: EmailRequest = await req.json();

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
            .content { background: #f9fafb; padding: 30px; }
            .order-info { background: white; padding: 20px; margin: 20px 0; border-radius: 8px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
            .btn { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Restara Mattress</h1>
              <p>Sleep Crafted with Precision, Pride & Comfort</p>
            </div>
            <div class="content">
              <h2>Order ${status === 'confirmed' ? 'Confirmed' : status === 'shipped' ? 'Dispatched' : status === 'delivered' ? 'Delivered' : 'Update'}</h2>
              <div class="order-info">
                <p><strong>Order Number:</strong> ${orderNumber}</p>
                <p><strong>Status:</strong> ${status.toUpperCase()}</p>
                ${trackingNumber ? `<p><strong>Tracking ID:</strong> ${trackingNumber}</p>` : ''}
                <p><strong>Total Amount:</strong> ₹${orderDetails.total_amount}</p>
              </div>
              <p>${
                status === 'confirmed' 
                  ? `Thank you for shopping with Restara Mattress. Your order ${orderNumber} has been successfully placed. We will notify you once your order is dispatched.`
                  : status === 'shipped'
                  ? `Good news! Your Restara Mattress order ${orderNumber} has been dispatched.${trackingNumber ? ` Tracking ID: ${trackingNumber}.` : ''} You can track your order for delivery updates.`
                  : status === 'delivered'
                  ? `Your Restara Mattress order ${orderNumber} has been delivered successfully. We hope you enjoy a comfortable sleep experience with us.`
                  : `Your Restara Mattress order ${orderNumber} status has been updated to ${status}.`
              }</p>
              <a href="${Deno.env.get('SUPABASE_URL')?.replace('supabase.co', 'lovable.app') || ''}/my-orders" class="btn">View Order Details</a>
            </div>
            <div class="footer">
              <p>Restara Mattress - Factory Direct from Bangalore</p>
              <p>Questions? Contact us at support@restara.com</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Restara Mattress <orders@resend.dev>',
        to: [to],
        subject: subject,
        html: htmlContent,
      }),
    });

    const data = await response.json();
    console.log('Email sent:', data);

    return new Response(
      JSON.stringify({ success: true, data }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error sending email:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
