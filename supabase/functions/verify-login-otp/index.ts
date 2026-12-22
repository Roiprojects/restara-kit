import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.76.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function derivePassword(phone: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(phone));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { phone, otp, firstName, lastName } = await req.json();

    if (!phone || !otp || typeof otp !== 'string' || otp.length !== 6) {
      return new Response(
        JSON.stringify({ error: 'Valid phone and 6-digit OTP are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const cleanPhone = phone.replace(/\s+/g, '').replace(/^(\+91)?/, '+91');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Verify OTP
    const { data: otpRecords } = await supabaseAdmin
      .from('otp_codes')
      .select('*')
      .eq('phone', cleanPhone)
      .eq('otp_code', otp)
      .eq('verified', false)
      .gte('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(1);

    if (!otpRecords || otpRecords.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired OTP. Please request a new one.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Mark OTP as used
    await supabaseAdmin.from('otp_codes').update({ verified: true }).eq('id', otpRecords[0].id);
    // Cleanup old OTPs
    await supabaseAdmin.from('otp_codes').delete().eq('phone', cleanPhone).neq('id', otpRecords[0].id);

    const fakeEmail = `${cleanPhone.replace('+', '')}@phone.restara.in`;
    const fullName = [firstName, lastName].filter(Boolean).join(' ') || '';
    const password = await derivePassword(cleanPhone, serviceRoleKey);

    // Try to sign in existing user first
    const anonClient = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    let { data: signInData, error: signInError } = await anonClient.auth.signInWithPassword({
      email: fakeEmail,
      password,
    });

    if (signInError) {
      // User doesn't exist - create new user
      const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: fakeEmail,
        password,
        email_confirm: true,
        phone: cleanPhone,
        phone_confirm: true,
        user_metadata: { full_name: fullName, phone: cleanPhone },
      });

      if (createError || !newUser.user) {
        console.error('Create user error:', createError);
        throw new Error('Failed to create account');
      }

      // Create profile
      await supabaseAdmin.rpc('create_profile', {
        _user_id: newUser.user.id,
        _full_name: fullName,
        _email: fakeEmail,
        _phone: cleanPhone,
      });

      // Sign in the new user
      const { data: newSignIn, error: newSignInError } = await anonClient.auth.signInWithPassword({
        email: fakeEmail,
        password,
      });

      if (newSignInError || !newSignIn.session) {
        console.error('Sign in new user error:', newSignInError);
        throw new Error('Account created but login failed. Please try again.');
      }

      signInData = newSignIn;
    } else if (fullName && signInData?.user) {
      // Update profile name if provided
      await supabaseAdmin.auth.admin.updateUserById(signInData.user.id, {
        user_metadata: { full_name: fullName, phone: cleanPhone },
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        session: signInData!.session,
        user: signInData!.user,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Verification failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
