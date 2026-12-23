// VMAIL ship date: tells people when their first VMAIL ships if they
// subscribe today. The words and the cutoff day are set in settings.js.

const settings = window.SHIP_DATE_SETTINGS;

const title = document.getElementById('shipTitle');
const text = document.getElementById('shipText');

// Today's date where the artist is, no matter where the visitor is
function today() {
  // For trying out other days: ?date=2027-01-21 in the web address
  const pretend = /^(\d{4})-(\d{2})-(\d{2})$/.exec(
    new URLSearchParams(location.search).get('date') || '');
  if (pretend) {
    return { year: +pretend[1], month: +pretend[2], day: +pretend[3] };
  }

  const date = {};
  new Intl.DateTimeFormat('en-US', {
    timeZone: settings.timeZone, year: 'numeric', month: 'numeric', day: 'numeric',
  }).formatToParts(new Date()).forEach(part => { date[part.type] = Number(part.value); });
  return date;
}

// The name of a month. 13 is next January, 14 is next February.
function monthName(year, month) {
  return new Date(Date.UTC(year, month - 1, 1))
    .toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
}

function showMessage() {
  const { year, month, day } = today();
  const late = day > settings.cutoffDay;

  // On time: ships the 1st of next month. Late: the 1st of the month after.
  const words = {
    ships: monthName(year, month + (late ? 2 : 1)) + ' 1',
    issue: monthName(year, month + 1),
    cutoff: `${monthName(year, month)} ${settings.cutoffDay}`,
  };
  const fill = message => message.replace(/\{(\w+)\}/g, (mark, word) => words[word] || mark);

  const message = late ? settings.afterCutoff : settings.beforeCutoff;
  title.textContent = fill(message.title);
  text.textContent = fill(message.text);
}

document.body.style.color = settings.color;
showMessage();

// Check again every minute, in case the page is left open past midnight
setInterval(showMessage, 60 * 1000);
