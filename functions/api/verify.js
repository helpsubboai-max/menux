import { hmac, markPaid } from './_lib.js';
export async function onRequestPost({ request, env }) {
  const b = await request.json().catch(() => ({}));
  const sig = await hmac(env.RAZORPAY_KEY_SECRET, `${b.razorpay_order_id}|${b.razorpay_payment_id}`);
  if (sig !== b.razorpay_signature) return new Response('Not verified', { status: 400 });
  await markPaid(env, b.razorpay_order_id, b.razorpay_payment_id);
  return Response.json({ ok: true });
}
