// Quokka Cafe: Stripe webhook -> gems (gem shop round 2, Paul 13 Dec 2026).
// Deploy as a Supabase Edge Function named qc-stripe-webhook with JWT verification OFF (Stripe has no Supabase token):
//   Supabase -> Edge Functions -> Deploy a new function -> Via editor -> name qc-stripe-webhook -> paste this file -> Deploy,
//   then in its settings turn "Enforce JWT verification" off.   (CLI: supabase functions deploy qc-stripe-webhook --no-verify-jwt)
// Secret: Supabase -> Edge Functions -> Secrets -> STRIPE_WEBHOOK_SECRET = the whsec_... signing secret of the Stripe webhook.
// Stripe -> Developers -> Webhooks -> Add endpoint: https://<project>.supabase.co/functions/v1/qc-stripe-webhook,
//   events: checkout.session.completed and checkout.session.async_payment_succeeded.
// The game opens each Payment Link with ?client_reference_id=<Supabase user id>; that id comes back on the session.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SECRET = Deno.env.get('STRIPE_WEBHOOK_SECRET') ?? '';
const enc = new TextEncoder();

async function verify(body: string, header: string): Promise<boolean> {
  if (!SECRET || !header) return false;
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=') as [string, string]).filter((p) => p.length === 2 && p[0] === 't'));
  const t = parts['t'];
  const sigs = header.split(',').filter((p) => p.startsWith('v1=')).map((p) => p.slice(3));
  if (!t || !sigs.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > 600) return false; // older than 10 minutes: refuse (replay)
  const key = await crypto.subtle.importKey('raw', enc.encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`${t}.${body}`)));
  const hex = [...mac].map((b) => b.toString(16).padStart(2, '0')).join('');
  return sigs.some((s) => s.length === hex.length && [...s].reduce((d, c, i) => d | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok');
  const body = await req.text();
  if (!(await verify(body, req.headers.get('stripe-signature') ?? ''))) return new Response('bad signature', { status: 400 });
  const ev = JSON.parse(body);
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const o = ev.data?.object ?? {};
  // Kip's Club (VIP subscription, Paul 19 Dec 2026): add these events to the Stripe webhook endpoint:
  //   invoice.paid, customer.subscription.updated, customer.subscription.deleted (checkout.session.completed is already there).
  const periodEnd = (x: any) => { const t = x?.lines?.data?.[0]?.period?.end ?? x?.current_period_end ?? x?.items?.data?.[0]?.current_period_end; return t ? new Date(t * 1000).toISOString() : null; };
  if (ev.type === 'invoice.paid') {
    if (!o.subscription && !o.parent?.subscription_details) return new Response('not a subscription invoice');
    // A $0 invoice (the 1-day free trial) gives no gems: only the trial status and its end (Paul, 20 Dec 2026).
    if (!(Number(o.amount_paid) > 0)) {
      const { data, error } = await sb.rpc('qc_vip_status', { p_customer: o.customer, p_status: 'trialing', p_end: periodEnd(o) });
      if (error || (data && data.ok === false)) return new Response(error?.message ?? 'customer not linked yet', { status: 500 });
      return Response.json({ ok: true, trial: true });
    }
    // Yearly plan (Paul, 20 Dec 2026, "ทาง ก"): a paid invoice covering more than 40 days only extends the membership;
    // the 1,000 gems are claimed in the game once a month (qc_vip_claim, supabase/qc_vip_year.sql).
    const per = o.lines?.data?.[0]?.period;
    if (per && Number(per.end) - Number(per.start) > 40 * 86400) {
      const { data, error } = await sb.rpc('qc_vip_year', { p_ref: o.id, p_customer: o.customer, p_end: periodEnd(o) });
      if (error || (data && data.ok === false)) return new Response(error?.message ?? 'customer not linked yet', { status: 500 });
      return Response.json(data);
    }
    const { data, error } = await sb.rpc('qc_vip_paid', { p_ref: o.id, p_customer: o.customer, p_end: periodEnd(o) });
    if (error || (data && data.ok === false)) return new Response(error?.message ?? 'customer not linked yet', { status: 500 }); // Stripe retries
    return Response.json(data);
  }
  if (ev.type === 'customer.subscription.updated' || ev.type === 'customer.subscription.deleted') {
    const { data, error } = await sb.rpc('qc_vip_status', { p_customer: o.customer, p_status: ev.type.endsWith('deleted') ? 'canceled' : o.status, p_end: periodEnd(o) });
    if (error) return new Response(error.message, { status: 500 });
    return Response.json(data);
  }
  if (ev.type === 'checkout.session.completed' && o.mode === 'subscription') {
    const u = String(o.client_reference_id ?? '');
    if (!/^[0-9a-f-]{36}$/i.test(u)) return new Response('no player id on this subscription', { status: 200 });
    const { data, error } = await sb.rpc('qc_vip_link', { p_user: u, p_customer: o.customer, p_sub: o.subscription ?? '' });
    if (error) return new Response(error.message, { status: 500 });
    return Response.json(data);
  }
  if (ev.type !== 'checkout.session.completed' && ev.type !== 'checkout.session.async_payment_succeeded') return new Response('ignored');
  const s = o;
  if (s.payment_status !== 'paid') return new Response('not paid yet');
  const user = String(s.client_reference_id ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(user)) return new Response('no player id on this payment', { status: 200 });
  const { data, error } = await sb.rpc('qc_gem_credit', { p_ref: s.id, p_user: user, p_link: s.payment_link ?? '', p_cents: s.amount_total ?? 0 });
  if (error) return new Response(error.message, { status: 500 }); // Stripe retries on 5xx
  return Response.json(data);
});
