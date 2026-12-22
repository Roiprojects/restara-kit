import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { orderId } = await req.json();

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Fetch order details
    const { data: order, error: orderError } = await supabaseClient
      .from("orders")
      .select(`
        *,
        order_items (
          id,
          product_name,
          quantity,
          price_at_purchase,
          size
        )
      `)
      .eq("id", orderId)
      .single();

    if (orderError || !order) {
      throw new Error("Order not found");
    }

    // Generate invoice HTML
    const invoiceHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
    .header { text-align: center; margin-bottom: 30px; }
    .logo { font-size: 24px; font-weight: bold; color: #2563eb; }
    .invoice-details { margin: 20px 0; }
    .invoice-details table { width: 100%; }
    .invoice-details td { padding: 5px; }
    .items-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    .items-table th, .items-table td { border: 1px solid #ddd; padding: 10px; text-align: left; }
    .items-table th { background-color: #f3f4f6; }
    .total { text-align: right; margin-top: 20px; font-size: 18px; font-weight: bold; }
    .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">RESTARA MATTRESS</div>
    <p>Sleep Crafted with Precision, Pride & Comfort</p>
    <p>Factory: Bangalore, India</p>
  </div>

  <h1>INVOICE</h1>

  <div class="invoice-details">
    <table>
      <tr>
        <td><strong>Invoice Number:</strong></td>
        <td>${order.order_number}</td>
        <td><strong>Date:</strong></td>
        <td>${new Date(order.created_at).toLocaleDateString()}</td>
      </tr>
      <tr>
        <td><strong>Email:</strong></td>
        <td>${order.email}</td>
        <td><strong>Phone:</strong></td>
        <td>${order.phone}</td>
      </tr>
      <tr>
        <td><strong>Payment Method:</strong></td>
        <td>${order.payment_method.toUpperCase()}</td>
        <td><strong>Status:</strong></td>
        <td>${order.status.toUpperCase()}</td>
      </tr>
    </table>
  </div>

  <h3>Shipping Address</h3>
  <p>
    ${order.shipping_address.full_name}<br>
    ${order.shipping_address.address_line1}<br>
    ${order.shipping_address.address_line2 ? order.shipping_address.address_line2 + "<br>" : ""}
    ${order.shipping_address.city}, ${order.shipping_address.state} - ${order.shipping_address.pincode}<br>
    Phone: ${order.shipping_address.phone}
  </p>

  <h3>Order Items</h3>
  <table class="items-table">
    <thead>
      <tr>
        <th>Product</th>
        <th>Size</th>
        <th>Quantity</th>
        <th>Price</th>
        <th>Total</th>
      </tr>
    </thead>
    <tbody>
      ${order.order_items
        .map(
          (item: any) => `
        <tr>
          <td>${item.product_name}</td>
          <td>${item.size || "N/A"}</td>
          <td>${item.quantity}</td>
          <td>₹${item.price_at_purchase.toLocaleString()}</td>
          <td>₹${(item.quantity * item.price_at_purchase).toLocaleString()}</td>
        </tr>
      `
        )
        .join("")}
    </tbody>
  </table>

  <div class="total">
    <p>Subtotal: ₹${(order.total_amount - 500).toLocaleString()}</p>
    <p>Shipping: ₹500</p>
    <p>Total Amount: ₹${order.total_amount.toLocaleString()}</p>
  </div>

  <div class="footer">
    <p>Thank you for your business!</p>
    <p>For queries, contact us at support@restara.com</p>
    <p>www.restara.com</p>
  </div>
</body>
</html>
    `;

    return new Response(JSON.stringify({ html: invoiceHtml }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error generating invoice:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
