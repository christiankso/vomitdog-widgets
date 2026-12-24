# VMAIL subscribe

The code behind the Subscribe button on the VMAIL page. It isn't a widget: it
runs on Cloudflare, and the button in Readymag is a plain link to it.

```
Readymag button  >  this code (Cloudflare)  >  Stripe's signup page  >  your thank-you page
```

| Signs up | Pays today | First charge | First VMAIL |
|---|---|---|---|
| Jan 1-31 | $0 | Feb 1 | February |
| Feb 1-28 | $0 | Mar 1 | March |

Charges run on the 1st at 0:00 PST (1:00 AM Pacific during daylight saving time).

> **Not tried with the real Stripe yet.** Do every step below in a Stripe
> **sandbox** first. It's a practice copy where no real money moves.

Button names on Stripe and Cloudflare change now and then, so they may not
match these exactly.

## 1. Stripe

1. Make a Stripe account. Click the account name in the corner, then
   **Sandboxes**, and create or open one.
2. **Product catalog** > **Add product**. Name it VMAIL, and give it a
   **recurring, monthly** price with postage included.
3. Open the product and copy the **price ID**. It starts with `price_`
   (not `prod_`).
4. **API keys** (under Developers): copy the **secret key**. In a sandbox it
   starts with `sk_test_`. Don't put it in any file, message or web page.

## 2. The settings

At the top of `worker.js`, fill in the price ID, your thank-you page, your
VMAIL page, and the countries you mail to.

## 3. Cloudflare

1. Make a free account at [cloudflare.com](https://www.cloudflare.com). Skip
   anything about adding a website or a domain.
2. **Workers & Pages** > **Create application** > the **Hello World** starter.
   Name it `vmail`, then **Deploy**.
3. Click **Edit code**. Delete the sample code, paste in all of `worker.js`,
   then **Deploy**.
4. Go back to the Worker's **Settings** > **Variables and Secrets** > **Add**:
   - Type: **Secret**
   - Variable name: `STRIPE_SECRET_KEY`
   - Value: the secret key from Stripe

   Then **Deploy**.
5. Copy the Worker's address. It looks like `https://vmail.yourname.workers.dev`.

Open that address in a browser. If Stripe's signup page appears, it works.

## 4. Readymag

1. Link your **Subscribe button** to the Cloudflare address.
2. Make a **thank-you page**, e.g. "You're in! Your card will be charged on the 1st."
3. Add a small **"Manage my subscription"** link (next step).

## 5. Letting people cancel

1. In Stripe, open **Settings** > **Billing** > **Customer portal**.
2. Click **Activate link** and copy it. That's the "Manage my subscription" link.
3. Keep **Cancel subscription** on, set to cancel at the end of the billing period.
4. Under billing information, turn on **Shipping address** (it starts off), so
   people can update it when they move.

## 6. Test it

Click your button and use the card `4242 4242 4242 4242`, any future date and
any 3-digit code. Then check:

- [ ] Stripe's page says $0 today and names the right month
- [ ] You land on the thank-you page
- [ ] The subscription is in Stripe, and its next charge is the 1st
- [ ] You can find the mailing address in Stripe
- [ ] The "Manage my subscription" link lets you cancel
- [ ] A subscription cancelled before the 1st is never charged. In a sandbox,
      open the subscription and use **Run simulation** to jump past the 1st

## 7. Going live

Outside the sandbox, Stripe has separate prices, keys and settings:

1. Make the VMAIL price again, and set up the customer portal again.
2. Put the live price ID in `worker.js`, paste it into Cloudflare again, and **Deploy**.
3. Replace the `STRIPE_SECRET_KEY` secret with the live key. A **restricted key**
   that can only write Checkout Sessions is safer than the full secret key.
4. Change the "Manage my subscription" link to the live one.

## Changing something later

Cloudflare has its own copy of the code. After you change `worker.js`, paste
it into Cloudflare again and **Deploy**. Pushing to GitHub doesn't update it.

## Every month

After the 1st, look at which payments **succeeded** in Stripe, and mail to
those people. Don't use the list of active subscribers. It also has new people
who haven't been charged yet, and it can include people whose card failed.
