import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.76.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const ADMIN_EMAIL = "support@restara.com";
const ADMIN_PASSWORD = "Restara9380";

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Find existing user
    let userId: string | null = null;
    const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
    const existing = list?.users?.find((u: any) => u.email === ADMIN_EMAIL);

    if (existing) {
      userId = existing.id;
      // Ensure password is correct & email confirmed
      await admin.auth.admin.updateUserById(existing.id, {
        password: ADMIN_PASSWORD,
        email_confirm: true,
      });
    } else {
      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        email_confirm: true,
        user_metadata: { full_name: "Restara Admin" },
      });
      if (createErr || !created.user) throw new Error(createErr?.message || "Failed to create admin");
      userId = created.user.id;

      await admin.rpc('create_profile', {
        _user_id: userId,
        _full_name: "Restara Admin",
        _email: ADMIN_EMAIL,
        _phone: "",
      });
    }

    // Ensure admin role
    if (userId) {
      const { data: roles } = await admin
        .from('user_roles')
        .select('id')
        .eq('user_id', userId)
        .eq('role', 'admin');
      if (!roles || roles.length === 0) {
        await admin.from('user_roles').insert({ user_id: userId, role: 'admin' });
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (err: any) {
    console.error('bootstrap-admin error:', err);
    return new Response(JSON.stringify({ error: err.message || 'Bootstrap failed' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});