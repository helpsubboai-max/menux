const esc = v => String(v ?? '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
export async function onRequestGet({ request, env }) {
  if (!env.ADMIN_PASSWORD || request.headers.get('authorization') !== 'Basic ' + btoa('admin:' + env.ADMIN_PASSWORD))
    return new Response('Login required', { status: 401, headers: { 'www-authenticate': 'Basic realm="MenuX"' } });
  const { keys } = await env.ORDERS.list({ limit: 100 });
  const all = (await Promise.all(keys.map(async k => ({ id: k.name, ...await env.ORDERS.get(k.name, 'json') })))).sort((a, b) => b.date.localeCompare(a.date));
  return new Response(`<!doctype html><meta name="viewport" content="width=device-width"><title>MenuX orders</title><body style="font-family:system-ui;max-width:700px;margin:auto;padding:16px"><h2>Orders (${all.length})</h2>` +
    all.map(o => `<details style="border:1px solid #ddd;border-radius:12px;padding:12px;margin:8px 0"><summary><b>${esc(o.plan)}</b> · ₹${esc(o.amount)} · ${esc(o.payment)} · ${esc(o.date.slice(0, 10))}</summary><p>${esc(o.id)} ${esc(o.paymentId)}</p><pre style="white-space:pre-wrap">${esc(o.details)}</pre></details>`).join(''),
    { headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store' } });
}
