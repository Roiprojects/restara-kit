import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.76.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Nettyfish RetailSMS – DLT OTP template
async function sendOtpSms(phone: string, otp: string) {
  const apiKey = Deno.env.get('NETTYFISH_API_KEY') || 'iEaDdKsrOEifkO2UBQFtJQ';
  const senderId = Deno.env.get('NETTYFISH_SENDER_ID') || 'RESMAT';
  const peId = Deno.env.get('NETTYFISH_PE_ID') || '1701176958583669671';
  let num = phone.replace(/\s+/g, '').replace(/[-()+]/g, '');
  if (num.length === 10) num = '91' + num;
  const payload = {
    Account: { APIKey: apiKey, SenderId: senderId, Channel: 'Trans', DCS: 0, FlashSms: 0, Route: 17, PeId: peId },
    Messages: [{
      Number: num,
      Text: `Your Restara Mattress login OTP is ${otp}. This OTP is valid for 10 minutes. Do not share this OTP with anyone.`,
      DLTTemplateId: '1707177313459026628',
    }],
  };
  const resp = await fetch('http://retailsms.nettyfish.com/api/mt/SendSMS', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const text = await resp.text();
  console.log('Nettyfish OTP response:', resp.status, text);
  return resp.ok;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { phone } = await req.json();

    if (!phone || typeof phone !== 'string' || phone.length < 10) {
      return new Response(
        JSON.stringify({ error: 'Valid phone number is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const cleanPhone = phone.replace(/\s+/g, '').replace(/^(\+91)?/, '+91');

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Delete expired OTPs for this phone
    await supabaseAdmin
      .from('otp_codes')
      .delete()
      .eq('phone', cleanPhone)
      .lt('expires_at', new Date().toISOString());

    // Check rate limit - max 1 OTP per 30 seconds
    const { data: recentOtp } = await supabaseAdmin
      .from('otp_codes')
      .select('created_at')
      .eq('phone', cleanPhone)
      .eq('verified', false)
      .gte('created_at', new Date(Date.now() - 30000).toISOString())
      .order('created_at', { ascending: false })
      .limit(1);

    if (recentOtp && recentOtp.length > 0) {
      return new Response(
        JSON.stringify({ error: 'Please wait 30 seconds before requesting another OTP' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Test phone bypass: use fixed OTP, skip SMS
    const TEST_PHONE = '+918888888888';
    const isTestPhone = cleanPhone === TEST_PHONE;
    
    // Generate 6-digit OTP (fixed for test phone)
    const otp = isTestPhone ? '222222' : String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes (DLT template states 10 mins)

    // Store OTP
    const { error: insertError } = await supabaseAdmin
      .from('otp_codes')
      .insert({
        phone: cleanPhone,
        otp_code: otp,
        expires_at: expiresAt.toISOString(),
      });

    if (insertError) {
      console.error('Failed to store OTP:', insertError);
      throw new Error('Failed to generate OTP');
    }

    // Send SMS via Nettyfish RetailSMS (DLT-approved)
    if (!isTestPhone) {
      try {
        await sendOtpSms(cleanPhone, otp);
      } catch (smsErr) {
        console.error('SMS send failed:', smsErr);
        console.log(`[FALLBACK] OTP for ${cleanPhone}: ${otp}`);
      }
    } else {
      console.log(`[TEST] OTP for test phone: ${otp}`);
    }

    return new Response(
      JSON.stringify({ success: true, message: 'OTP sent successfully' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
