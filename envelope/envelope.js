// VMAIL envelope: click to flip it over, open the flap, and let the mail
// peek out. Click again to put everything back.
// The mail itself is set up in settings.js.

const settings = window.ENVELOPE_SETTINGS;

const envelope = document.getElementById('envelope');
const closed = document.getElementById('envClosed');
const face = document.getElementById('envFace');
const flap = document.getElementById('envFlap');
const open = document.getElementById('envOpen');
const pocket = document.getElementById('envPocket');

const FRONT = 'images/FRONT_ADDRESSED.png';
const BACK = 'images/SEALED_FRONT.png';
new Image().src = BACK; // load it early so the flip doesn't blink

// Where the mail waits, hidden inside the pocket
const HIDDEN = '44%';

// The flap opens from where the top of the closed envelope is (623 of 1920)
const FLAP_SHUT = 'inset(32.4% 0 0 0)';
const FLAP_OPEN = 'inset(0 0 0 0)';

// Build the mail from settings.js, back to front, behind the pocket
const items = settings.items.map(item => {
  const img = document.createElement('img');
  img.className = 'mail-item';
  img.src = 'images/' + item.picture;
  img.alt = item.name;
  img.style.left = item.left;
  img.style.width = item.width;
  img.dataset.end = `calc(${HIDDEN} - ${item.rise})`;
  if (item.rotate) img.style.rotate = item.rotate;
  open.insertBefore(img, pocket);
  return img;
});

// The VMAIL logo on the back. Both layers get a copy in the same spot,
// so it's there the whole time the back is showing.
function addLogo(layer) {
  const logo = document.createElement('img');
  logo.className = 'env-logo';
  logo.src = 'images/' + settings.logo.picture;
  logo.alt = settings.logo.name;
  logo.style.left = settings.logo.left;
  logo.style.top = settings.logo.top;
  logo.style.width = settings.logo.width;
  layer.appendChild(logo);
  return logo;
}
addLogo(open);
const closedLogo = addLogo(closed);

function showFace(src) {
  face.src = src;
  closedLogo.style.visibility = src === BACK ? 'visible' : 'hidden';
}

const flipTo = deg => ({ transform: `rotateY(${deg}deg)` });

let state = 'closed'; // closed | busy | open

function play(el, keyframes, options) {
  return el.animate(keyframes, { fill: 'forwards', ...options }).finished;
}

const wait = ms => new Promise(r => setTimeout(r, ms));

async function flip(newFace) {
  await play(closed, [flipTo(0), flipTo(90)], { duration: 320, easing: 'ease-in' });
  showFace(newFace);
  await play(closed, [flipTo(-90), flipTo(0)], { duration: 320, easing: 'ease-out' });
}

async function openEnvelope() {
  state = 'busy';

  // 1. Flip over to the back
  await flip(BACK);

  // 2. Open the flap (it swings up)
  await wait(150);
  await play(flap, [
    { opacity: 0, clipPath: FLAP_SHUT },
    { opacity: 1, clipPath: FLAP_OPEN },
  ], { duration: 450, easing: 'ease-out' });

  // Swap to the layered version (back, mail, pocket) - it looks identical
  open.style.visibility = 'visible';
  closed.style.visibility = 'hidden';

  // 3. Mail peeks out, one after another
  await wait(100);
  await Promise.all(items.map((item, i) => play(item, [
    { top: HIDDEN },
    { top: item.dataset.end },
  ], { duration: 700, delay: 120 * i, easing: 'cubic-bezier(.2,.9,.3,1.25)' })));
  state = 'open';
}

async function closeEnvelope() {
  state = 'busy';

  // 3. Mail slides back in
  await Promise.all(items.map((item, i) => play(item, [
    { top: item.dataset.end },
    { top: HIDDEN },
  ], { duration: 400, delay: 60 * (items.length - 1 - i), easing: 'ease-in' })));

  closed.style.visibility = 'visible';
  open.style.visibility = 'hidden';
  items.forEach(item => item.getAnimations().forEach(a => a.cancel()));

  // 2. Close the flap
  await wait(150);
  await play(flap, [
    { opacity: 1, clipPath: FLAP_OPEN },
    { opacity: 0, clipPath: FLAP_SHUT },
  ], { duration: 450, easing: 'ease-in' });

  // 1. Flip back over to the front
  await wait(150);
  await flip(FRONT);

  // Tidy up so the next open starts fresh
  closed.getAnimations().forEach(a => a.cancel());
  flap.getAnimations().forEach(a => a.cancel());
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
