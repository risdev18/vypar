// Supabase Edge Function: admin-grant-access
// Deploy with: supabase functions deploy admin-grant-access
// Strictly checks public.admin_users on the server before granting/revoking shop access.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userErr } = await userClient.auth.getUser();
  if (userErr || !userData?.user) {
    return new Response(JSON.stringify({ error: 'Invalid session' }), { status: 401 });
  }

  const adminClient = createClient(supabaseUrl, serviceKey);
  const { data: adminRow } = await adminClient
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userData.user.id)
    .single();

  if (!adminRow) {
    return new Response(JSON.stringify({ error: 'Forbidden: App Admin only' }), { status: 403 });
  }

  const { shopId, approved, paymentNote } = await req.json();
  if (!shopId || typeof approved !== 'boolean') {
    return new Response(JSON.stringify({ error: 'Invalid payload' }), { status: 400 });
  }

  const { error } = await adminClient
    .from('shops')
    .update({
      approved,
      payment_note: typeof paymentNote === 'string' ? paymentNote.slice(0, 200) : '',
    })
    .eq('id', shopId);

  if (error) {
    return new Response(JSON.stringify({ error: 'Update failed' }), { status: 500 });
  }

  await adminClient.from('audit_logs').insert({
    id: `aud-${crypto.randomUUID()}`,
    shop_id: shopId,
    actor: userData.user.email ?? 'App Admin',
    action: 'SETTINGS_CHANGED',
    summary: `Admin set approved=${approved} (${paymentNote ?? ''})`,
    severity: 'warn',
  });

  return new Response(JSON.stringify({ ok: true, shopId, approved }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
