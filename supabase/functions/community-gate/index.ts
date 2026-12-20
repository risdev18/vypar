// Supabase Edge Function: community-gate
// Validates active subscription + registration + admin community approval on the server.
// Never trusts client-side flags or URL parameters.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req) => {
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
  const { data: profile } = await adminClient
    .from('profiles')
    .select('shop_id, role, active')
    .eq('user_id', userData.user.id)
    .single();

  if (!profile || !profile.active) {
    return new Response(JSON.stringify({ allowed: false, reason: 'REGISTRATION_INCOMPLETE' }), { status: 403 });
  }

  const { data: shop } = await adminClient
    .from('shops')
    .select('id, industry, approved, subscription_status, subscription_expires_at, community_enabled, community_suspended')
    .eq('id', profile.shop_id)
    .single();

  if (!shop || !shop.approved) {
    return new Response(JSON.stringify({ allowed: false, reason: 'SHOP_NOT_APPROVED' }), { status: 403 });
  }
  if (shop.community_suspended) {
    return new Response(JSON.stringify({ allowed: false, reason: 'ADMIN_SUSPENDED' }), { status: 403 });
  }
  if (shop.subscription_status !== 'active') {
    return new Response(JSON.stringify({ allowed: false, reason: `SUBSCRIPTION_${shop.subscription_status.toUpperCase()}` }), { status: 403 });
  }
  if (shop.subscription_expires_at && new Date(shop.subscription_expires_at) <= new Date()) {
    return new Response(JSON.stringify({ allowed: false, reason: 'SUBSCRIPTION_EXPIRED' }), { status: 403 });
  }
  if (!shop.community_enabled) {
    return new Response(JSON.stringify({ allowed: false, reason: 'AWAITING_ADMIN_COMMUNITY_APPROVAL' }), { status: 403 });
  }

  if (req.method === 'GET') {
    const { data: groups } = await adminClient
      .from('community_groups')
      .select('*')
      .eq('industry', shop.industry);
    return new Response(JSON.stringify({ allowed: true, industry: shop.industry, groups: groups ?? [] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (req.method === 'POST') {
    const { groupId, body, msgType = 'text', pollOptions, replyToId } = await req.json();
    const { data: grp } = await adminClient
      .from('community_groups')
      .select('id, industry, is_announcement_only')
      .eq('id', groupId)
      .single();

    if (!grp || grp.industry !== shop.industry) {
      return new Response(JSON.stringify({ error: 'Forbidden group' }), { status: 403 });
    }
    if (grp.is_announcement_only) {
      return new Response(JSON.stringify({ error: 'Announcement-only group' }), { status: 403 });
    }

    const id = `cmsg-${crypto.randomUUID()}`;
    await adminClient.from('community_messages').insert({
      id,
      group_id: groupId,
      sender_shop_id: shop.id,
      sender_name: userData.user.email ?? 'Shop Owner',
      msg_type: msgType,
      body: String(body ?? '').slice(0, 2000),
      poll_options: pollOptions ?? null,
      reply_to_id: replyToId ?? null,
    });

    await adminClient.from('community_access_audit').insert({
      id: `caud-${crypto.randomUUID()}`,
      shop_id: shop.id,
      actor: userData.user.email ?? 'Shop Owner',
      action: 'POST_MESSAGE',
      reason: `Posted to ${groupId}`,
    });

    return new Response(JSON.stringify({ ok: true, id }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
});
