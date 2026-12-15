// VMAIL archive: a filing cabinet built from mail-list.js.
// Click a year's drawer to pull it open, flip left/right through the month
// folders, and click the folder in front to pull its mail out.

const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
const FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const mail = window.MAIL_ARCHIVE || [];

const $ = id => document.getElementById(id);
const cabinetView = $('cabinetView'), cabinet = $('cabinet');
const drawerView = $('drawerView'), folderBox = $('folders'), trayLabel = $('trayLabel');
const prevBtn = $('prev'), nextBtn = $('next'), nowMonth = $('nowMonth'), nowSub = $('nowSub');
const popout = $('popout'), popoutTitle = $('popoutTitle'), popoutBody = $('popoutBody');

const years = [...new Set(mail.map(m => m.year))].sort((a, b) => b - a);

let year = null;      // the open drawer

// ---------- The cabinet ----------
// Always at least 3 drawers so it looks like a cabinet; extra ones are blank.
const slots = Math.max(3, years.length);
for (let i = 0; i < slots; i++) {
  const y = years[slots - 1 - i];        // newest year in the bottom drawer
  const drawer = document.createElement('button');
  drawer.className = 'drawer' + (y ? '' : ' empty-slot');
  drawer.innerHTML = `<span class="label">&nbsp;&nbsp;&nbsp;&nbsp;</span><span class="handle"></span>`;
  if (y) {
    drawer.setAttribute('aria-label', `Open the ${y} drawer`);
    drawer.addEventListener('click', () => pullOpen(drawer, y));
  } else {
    drawer.tabIndex = -1;
    drawer.setAttribute('aria-hidden', 'true');
  }
  cabinet.appendChild(drawer);
}

function pullOpen(drawer, y) {
  drawer.classList.add('pulling');
  setTimeout(() => {
    drawer.classList.remove('pulling');
    openDrawer(y);
  }, 420);
}

// ---------- Inside the drawer ----------
// One endless drawer: every month of every year in a row, and when you
// reach the end it carries on from the start again.
const firstYear = years.length ? years[years.length - 1] : new Date().getFullYear();
const lastYear = years.length ? years[0] : firstYear;
const timeline = [];                       // every month, oldest first
for (let y = firstYear; y <= lastYear; y++) {
  for (let m = 1; m <= 12; m++) {
    timeline.push({ year: y, month: m, entry: mail.find(e => e.year === y && e.month === m) });
  }
}
const N = timeline.length;
const at = p => timeline[((p % N) + N) % N];

let pos = 0;                               // keeps counting up/down forever
const shown = new Map();                   // pos -> folder on screen

function openDrawer(y) {
  // start on that year's newest month with mail (or its January)
  const months = timeline.map((t, i) => t.year === y ? i : -1).filter(i => i >= 0);
  const withMail = months.filter(i => timeline[i].entry);
  pos = withMail.length ? withMail[withMail.length - 1] : months[0];

  shown.forEach(f => f.remove());
  shown.clear();
  cabinetView.hidden = true;
  drawerView.hidden = false;
  show(pos);
  nextBtn.focus();
}

function makeFolder(p) {
  const t = at(p);
  const f = document.createElement('button');
  f.className = 'folder' + (t.entry ? ' has-mail' : '') + (t.month === 1 ? ' new-year' : '');
  f.style.setProperty('--slot', (t.month - 1) % 3);   // tabs staggered left/middle/right
  f.innerHTML = `<div class="tab"><span>${MONTHS[t.month - 1]} ${String(t.year).slice(2)}</span></div>`;
  f.setAttribute('aria-label', `${FULL[t.month - 1]} ${t.year}` + (t.entry ? `: ${t.entry.title || 'mail'}` : ': no mail'));
  f.addEventListener('click', () => {
    if (p !== pos) { show(p); return; }   // click a folder behind to flip to it
    if (t.entry) openMail(t.entry);
  });
  // start where it will be, with no animation
  f.style.transition = 'none';
  folderBox.appendChild(f);
  place(f, p - pos + (p > pos ? 1 : -1));
  f.offsetWidth;
  f.style.transition = '';
  return f;
}

function spineWidth() {
  return parseFloat(getComputedStyle($('scene')).getPropertyValue('--spine')) || 36;
}
// how many folders fit on each side of the middle, plus a couple spare
const reach = () => Math.ceil(window.innerWidth / 2 / spineWidth()) + 2;

function place(f, d) {                    // d = how many folders from the middle
  const w = spineWidth();
  const lift = d === 0 ? 'translateY(-34%) rotate(-4deg)' : '';
  // the folders next to the lifted one lean away from it a little
  const lean = d === 0 ? '' : `rotate(${Math.sign(d) * Math.max(0, 3 - Math.abs(d))}deg)`;
  f.style.transform = `translateX(${d * w + Math.sign(d) * w * 0.4}px) ${lift} ${lean}`;
  f.classList.toggle('current', d === 0);
  f.tabIndex = d === 0 ? 0 : -1;
}

function show(p) {
  pos = p;
  // only the folders near you are on screen; the rest come and go as you flip
  const r = reach();
  for (let q = pos - r; q <= pos + r; q++) if (!shown.has(q)) shown.set(q, makeFolder(q));
  shown.forEach((f, q) => {
    if (q < pos - r || q > pos + r) { f.remove(); shown.delete(q); return; }
    place(f, q - pos);
  });

  const t = at(pos);
  year = t.year;
  
  nowMonth.textContent = `${MONTHS[t.month - 1]} ${t.year}`;
  nowSub.textContent = t.entry ? 'click the folder to open' : 'no mail this month';
}

function shutDrawer() {
  drawerView.hidden = true;
  cabinetView.hidden = false;
  year = null;
}

prevBtn.addEventListener('click', () => show(pos - 1));
nextBtn.addEventListener('click', () => show(pos + 1));
$('shut').addEventListener('click', shutDrawer);

// arrow keys, mouse wheel and swiping all flip too
document.addEventListener('keydown', e => {
  if (!popout.hidden) { if (e.key === 'Escape') closeMail(); return; }
  if (drawerView.hidden) return;
  if (e.key === 'ArrowLeft') show(pos - 1);
  else if (e.key === 'ArrowRight') show(pos + 1);
  else if (e.key === 'Escape') shutDrawer();
});

let wheelLock = false;
drawerView.addEventListener('wheel', e => {
  e.preventDefault();
  if (wheelLock || !popout.hidden) return;
  const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (Math.abs(d) < 4) return;
  show(pos + Math.sign(d));
  wheelLock = true;
  setTimeout(() => wheelLock = false, 260);
}, { passive: false });

let touchX = null;
drawerView.addEventListener('touchstart', e => touchX = e.touches[0].clientX, { passive: true });
drawerView.addEventListener('touchend', e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) show(pos + (dx < 0 ? 1 : -1));
  touchX = null;
});

// ---------- The mail ----------
function openMail(entry) {
  popoutTitle.textContent = `${entry.title || ''} — ${MONTHS[entry.month - 1]} ${entry.year}`;
  popoutBody.innerHTML = '';

  if (entry.vmail) {
    const frame = document.createElement('iframe');
    frame.title = entry.title || 'VMAIL';
    // 'current' = the live envelope; anything else = a full copy of an
    // envelope kept in its own folder in the archive/ folder
    frame.src = entry.vmail === 'current'
      ? '../envelope/index.html'
      : '../archive/' + encodeURIComponent(entry.vmail) + '/index.html';
    popoutBody.appendChild(frame);
  } else {
    const photos = document.createElement('div');
    photos.className = 'photos';
    (entry.photos || []).forEach((file, i) => {
      const img = document.createElement('img');
      img.src = 'images/' + file;
      img.alt = `${entry.title || 'Mail'}, picture ${i + 1}`;
      photos.appendChild(img);
    });
    popoutBody.appendChild(photos);
  }

  popout.hidden = false;
  $('popoutClose').focus();
}

function closeMail() {
  popout.hidden = true;
  popoutBody.innerHTML = '';
  shown.get(pos)?.focus();
}

$('popoutClose').addEventListener('click', closeMail);
popout.addEventListener('click', e => { if (e.target === popout) closeMail(); });
