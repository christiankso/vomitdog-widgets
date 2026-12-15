// VMAIL envelope: click to flip it over, open the flap, and let the mail
// peek out. Click again to put everything back.
// The mail itself is set up in settings.js.

const settings = window.ENVELOPE_SETTINGS;

const envelope = document.getElementById('envelope');
const land = document.getElementById('envLand');
const face = document.getElementById('envFace');
const flap = document.getElementById('envFlap');
const port = document.getElementById('envPort');
const pocket = document.getElementById('envPocket');
const hint = document.getElementById('mailHint');

const FRONT = 'images/FRONT_ADDRESSED.png';
const BACK = 'images/SEALED_FRONT.png';
new Image().src = BACK; // load it early so the flip doesn't blink

// Where the mail waits, hidden inside the pocket
const HIDDEN = '44%';

// Build the mail from settings.js, back to front, behind the pocket
const items = settings.items.map(item => {
  const img = document.createElement('img');
  img.className = 'mail-item';
  img.src = 'images/' + item.picture;
  img.alt = item.name;
  img.style.left = item.left;
  img.style.width = item.width;
  img.dataset.end = `calc(${HIDDEN} - ${item.rise})`;
  port.insertBefore(img, pocket);
  return img;
});

// The logo on the back of the envelope. It's there whenever the back shows:
// once on the open envelope (in front of the pocket), and once on the
// sideways pictures used for the flip and the flap.
const logo = document.createElement('img');
logo.className = 'env-logo';
logo.src = 'images/' + settings.logo.picture;
logo.alt = settings.logo.name;
logo.style.left = settings.logo.left;
logo.style.top = settings.logo.top;
logo.style.width = settings.logo.width;
port.appendChild(logo);

const landLogo = document.createElement('img');
landLogo.className = 'env-logo-land';
landLogo.src = logo.src;
landLogo.alt = '';
land.appendChild(landLogo);

// Work out the same spot on the sideways pictures (1920 x 1483, turned -90deg)
landLogo.addEventListener('load', () => {
  const pct = v => parseFloat(v) / 100;
  const w = pct(settings.logo.width) * 1483;
  const h = w * landLogo.naturalHeight / landLogo.naturalWidth;
  const centerX = pct(settings.logo.left) * 1483 + w / 2;
  const centerY = pct(settings.logo.top) * 1920 + h / 2;
  landLogo.style.left = (1920 - centerY) / 1920 * 100 + '%';
  landLogo.style.top = centerX / 1483 * 100 + '%';
  landLogo.style.width = w / 1920 * 100 + '%';
});

function showFace(src) {
  face.src = src;
  landLogo.style.visibility = src === BACK ? 'visible' : 'hidden';
}

hint.textContent = settings.hintClosed;

// The envelope pictures are scanned sideways; turning them -90deg stands
// them up with the flap on top. rotateX then flips it side to side on screen.
const flipTo = deg => ({ transform: `rotate(-90deg) rotateX(${deg}deg)` });

let state = 'closed'; // closed | busy | open

function play(el, keyframes, options) {
  return el.animate(keyframes, { fill: 'forwards', ...options }).finished;
}

const wait = ms => new Promise(r => setTimeout(r, ms));

async function flip(newFace) {
  await play(land, [flipTo(0), flipTo(90)], { duration: 320, easing: 'ease-in' });
  showFace(newFace);
  await play(land, [flipTo(-90), flipTo(0)], { duration: 320, easing: 'ease-out' });
}

async function openEnvelope() {
  state = 'busy';
  hint.style.opacity = 0;

  // 1. Flip over to the back
  await flip(BACK);

  // 2. Open the flap (it swings up)
  await wait(150);
  await play(flap, [
    { opacity: 0, clipPath: 'inset(0 32% 0 0)' },
    { opacity: 1, clipPath: 'inset(0 0 0 0)' },
  ], { duration: 450, easing: 'ease-out' });

  // Swap to the layered version (back, mail, pocket) - it looks identical
  port.style.visibility = 'visible';
  land.style.visibility = 'hidden';

  // 3. Mail peeks out, one after another
  await wait(100);
  await Promise.all(items.map((item, i) => play(item, [
    { top: HIDDEN },
    { top: item.dataset.end },
  ], { duration: 700, delay: 120 * i, easing: 'cubic-bezier(.2,.9,.3,1.25)' })));

  hint.textContent = settings.hintOpen;
  hint.style.opacity = 1;
  state = 'open';
}

async function closeEnvelope() {
  state = 'busy';
  hint.style.opacity = 0;

  // 3. Mail slides back in
  await Promise.all(items.map((item, i) => play(item, [
    { top: item.dataset.end },
    { top: HIDDEN },
  ], { duration: 400, delay: 60 * (items.length - 1 - i), easing: 'ease-in' })));

  land.style.visibility = 'visible';
  port.style.visibility = 'hidden';
  items.forEach(item => item.getAnimations().forEach(a => a.cancel()));

  // 2. Close the flap
  await wait(150);
  await play(flap, [
    { opacity: 1, clipPath: 'inset(0 0 0 0)' },
    { opacity: 0, clipPath: 'inset(0 32% 0 0)' },
  ], { duration: 450, easing: 'ease-in' });

  // 1. Flip back over to the front
  await wait(150);
  await flip(FRONT);

  // Tidy up so the next open starts fresh
  land.getAnimations().forEach(a => a.cancel());
  flap.getAnimations().forEach(a => a.cancel());

  hint.textContent = settings.hintClosed;
  hint.style.opacity = 1;
  state = 'closed';
}

function toggle() {
  if (state === 'closed') openEnvelope();
  else if (state === 'open') closeEnvelope();
}

envelope.addEventListener('click', toggle);
envelope.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    toggle();
  }
});
