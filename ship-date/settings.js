// =====================================================================
//  SHIP DATE SETTINGS  -  this is the only file you need to edit
// =====================================================================
//
//  The message above the Subscribe button. It changes by itself:
//    beforeCutoff  shows from the 1st through the cutoff day
//    afterCutoff   shows from the day after, until the month ends
//
//  In the messages, these words get swapped for real dates:
//    {ships}   when their first VMAIL ships   e.g. February 1
//    {issue}   the next VMAIL going out       e.g. February
//    {cutoff}  this month's cutoff            e.g. January 20
//
//  Keep the { } marks. After saving, refresh the page to see the change.
//  To see how it looks on another day, add the date to the web address:
//    .../ship-date/?date=2027-01-21

window.SHIP_DATE_SETTINGS = {

  // The last day of the month to sign up for the next VMAIL
  cutoffDay: 20,

  // Whose clock decides when the day is over (this is Pacific time)
  timeZone: 'America/Los_Angeles',

  beforeCutoff: {
    title: 'YOUR FIRST VMAIL SHIPS {ships}',
    text: 'Subscribe by {cutoff} to get the {issue} VMAIL.',
  },

  afterCutoff: {
    title: 'YOUR FIRST VMAIL SHIPS {ships}',
    text: 'Signups for the {issue} VMAIL are closed. You\'ll be charged today.',
  },

  // The color of the words
  color: 'black',

};
