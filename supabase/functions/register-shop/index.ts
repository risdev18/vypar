// Supabase Edge Function: register-shop
// Automatically creates:
// 1) Supabase Auth user (with the email & password the shop owner typed)
// 2) public.shops row (approved = false until App Admin toggles ON)
// 3) public.profiles row (role = 'owner', active = false until App Admin toggles ON)
// Deploy with: npx supabase functions deploy register-shop --no-verify-jwt

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const adminClient = createClient(supabaseUrl, serviceKey);

  const body = await req.json();
  const shopName = String(body.shopName ?? '').trim();
  const ownerName = String(body.ownerName ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  const email = String(body.email ?? '').trim().toLowerCase();
  const password = String(body.password ?? '');
  const address = String(body.address ?? '').trim();
  const industry = String(body.industry ?? 'kirana').trim();

  if (!shopName || !ownerName || phone.length < 10 || !email || password.length < 6) {
    return new Response(
      JSON.stringify({ error: 'Shop name, owner name, 10-digit phone, email, and 6+ char password are required.' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  // 1. Create Supabase Auth user (server-side, confirmed email, blocked by profiles.active = false)
  const { data: createdUser, error: userErr } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (userErr || !createdUser?.user) {
    return new Response(
      JSON.stringify({ error: userErr?.message ?? 'Could not create user account' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const shopId = `shop-${Date.now()}`;

  // 2. Create pending shop row (approved = false)
  const { error: shopErr } = await adminClient.from('shops').insert({
    id: shopId,
    shop_name: shopName,
    owner_name: ownerName,
    phone,
    email,
    address,
    industry,
    monthly_fee_rupees: 400,
    approved: false,
    subscription_status: 'free',
    community_enabled: false,
    community_suspended: false,
    payment_note: 'Pending ₹400 offline payment',
  });

  if (shopErr) {
    await adminClient.auth.admin.deleteUser(createdUser.user.id);
    return new Response(JSON.stringify({ error: shopErr.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // 3. Create inactive owner profile (activated automatically when App Admin toggles ON)
  await adminClient.from('profiles').insert({
    user_id: createdUser.user.id,
    shop_id: shopId,
    role: 'owner',
    full_name: ownerName,
    active: false,
  });

  return new Response(
    JSON.stringify({ ok: true, shopId }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
});
