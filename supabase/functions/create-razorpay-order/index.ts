import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "npm:zod@3.25.76";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const createRazorpayOrderSchema = z.object({
  amount: z.coerce.number().positive().finite(),
  currency: z.string().trim().min(1).max(10).default("INR"),
  receipt: z.string().trim().min(1).max(100).optional(),
});

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = createRazorpayOrderSchema.safeParse(body);

    if (!parsed.success) {
      return new Response(JSON.stringify({
        error: "Invalid request data",
        details: parsed.error.flatten().fieldErrors,
      }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { amount, currency, receipt } = parsed.data;
    const keyId = Deno.env.get("RAZORPAY_KEY_ID");
    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET");

    if (!keyId) {
      return new Response(JSON.stringify({ error: "RAZORPAY_KEY_ID is not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!keySecret) {
      return new Response(JSON.stringify({ error: "RAZORPAY_KEY_SECRET is not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const amountInPaise = Math.round(amount * 100);
    if (!Number.isFinite(amountInPaise) || amountInPaise <= 0) {
      return new Response(JSON.stringify({ error: "Invalid amount after paise conversion" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + btoa(`${keyId}:${keySecret}`),
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency,
        receipt: receipt ?? `rcpt_${Date.now()}`,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return new Response(JSON.stringify({
        error: data?.error?.description || data?.error || "Failed to create Razorpay order",
        details: data,
      }), {
        status: response.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!data?.id || typeof data.amount !== "number" || !data?.currency) {
      return new Response(JSON.stringify({ error: "Razorpay order response missing required fields" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({
      id: data.id,
      razorpay_order_id: data.id,
      amount: data.amount,
      currency: data.currency,
      receipt: data.receipt ?? receipt ?? null,
      key_id: keyId,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
