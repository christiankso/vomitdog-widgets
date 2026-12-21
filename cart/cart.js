// VOMITDOG shop cart.
// Shows the products from settings.js, keeps a cart in the browser (it
// survives page reloads), and sends shoppers to Stripe Checkout.
//
// It runs two ways:
//  - As the shop page (index.html, embedded in Readymag as an iframe):
//    the product grid goes in <div id="shop">.
//  - Loaded straight onto a Readymag page (paid plans, see README.md):
//    a floating cart button, and any link to  #add-to-cart=<product id>
//    or element with  data-add-to-cart="<product id>"  adds to the cart.

(function () {
  const S = window.SHOP_SETTINGS;
  if (!S) { console.error('VOMITDOG cart: settings.js has to load before cart.js'); return; }
  const L = S.labels;

  // Pictures and the stylesheet live next to this script, wherever it's loaded from
  const BASE = new URL('.', (document.currentScript && document.currentScript.src) || location.href);
  const CART_KEY = 'vomitdog-cart';
  const PENDING_KEY = 'vomitdog-checkout';
  const DAY = 24 * 60 * 60 * 1000; // Stripe checkout links expire after a day

  const products = new Map(S.products.map(p => [p.id, p]));
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: S.currency || 'USD' });
  const cents = p => Math.round(Number(p.price) * 100);
  const fmt = c => money.format(c / 100);
  const maxOf = p => p.max || 10;
  const pictureUrl = pic => new URL(/[/:]/.test(pic) ? pic : 'images/' + pic, BASE).href;
  const checkoutBase = () => S.checkoutUrl.replace(/\/+$/, '');

  // ---------- Saving (localStorage can be blocked, so never let it break the cart) ----------
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  function write(key, value) {
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* private mode etc. The cart still works until the page closes */ }
  }

  // The cart is { productId: quantity }. Anything no longer for sale is dropped.
  function tidy(raw) {
    const cart = {};
    if (raw && typeof raw === 'object') {
      for (const [id, qty] of Object.entries(raw)) {
        const p = products.get(id);
        const n = Math.floor(Number(qty));
        if (p && !p.soldOut && n > 0) cart[id] = Math.min(n, maxOf(p));
      }
    }
    return cart;
  }

  let cart = tidy(read(CART_KEY));
  const save = () => write(CART_KEY, cart);
  const lines = () => Object.entries(cart).map(([id, qty]) => ({ p: products.get(id), qty }));
  const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const subtotal = () => lines().reduce((sum, l) => sum + cents(l.p) * l.qty, 0);

  // ---------- Building the page ----------
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function addStyles() {
    const css = new URL('cart.css', BASE).href;
    if (![...document.styleSheets].some(s => s.href === css)) {
      const link = el('link');
      link.rel = 'stylesheet';
      link.href = css;
      document.head.appendChild(link);
    }
    if (!document.querySelector('link[href*="M+PLUS+1"]')) {
      const font = el('link');
      font.rel = 'stylesheet';
      font.href = 'https://fonts.googleapis.com/css2?family=M+PLUS+1:wght@800&family=M+PLUS+1+Code:wght@400&display=swap';
      document.head.appendChild(font);
    }
  }

  addStyles();
  const shop = document.getElementById('shop');

  // Cart button (top of the shop, or floating in the corner of any other page)
  const toggle = el('button', 'vd-cart-toggle' + (shop ? '' : ' vd-cart-toggle--floating'));
  toggle.type = 'button';
  toggle.setAttribute('aria-haspopup', 'dialog');
  toggle.setAttribute('aria-controls', 'vd-cart');
  toggle.append(el('span', 'vd-cart-toggle-label', L.cart), ' ');
  const badge = el('span', 'vd-badge', '0');
  toggle.appendChild(badge);

  // The slide-out cart
  const overlay = el('div', 'vd-overlay');
  overlay.hidden = true;
  const drawer = el('aside', 'vd-drawer');
  drawer.id = 'vd-cart';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.setAttribute('aria-labelledby', 'vd-cart-title');
  drawer.hidden = true;

  const head = el('div', 'vd-drawer-head');
  const title = el('h2', 'vd-drawer-title', L.cart);
  title.id = 'vd-cart-title';
  const closeBtn = el('button', 'vd-close', '×');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Close cart');
  head.append(title, closeBtn);

  const list = el('ul', 'vd-lines');
  const empty = el('p', 'vd-empty', L.empty);

  const foot = el('div', 'vd-drawer-foot');
  const totalRow = el('div', 'vd-total');
  const totalAmount = el('span');
  totalRow.append(el('span', null, L.subtotal), totalAmount);
  const note = el('p', 'vd-note', S.shippingNote || '');
  const message = el('p', 'vd-message');
  message.setAttribute('role', 'status');
  message.setAttribute('aria-live', 'polite');
  const checkoutBtn = el('button', 'vd-button vd-checkout', L.checkout);
  checkoutBtn.type = 'button';
  foot.append(totalRow, note, message, checkoutBtn);

  drawer.append(head, list, empty, foot);

  if (shop) {
    const bar = el('div', 'vd-shop-bar');
    bar.appendChild(toggle);
    const grid = el('div', 'vd-grid');
    S.products.forEach(p => grid.appendChild(card(p)));
    shop.append(bar, grid);
  } else {
    document.body.appendChild(toggle);
  }
  document.body.append(overlay, drawer);

  // One product in the grid
  function card(p) {
    const c = el('article', 'vd-card' + (p.soldOut ? ' vd-card--sold-out' : ''));
    const img = el('img', 'vd-card-img');
    img.src = pictureUrl(p.picture);
    img.alt = p.name;
    img.loading = 'lazy';
    const name = el('h3', 'vd-card-name', p.name);
    const info = el('div', 'vd-card-info');
    info.appendChild(name);
    if (p.description) info.appendChild(el('p', 'vd-card-desc', p.description));
    info.appendChild(el('p', 'vd-card-price', fmt(cents(p))));
    const btn = el('button', 'vd-button vd-add', p.soldOut ? L.soldOut : L.add);
    btn.type = 'button';
    if (p.soldOut) btn.disabled = true;
    else btn.dataset.addToCart = p.id;
    c.append(img, info, btn);
    return c;
  }

  // ---------- Showing the cart ----------
  function render() {
    list.replaceChildren(...lines().map(lineItem));
    const n = count();
    badge.textContent = n;
    toggle.setAttribute('aria-label', `${L.cart}, ${n} item${n === 1 ? '' : 's'}`);
    empty.hidden = n > 0;
    foot.hidden = n === 0;
    totalAmount.textContent = fmt(subtotal());
  }

  function lineItem({ p, qty }) {
    const li = el('li', 'vd-line');
    const img = el('img', 'vd-line-img');
    img.src = pictureUrl(p.picture);
    img.alt = '';

    const info = el('div', 'vd-line-info');
    info.append(el('p', 'vd-line-name', p.name), el('p', 'vd-line-price', fmt(cents(p))));

    const stepper = el('div', 'vd-stepper');
    const minus = el('button', 'vd-step', '−');
    minus.type = 'button';
    minus.setAttribute('aria-label', `One less ${p.name}`);
    minus.addEventListener('click', () => setQty(p.id, qty - 1));
    const amount = el('span', 'vd-qty', qty);
    amount.setAttribute('aria-label', `${qty} in cart`);
    const plus = el('button', 'vd-step', '+');
    plus.type = 'button';
    plus.setAttribute('aria-label', `One more ${p.name}`);
    plus.disabled = qty >= maxOf(p);
    plus.addEventListener('click', () => setQty(p.id, qty + 1));
    stepper.append(minus, amount, plus);
    info.appendChild(stepper);

    const side = el('div', 'vd-line-side');
    const remove = el('button', 'vd-remove', 'REMOVE');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Remove ${p.name}`);
    remove.addEventListener('click', () => setQty(p.id, 0));
    side.append(el('p', 'vd-line-total', fmt(cents(p) * qty)), remove);

    li.append(img, info, side);
    return li;
  }

  // ---------- Changing the cart ----------
  function setQty(id, qty) {
    const p = products.get(id);
    if (!p) return;
    if (qty <= 0) delete cart[id];
    else cart[id] = Math.min(qty, maxOf(p));
    save();
    say('');
    empty.textContent = L.empty; // in case it was showing the thank-you
    render();
    // Keep keyboard focus somewhere sensible after a line disappears
    if (!cart[id] && !drawer.hidden) closeBtn.focus();
  }

  function add(id, button) {
    const p = products.get(id);
    if (!p) { console.warn(`VOMITDOG cart: no product with id "${id}" in settings.js`); return; }
    if (p.soldOut) return;
    const before = cart[id] || 0;
    setQty(id, before + 1);
    if (before >= maxOf(p)) say(`That's the most ${p.name} you can buy at once.`);
    badge.classList.remove('vd-bump');
    void badge.offsetWidth; // restart the animation
    badge.classList.add('vd-bump');
    if (button && button.classList.contains('vd-add')) {
      button.textContent = L.added + ' ✓';
      clearTimeout(button._reset);
      button._reset = setTimeout(() => { button.textContent = L.add; }, 1200);
    }
  }

  function say(text) {
    message.textContent = text;
  }

  // ---------- Opening and closing ----------
  let lastFocus = null;

  function openCart() {
    if (!drawer.hidden) return;
    lastFocus = document.activeElement;
    overlay.hidden = false;
    drawer.hidden = false;
    document.documentElement.classList.add('vd-cart-open');
    requestAnimationFrame(() => {
      overlay.classList.add('vd-show');
      drawer.classList.add('vd-show');
    });
    toggle.setAttribute('aria-expanded', 'true');
    closeBtn.focus();
  }

  function closeCart() {
    if (drawer.hidden) return;
    overlay.classList.remove('vd-show');
    drawer.classList.remove('vd-show');
    document.documentElement.classList.remove('vd-cart-open');
    toggle.setAttribute('aria-expanded', 'false');
    setTimeout(() => { overlay.hidden = true; drawer.hidden = true; }, 250);
    (lastFocus && lastFocus.isConnected ? lastFocus : toggle).focus();
  }

  toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', openCart);
  closeBtn.addEventListener('click', closeCart);
  overlay.addEventListener('click', closeCart);

  // Escape closes; Tab stays inside the open cart
  drawer.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); closeCart(); return; }
    if (e.key !== 'Tab') return;
    const focusable = [...drawer.querySelectorAll('button:not([disabled]), a[href]')]
      .filter(x => x.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // ---------- Add-to-cart buttons and links, anywhere on the page ----------
  function hashAction(hash) {
    const m = /^#add-to-cart=(.+)$/.exec(hash);
    if (m) return { add: decodeURIComponent(m[1]) };
    if (hash === '#open-cart') return { open: true };
    return null;
  }

  document.addEventListener('click', e => {
    const target = e.target.closest('[data-add-to-cart], a[href*="#add-to-cart="], a[href$="#open-cart"]');
    if (!target || target.disabled) return;
    e.preventDefault();
    if (target.dataset.addToCart) return add(target.dataset.addToCart, target);
    const action = hashAction(new URL(target.href, location.href).hash);
    if (action && action.add) add(action.add, target);
    if (action && action.open) openCart();
  });

  // Some page builders change the address instead of letting the click through
  function fromAddress() {
    const action = hashAction(location.hash);
    if (!action) return;
    history.replaceState(null, '', location.pathname + location.search);
    if (action.add) add(action.add);
    if (action.open) openCart();
  }
  window.addEventListener('hashchange', fromAddress);

  // Another tab changed the cart
  window.addEventListener('storage', e => {
    if (e.key === CART_KEY) { cart = tidy(read(CART_KEY)); render(); }
  });

  // ---------- Checkout ----------
  checkoutBtn.addEventListener('click', checkout);

  async function checkout() {
    if (!count()) return;
    if (!S.checkoutUrl) return say(L.notOpen);
    const notReady = lines().filter(l => !/^price_/.test(l.p.stripePrice || ''));
    if (notReady.length) {
      const names = notReady.map(l => l.p.name).join(', ');
      return say(`${names} can't be checked out yet. Remove ${notReady.length > 1 ? 'them' : 'it'} or check back soon.`);
    }

    clearTimeout(continueTimer);
    checkoutBtn.disabled = true;
    checkoutBtn.textContent = 'ONE SEC...';
    say('');
    try {
      const res = await fetch(checkoutBase() + '/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: lines().map(l => ({ price: l.p.stripePrice, quantity: l.qty })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) throw new Error(data.error || `Checkout server said ${res.status}`);
      write(PENDING_KEY, { id: data.id, at: Date.now() });
      goTo(data.url);
    } catch (err) {
      console.error('VOMITDOG cart:', err);
      say('Something went wrong starting checkout. Please try again in a minute.');
    } finally {
      checkoutBtn.disabled = false;
      checkoutBtn.textContent = L.checkout;
    }
  }

  // Stripe Checkout can't open inside an embed, so it takes over the whole tab.
  let continueTimer;
  function goTo(url) {
    try {
      if (window.top === window) location.assign(url);
      else window.top.location.href = url;
    } catch (e) { /* blocked: the link below is the way through */ }
    // If the page didn't move (some browsers block it from inside an embed), offer a link
    continueTimer = setTimeout(() => {
      const link = el('a', 'vd-continue', 'CONTINUE TO CHECKOUT →');
      link.href = url;
      link.target = '_top';
      message.replaceChildren(link);
    }, 1500);
  }

  // Back from Stripe: if the order went through, empty the cart and say thanks
  async function checkPending() {
    const pending = read(PENDING_KEY);
    if (!pending || !pending.id || !S.checkoutUrl) return;
    if (Date.now() - pending.at > DAY) { write(PENDING_KEY, null); return; }
    try {
      const res = await fetch(checkoutBase() + '/status?id=' + encodeURIComponent(pending.id));
      const data = await res.json();
      if (data.complete) {
        write(PENDING_KEY, null);
        cart = {};
        save();
        render();
        openCart();
        empty.textContent = L.thanks;
      } else if (data.expired) {
        write(PENDING_KEY, null);
      }
    } catch (e) { /* try again next visit */ }
  }

  // ---------- Go ----------
  render();
  fromAddress();
  checkPending();

  window.VomitdogCart = { add, open: openCart, close: closeCart };
})();
