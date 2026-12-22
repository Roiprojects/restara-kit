import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Nettyfish RetailSMS – DLT-approved templates for Restara Mattress
const NETTYFISH_URL = 'http://retailsms.nettyfish.com/api/mt/SendSMS';
const DEFAULT_API_KEY = 'iEaDdKsrOEifkO2UBQFtJQ';
const DEFAULT_SENDER_ID = 'RESMAT';
const DEFAULT_PE_ID = '1701176958583669671';

type TemplateKey = 'otp' | 'order_confirmation' | 'delivery';

const TEMPLATES: Record<TemplateKey, { dltId: string; build: (v: string) => string }> = {
  otp: {
    dltId: '1707177313459026628',
    build: (otp) => `Your Restara Mattress login OTP is ${otp}. This OTP is valid for 10 minutes. Do not share this OTP with anyone.`,
  },
  order_confirmation: {
    dltId: '1707177546490474973',
    build: (orderNo) => `Thank you for shopping with Restara Mattress. Your order ${orderNo} has been successfully placed. We will notify you once your order is dispatched.`,
  },
  delivery: {
    dltId: '1707177546497848701',
    build: (orderNo) => `Your Restara Mattress order ${orderNo} has been delivered successfully. We hope you enjoy a comfortable sleep experience with us.`,
  },
};

function normalizePhone(input: string): string {
  // Nettyfish expects 91XXXXXXXXXX (no leading +)
  let p = String(input || '').replace(/\s+/g, '').replace(/[-()]/g, '');
  if (p.startsWith('+')) p = p.slice(1);
  // Strip leading zeros (e.g. 09380127191 -> 9380127191)
  p = p.replace(/^0+/, '');
  if (p.length === 10) p = '91' + p;
  // If user entered 12 digits starting with 91 already, keep as-is
  if (p.length === 11 && p.startsWith('1')) p = '9' + p; // unlikely safety
  return p;
}

export async function sendNettyfishSms(
  to: string,
  template: TemplateKey,
  variable: string,
): Promise<{ ok: boolean; status: number; data: any }> {
  const apiKey = Deno.env.get('NETTYFISH_API_KEY') || DEFAULT_API_KEY;
  const senderId = Deno.env.get('NETTYFISH_SENDER_ID') || DEFAULT_SENDER_ID;
  const peId = Deno.env.get('NETTYFISH_PE_ID') || DEFAULT_PE_ID;
  const t = TEMPLATES[template];
  const payload = {
    Account: {
      APIKey: apiKey,
      SenderId: senderId,
      Channel: 'Trans',
      DCS: 0,
      FlashSms: 0,
      Route: 17,
      PeId: peId,
    },
    Messages: [
      {
        Number: normalizePhone(to),
        Text: t.build(variable),
        DLTTemplateId: t.dltId,
      },
    ],
  };
  const resp = await fetch(NETTYFISH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const text = await resp.text();
  let data: any = text;
  try { data = JSON.parse(text); } catch { /* keep text */ }
  console.log('Nettyfish response:', resp.status, text);
  return { ok: resp.ok, status: resp.status, data };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { to, template, variable } = body as { to: string; template: TemplateKey; variable: string };

    if (!to || !template || variable === undefined || variable === null) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing required fields: to, template, variable' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }
    if (!(template in TEMPLATES)) {
      return new Response(
        JSON.stringify({ success: false, error: `Unknown template: ${template}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const result = await sendNettyfishSms(to, template, String(variable));
    return new Response(
      JSON.stringify({ success: result.ok, data: result.data }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (error: any) {
    console.error('Error sending SMS:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
