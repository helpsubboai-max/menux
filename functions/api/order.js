import { price } from './_lib.js';
export async function onRequestPost({ request, env }) {
  const raw = await request.text();
  if (raw.length > 20000) return new Response('Too large', { status: 413 });
  let b; try { b = JSON.parse(raw); } catch { return new Response('Bad request', { status: 400 }); }
  const amount = price(b.plan, b.n1, b.n2);
  if (!amount) return new Response('Bad plan', { status: 400 });
  const r = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { authorization: 'Basic ' + btoa(env.RAZORPAY_KEY_ID + ':' + env.RAZORPAY_KEY_SECRET), 'content-type': 'application/json' },
    body: JSON.stringify({ amount: amount * 100, currency: 'INR', notes: { plan: b.plan } })
  });
  const o = await r.json();
  if (!r.ok) { console.log(JSON.stringify(o)); return new Response('Payment could not start', { status: 502 }); }
  await env.ORDERS.put(o.id, JSON.stringify({ date: new Date().toISOString(), plan: b.plan, amount, payment: 'Pending', details: String(b.details || '').slice(0, 8000) }));
  return Response.json({ id: o.id, amount: o.amount, key: env.RAZORPAY_KEY_ID });
}
