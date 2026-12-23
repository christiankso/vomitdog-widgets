// =====================================================================
//  SHIP DATE SETTINGS  -  this is the only file you need to edit
// =====================================================================
//
//  The message above the Subscribe button. It changes by itself on the
//  1st of every month.
//
//  In the message, these words get swapped for real dates:
//    {charge}  the first day they'll be charged   e.g. February 1
//    {issue}   the first VMAIL they'll get        e.g. February
//
//  Keep the { } marks. After saving, refresh the page to see the change.
//  To see how it looks on another day, add the date to the web address:
//    .../ship-date/?date=2027-01-21

window.SHIP_DATE_SETTINGS = {

  title: 'YOUR FIRST VMAIL SHIPS IN {issue}',
  text: '$0 today. You\'ll be charged {charge}, then on the 1st of every month.',

  // The color of the words
  color: 'black',

};
