// VMAIL ship date: tells people which VMAIL they'll get first, and when
// they'll be charged, if they subscribe today. The words are in settings.js.

const settings = window.SHIP_DATE_SETTINGS;

const title = document.getElementById('shipTitle');
const text = document.getElementById('shipText');

// Everyone is charged on the 1st at 0:00 PST. Computers keep time in UTC
// (the world clock), which is 8 hours ahead of PST, so that's 8:00 UTC.
const CHARGE_HOUR_UTC = 8;

function now() {
  // For trying out other days: ?date=2027-01-21 in the web address
  const pretend = /^(\d{4})-(\d{2})-(\d{2})$/.exec(
    new URLSearchParams(location.search).get('date') || '');
  if (pretend) return new Date(Date.UTC(pretend[1], pretend[2] - 1, pretend[3], 20)); // noon PST
  return new Date();
}

// The next time everyone is charged: the 1st of this month if it hasn't
// happened yet, otherwise the 1st of next month. (December rolls into January.)
function nextCharge(from) {
  const year = from.getUTCFullYear();
  const month = from.getUTCMonth();
  const thisMonth = new Date(Date.UTC(year, month, 1, CHARGE_HOUR_UTC));
  if (from < thisMonth) return thisMonth;
  return new Date(Date.UTC(year, month + 1, 1, CHARGE_HOUR_UTC));
}

function showMessage() {
  const issue = nextCharge(now()).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
  const words = { issue, charge: issue + '\u00A0' + '1' }; // \u00A0 is a space that keeps "February 1" on one line
  const fill = message => message.replace(/\{(\w+)\}/g, (mark, word) => words[word] || mark);

  title.textContent = fill(settings.title);
  text.textContent = fill(settings.text);
}

document.body.style.color = settings.color;
showMessage();

// Check again every minute, in case the page is left open past midnight
setInterval(showMessage, 60 * 1000);
