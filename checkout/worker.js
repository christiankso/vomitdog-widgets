// VOMITDOG checkout server (a Cloudflare Worker).
//
// The shop can't talk to Stripe directly, because that takes the secret
// key, which must never be on a web page. This small server holds the key
// and does two things for the cart:
//
//   POST /checkout   { items: [{ price: 'price_...', quantity: 2 }, ...] }
//                    -> { url, id }   the Stripe Checkout page to send the shopper to
//   GET  /status?id=cs_...
//                    -> { complete, expired }   so the cart can empty itself after an order
//
// Prices come from Stripe itself (the price_... IDs), so nobody can change
// what they pay by editing the page.
//
// Settings live in wrangler.toml, except the secret key:
//   STRIPE_SECRET_KEY  (set with: npx wrangler secret put STRIPE_SECRET_KEY)
//   SITE_URL           where shoppers land after paying or backing out
//   ALLOWED_ORIGINS    web addresses allowed to use this server, comma separated
//   SHIP_TO            countries to ship to, 2-letter codes, comma separated
//   SHIPPING_RATES     shipping rate IDs from Stripe (shr_...), comma separated

const PRICE_ID = /^price_[A-Za-z0-9]{1,100}$/;
const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]{1,200}$/;
const MAX_LINES = 50;
const MAX_QTY = 99;

const list = value => String(value || '').split(',').map(s => s.trim()).filter(Boolean);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin');
    const allowed = origin && list(env.ALLOWED_ORIGINS).includes(origin);
    const cors = allowed
      ? { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' }
      : { 'Vary': 'Origin' };

    const reply = (body, status = 200) => new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json', ...cors },
    });

    if (request.method === 'OPTIONS') {
      if (!allowed) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          ...cors,
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Access-Control-Max-Age': '86400',
        },
      });
    }

    if (!env.STRIPE_SECRET_KEY) return reply({ error: 'Checkout is not set up yet' }, 503);

    if (url.pathname === '/checkout' && request.method === 'POST') {
      if (!allowed) return reply({ error: 'Not allowed from this site' }, 403);
      return createCheckout(request, env, reply);
    }

    if (url.pathname === '/status' && request.method === 'GET') {
      return checkStatus(url.searchParams.get('id'), env, reply);
    }

    return reply({ error: 'Not found' }, 404);
  },
};

async function createCheckout(request, env, reply) {
  let items;
  try {
    ({ items } = await request.json());
  } catch (e) {
    return reply({ error: 'Bad request' }, 400);
  }

  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_LINES) {
    return reply({ error: 'The cart is empty or too big' }, 400);
  }
  for (const item of items) {
    if (!item || !PRICE_ID.test(item.price) ||
        !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QTY) {
      return reply({ error: 'Something in the cart is not valid' }, 400);
    }
  }

  const form = new URLSearchParams();
  form.set('mode', 'payment');
  form.set('success_url', env.SITE_URL);
  form.set('cancel_url', env.SITE_URL);
  items.forEach((item, i) => {
    form.set(`line_items[${i}][price]`, item.price);
    form.set(`line_items[${i}][quantity]`, String(item.quantity));
  });
  // Ask for a mailing address, only in the countries we ship to
  list(env.SHIP_TO || 'US').forEach((country, i) => {
    form.set(`shipping_address_collection[allowed_countries][${i}]`, country.toUpperCase());
  });
  // Shipping choices (made in Stripe > Product catalog > Shipping rates)
  list(env.SHIPPING_RATES).forEach((rate, i) => {
    form.set(`shipping_options[${i}][shipping_rate]`, rate);
  });

  const res = await stripe('POST', '/v1/checkout/sessions', env, form);
  const session = await res.json();
  if (!res.ok) {
    console.error('Stripe said no:', JSON.stringify(session.error || session));
    return reply({ error: 'Could not start checkout' }, 502);
  }
  return reply({ url: session.url, id: session.id });
}

async function checkStatus(id, env, reply) {
  if (!SESSION_ID.test(id || '')) return reply({ error: 'Bad request' }, 400);
  const res = await stripe('GET', `/v1/checkout/sessions/${id}`, env);
  if (!res.ok) return reply({ complete: false, expired: res.status === 404 });
  const session = await res.json();
  // Only yes/no goes back: nothing about the shopper or the order
  return reply({ complete: session.status === 'complete', expired: session.status === 'expired' });
}

function stripe(method, path, env, form) {
  return fetch('https://api.stripe.com' + path, {
    method,
    headers: {
      'Authorization': `Bearer ${env.STRIPE_SECRET_KEY}`,
      ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body: form ? form.toString() : undefined,
  });
}
