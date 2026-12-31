import { hmac, markPaid } from './_lib.js';
export async function onRequestPost({ request, env }) {
  const raw = await request.text();
  if (!env.RAZORPAY_WEBHOOK_SECRET || await hmac(env.RAZORPAY_WEBHOOK_SECRET, raw) !== request.headers.get('x-razorpay-signature')) return new Response('No', { status: 400 });
  const p = JSON.parse(raw)?.payload?.payment?.entity;
  if (p?.status === 'captured') await markPaid(env, p.order_id, p.id);
  return new Response('ok');
}
