# Checkout server

A tiny server that sends shoppers from the cart to Stripe Checkout. It runs on
Cloudflare Workers (free at this size). The Stripe secret key lives here, never
on the web page.

> **Not set up yet.** This is waiting on the Stripe account. Nothing here is
> deployed, and it hasn't been tested against Stripe yet.

## What Stripe handles

- The payment page, cards, Apple Pay and Google Pay
- **The mailing address**, limited to the countries in `SHIP_TO`
- **The shipping choice** (e.g. "Standard mail, $5, 3-7 business days")
- Receipts by email, and the list of orders with addresses
  (Stripe > **Payments**, open a payment to see where to mail it)

## Setting it up

Use Stripe's **test mode** first (the "Test mode" switch in Stripe). Test and
live mode each have their own keys and their own price and shipping IDs.

### 1. In Stripe

1. **Products:** Product catalog > **Add product** for each product in
   `cart/settings.js`, with a one-time price. Copy each price's ID
   (`price_...`) into that product's `stripePrice` in `cart/settings.js`.
2. **Shipping:** Product catalog > **Shipping rates** > create one or more,
   e.g. "Standard mail", $5, 3 to 7 business days. Copy their IDs (`shr_...`).
3. **Secret key:** Developers > **API keys** > the secret key (`sk_test_...`).
   Keep it to yourself, never paste it in a file or on a page.
4. **Receipts:** Settings > **Customer emails** > turn on successful payments.

### 2. Put the server on Cloudflare

You need a free Cloudflare account and [Node.js](https://nodejs.org) installed.
In a terminal, in this `checkout` folder:

1. Edit `wrangler.toml`: the shop page address, your GitHub Pages address,
   the countries you ship to, and the shipping rate IDs.
2. Log in to Cloudflare:
   ```powershell
   npx wrangler login
   ```
3. Store the secret key (it asks you to paste it):
   ```powershell
   npx wrangler secret put STRIPE_SECRET_KEY
   ```
4. Put the server online:
   ```powershell
   npx wrangler deploy
   ```
   It prints an address like `https://vomitdog-checkout.yourname.workers.dev`.
5. Put that address in `checkoutUrl` in `cart/settings.js`.

### 3. Try it

Buy something on the shop with Stripe's test card `4242 4242 4242 4242`,
any future date, any 3-digit code. The order shows up in Stripe > Payments
(test mode), and the cart empties itself when you come back to the shop.

### 4. Going live

1. In Stripe, turn test mode off and make the same products and shipping
   rates again (live mode has its own IDs). Update `cart/settings.js` and
   `wrangler.toml` with the live IDs.
2. Run `npx wrangler secret put STRIPE_SECRET_KEY` again with the live key
   (`sk_live_...`), then `npx wrangler deploy`.

## Changing settings later

Shipping countries, shipping rates or the shop address: edit `wrangler.toml`
and run `npx wrangler deploy` again. Products and prices: see `cart/README.md`.
