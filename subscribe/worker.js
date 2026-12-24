// =====================================================================
//  VMAIL SUBSCRIBE SETTINGS  -  this is the only part you need to edit
// =====================================================================

const SETTINGS = {

  // The monthly VMAIL price from Stripe. It starts with price_
  price: 'price_1UXsEW0ywYqYddDMWV7I98Pv',

  thanksPage: 'https://christiankso.github.io/vomitdog-widgets/ship-date/',
  vmailPage: 'https://christiankso.github.io/vomitdog-widgets/envelope/',

  // Countries you mail to, as 2-letter codes, e.g. ['US', 'CA']
  shipTo: ['US', 'CA', 'GB', 'AU', 'NZ'],

};

// The Stripe secret key does NOT go in this file, because anyone can read it
// on GitHub. It goes in Cloudflare, as a secret named STRIPE_SECRET_KEY.

// =====================================================================
//  THE CODE
//
//  This runs on Cloudflare. The Subscribe button in Readymag is a plain
//  link to it. Each time someone clicks the button, it:
//
//    1. works out the next 1st of the month
//    2. asks Stripe for a signup page that charges $0 today, then the
//       full price on every 1st
//    3. sends the person to that page
//
//  Stripe does everything after that.
// =====================================================================

// Everyone is charged on the 1st at 0:00 PST. Computers keep time in UTC
// (the world clock), which is 8 hours ahead of PST, so that's 8:00 UTC.
// The ship-date message uses the same time, so the two always agree.
const CHARGE_HOUR_UTC = 8;

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;

export default {
  async fetch(request, env) {
    // Only the link itself starts a signup (browsers also ask for icons etc.)
    if (new URL(request.url).pathname !== '/' || request.method !== 'GET') {
      return new Response('Not found', { status: 404 });
    }

    const problem = findProblem(env);
    if (problem) {
      console.error('Setup problem:', problem);
      return sorryPage(503);
    }

    // Ask Stripe for the signup page
    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.STRIPE_SECRET_KEY.trim()}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: signupDetails(new Date()).toString(),
    });
    const page = await res.json().catch(() => ({}));

    if (!res.ok || !page.url) {
      console.error('Stripe said no:', JSON.stringify(page.error || page));
      return sorryPage(502);
    }

    // Send the person there
    return new Response(null, {
      status: 303,
      headers: { 'Location': page.url, 'Cache-Control': 'no-store' },
    });
  },
};

// The next time everyone is charged: the 1st of this month if it hasn't
// happened yet, otherwise the 1st of next month. (December rolls into January.)
function nextCharge(now) {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const thisMonth = new Date(Date.UTC(year, month, 1, CHARGE_HOUR_UTC));
  if (now < thisMonth) return thisMonth;
  return new Date(Date.UTC(year, month + 1, 1, CHARGE_HOUR_UTC));
}

// Everything Stripe needs to know to make the signup page
function signupDetails(now) {
  const charge = nextCharge(now);
  const month = charge.toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
  const seconds = time => String(Math.floor(time / 1000)); // how Stripe writes dates

  const form = new URLSearchParams();
  form.set('mode', 'subscription');
  form.set('line_items[0][price]', SETTINGS.price);
  form.set('line_items[0][quantity]', '1');
  form.set('success_url', SETTINGS.thanksPage);
  form.set('cancel_url', SETTINGS.vmailPage);

  // Charge on every 1st, and nothing for the days before the first one
  form.set('subscription_data[billing_cycle_anchor]', seconds(charge));
  form.set('subscription_data[proration_behavior]', 'none');
  form.set('payment_method_collection', 'always'); // save a card even though today is $0

  // Ask for a mailing address
  SETTINGS.shipTo.forEach((country, i) => {
    form.set(`shipping_address_collection[allowed_countries][${i}]`, country.toUpperCase());
  });

  // The note by Stripe's Subscribe button
  form.set('custom_text[submit][message]',
    `You won't be charged today. Your card will be charged on ${month} 1, then on the 1st ` +
    `of every month until you cancel. Your first VMAIL ships in ${month}. ` +
    `Cancel before ${month} 1 and you won't be charged.`);

  // Close the page around the 1st, so nobody joins a month that already
  // started. (Stripe allows 30 minutes to 24 hours.)
  const openFor = Math.max(31 * MINUTE, Math.min(23 * HOUR, charge - now));
  form.set('expires_at', seconds(now.getTime() + openFor));

  return form;
}

// Catches a setting that hasn't been filled in. The reason shows up in the
// Worker's logs on Cloudflare.
function findProblem(env) {
  if (!env.STRIPE_SECRET_KEY) return 'The STRIPE_SECRET_KEY secret is missing in Cloudflare';
  if (!/^price_[A-Za-z0-9]+$/.test(SETTINGS.price)) return 'price has to be the ID from Stripe that starts with price_';
  if (/your-readymag-site/.test(SETTINGS.thanksPage + SETTINGS.vmailPage)) return 'thanksPage and vmailPage still have the sample address';
  if (!SETTINGS.shipTo.length) return 'shipTo needs at least one country';
  return null;
}

function sorryPage(status) {
  return new Response(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>VMAIL</title>
</head>
<body style="margin:0; padding:20vh 24px; background:#f7f2e8; font-family:sans-serif; text-align:center">
  <h1>VMAIL signups aren't working right now</h1>
  <p>You haven't been charged. Please go back and try again in a bit.</p>
</body>
</html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
