export const price = (plan, n1, n2) => {
  const P = { Pro: [299, 149], Advanced: [499, 599] };
  if (!Object.hasOwn(P, plan)) return null;
  const q = v => Math.min(50, Math.max(0, parseInt(v) || 0));
  return P[plan][0] + P[plan][1] + q(n1) * 250 + q(n2) * 999;
};
export const hmac = async (secret, text) => {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(text)))].map(b => b.toString(16).padStart(2, '0')).join('');
};
export const markPaid = async (env, orderId, paymentId) => {
  const o = await env.ORDERS.get(orderId, 'json');
  if (o && o.payment !== 'Paid') await env.ORDERS.put(orderId, JSON.stringify({ ...o, payment: 'Paid', paymentId }));
};
