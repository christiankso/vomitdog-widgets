// =====================================================================
//  SHOP SETTINGS  -  this is the only file you need to edit
// =====================================================================
//
//  PRODUCTS: each { ... } is one thing for sale, shown in this order.
//
//    id           a short name with no spaces, never change it once
//                 the shop is live (carts remember items by this)
//    name         what shoppers see
//    price        in dollars, e.g. 12 or 12.50 (display only, Stripe
//                 charges the price set on its side, see stripePrice)
//    picture      a file name in the "images" folder (e.g. 'shirt.png'),
//                 or a full web address. (The samples below borrow the
//                 envelope's pictures until real product photos go in.)
//    description  one short line under the name (optional)
//    stripePrice  the Price ID from Stripe, starts with price_
//                 (Stripe > Product catalog > the product > the price's
//                 "..." menu > Copy price ID). Leave '' until Stripe is set up.
//    max          most a shopper can buy at once (optional, default 10)
//    soldOut      true to show it as sold out (optional)
//
//  To remove a product: delete its { ... }, block.
//  To add one: copy a { ... }, block and change it.
//  After saving, refresh the page to see the change.

window.SHOP_SETTINGS = {

  products: [
    {
      id: 'angel-sticker',
      name: 'ANGEL STICKER',
      price: 4,
      picture: '../envelope/images/angel_upright.png',
      description: 'vinyl, about 3 inches tall',
      stripePrice: '',
    },
    {
      id: 'postcard',
      name: 'POSTCARD',
      price: 6,
      picture: '../envelope/images/postcard_art_upright.png',
      description: 'printed on heavy card stock',
      stripePrice: '',
    },
    {
      id: 'cutout-print',
      name: 'CUTOUT PRINT',
      price: 25,
      picture: '../envelope/images/cutout.png',
      description: '8 x 10 print, signed',
      stripePrice: '',
      max: 3,
    },
    {
      id: 'receipt-zine',
      name: 'RECEIPT ZINE',
      price: 10,
      picture: '../envelope/images/receipt_upright.png',
      description: 'tiny zine, 12 pages',
      stripePrice: '',
      soldOut: true,
    },
  ],

  // Money: the 3-letter currency code Stripe uses
  currency: 'USD',

  // The mailing note shown at the bottom of the cart.
  // Shipping prices themselves are set in Stripe and shown at checkout.
  shippingNote: 'Everything ships by mail [郵便] in 3-5 business days. Shipping is added at checkout.',

  // The checkout server's web address (see checkout/README.md).
  // Leave '' until Stripe is set up: the cart still works, but the
  // checkout button explains that checkout isn't open yet.
  checkoutUrl: '',

  // Words on the page (change freely)
  labels: {
    cart: 'CART [カート]',
    add: 'ADD TO CART',
    added: 'ADDED',
    soldOut: 'SOLD OUT [売り切れ]',
    empty: 'your cart is empty',
    subtotal: 'SUBTOTAL',
    checkout: 'CHECKOUT [会計]',
    notOpen: 'Checkout isn\'t open yet. Check back soon!',
    thanks: 'THANK YOU [ありがとう]! Your order is on its way.',
  },

};
