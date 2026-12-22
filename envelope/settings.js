// =====================================================================
//  ENVELOPE SETTINGS  -  this is the only file you need to edit
// =====================================================================
//
//  The mail that pops out of the envelope, listed from BACK to FRONT
//  (the first one is behind everything, the last one is on top).
//
//  For each item:
//    picture  the file in the "images" folder
//    name     a short description (used by screen readers)
//    left     how far from the envelope's left edge it sits
//             (bigger number = further right)
//    width    how wide it is
//    rotate   (optional) turn it, e.g. '-90deg' = 90 degrees counterclockwise
//    rise     how high it pops up when the envelope opens
//             (bigger number = higher)
//
//  Keep the % signs. After saving, refresh the page to see the change.
//  To swap a picture: put the new file in "images" and change "picture".
//  To remove an item: delete its { ... }, line.
//  To add one: copy a { ... }, line and change it.

window.ENVELOPE_SETTINGS = {

  items: [
    { picture: 'cutout.png',               name: 'Cutout art',    left: '0%', width: '83.7%', rise: '44%', rotate: '-90deg' },
    { picture: 'receipt_upright.png',      name: 'Receipt',       left: '55%', width: '37.8%', rise: '52%' },
    { picture: 'postcard_art_upright.png', name: 'Postcard',      left: '22%',  width: '47.1%', rise: '38%', rotate: '-90deg' },
    { picture: 'zine_trimmed.png',         name: 'Zine',          left: '9%',  width: '63%',   rise: '43%' },
    { picture: 'angel_upright.png',        name: 'Angel sticker', left: '60%',  width: '32.7%', rise: '15%' },
  ],

  // The logo on the back of the envelope (it shows whenever the back does).
  // left/top place its top-left corner (bigger = right/lower).
  logo: { picture: 'vmail_text.png', name: 'VMAIL', left: '21.2%', top: '52.4%', width: '60%' },

};
