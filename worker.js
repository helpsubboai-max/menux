import * as order from './functions/api/order.js';
import * as verify from './functions/api/verify.js';
import * as webhook from './functions/api/webhook.js';
import * as admin from './functions/api/admin.js';

const routes = {
  'POST /api/order': order.onRequestPost,
  'POST /api/verify': verify.onRequestPost,
  'POST /api/webhook': webhook.onRequestPost,
  'GET /api/admin': admin.onRequestGet
};

export default {
  async fetch(request, env) {
    const handler = routes[request.method + ' ' + new URL(request.url).pathname];
    return handler ? handler({ request, env }) : env.ASSETS.fetch(request);
  }
};
