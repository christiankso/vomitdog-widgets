# Shop + cart

A product grid with a slide-out cart. Shoppers pay on Stripe's own
checkout page, which also asks for their mailing address and shipping choice.

Web address: `https://yourname.github.io/vomitdog-widgets/cart/`

## What's in here

| File | What it is | Edit it? |
|---|---|---|
| `settings.js` | Products, prices, pictures, the mailing note, button words | **Yes, this is the one** |
| `images/` | Product pictures | Add pictures here |
| `index.html`, `cart.css`, `cart.js` | The shop and cart themselves | No |

The checkout server that talks to Stripe is in [`../checkout`](../checkout/).

## Status

The cart works now: adding, changing amounts, removing, and remembering the
cart between visits. **Checkout is off** until Stripe is set up. Until then,
the checkout button says checkout isn't open yet. To turn it on:

1. Set up the checkout server ([`checkout/README.md`](../checkout/README.md)).
2. In `settings.js`, put each product's Stripe Price ID in `stripePrice`.
3. In `settings.js`, put the checkout server's address in `checkoutUrl`.

## Changing products (anytime, right on github.com)

1. Open the `cart` folder, click `settings.js`, then the pencil icon (Edit).
2. Each `{ ... }` block in `products` is one product. The notes at the top of
   the file explain each line. Copy a block to add a product, delete one to
   remove it, or add `soldOut: true` to keep it up but grayed out.
3. Click **Commit changes**. The live shop updates in a minute or two
   (refresh with Ctrl+F5 if it still looks the same).

The price in `settings.js` is only what the page shows. What people actually
pay is the price in Stripe, so change both when a price changes.

To add a picture: open `cart/images`, click **Add file** > **Upload files**,
then put its file name in the product's `picture`.

## Showing it in Readymag

1. On the shop page in the Readymag editor, add a **Code** widget (Embed > Code).
2. Paste this, with your GitHub username in place of `yourname`:

```html
<iframe src="https://yourname.github.io/vomitdog-widgets/cart/"
        style="width:100%; height:100%; border:0; background:transparent;"
        title="VOMITDOG shop"></iframe>
```

3. Make the widget cover the browser window (full width, and about one screen
   tall). The products scroll inside it, and the cart slides out over it.
   If the widget is much taller than the screen, the cart can open out of view.

When someone clicks checkout, Stripe's page takes over the whole tab (Stripe
doesn't allow its checkout inside a frame). After paying they come back to
the shop page, the cart empties itself, and it says thank you.

## Extra: a cart on every page (paid Readymag plans)

Instead of the iframe, the cart can load straight onto Readymag pages, so
any Readymag button can add to it. In Readymag's project settings, open the
**Code** editor and add this before `</body>`:

```html
<script src="https://yourname.github.io/vomitdog-widgets/cart/settings.js"></script>
<script src="https://yourname.github.io/vomitdog-widgets/cart/cart.js"></script>
```

A cart button floats in the bottom-right corner. Then link any Readymag
button or text to `#add-to-cart=` plus the product's `id`, for example
`#add-to-cart=postcard`. Link something to `#open-cart` to open the cart.
For this setup, the Readymag site's address also has to be in
`ALLOWED_ORIGINS` in `checkout/wrangler.toml`.

## Testing it on your computer

Pictures and scripts don't load when you open `index.html` straight from
the folder, so serve the repository folder instead:

```powershell
python -m http.server 8130 -d vomitdog-widgets
```

Then open http://localhost:8130/cart/ in a browser.
