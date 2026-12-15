// =====================================================================
//  MAIL ARCHIVE LIST  -  this is the only file you need to edit
// =====================================================================
//
//  One line per month that had mail. Each year that appears here gets
//  its own drawer in the cabinet (newest on top). Months with no line
//  show as empty folders.
//
//  Two kinds of mail:
//
//  1. An interactive VMAIL (the envelope that opens):
//       { year: 2026, month: 12, title: 'December VMAIL', vmail: 'current' },
//     'current' = the envelope as it is now (envelope/settings.js).
//     For an older one, copy envelope/settings.js into envelope/past/
//     named like 2026-11.js and write  vmail: '2026-11'.
//
//  2. Snail mail (photos / scans): put the pictures in archive/images
//     and list them, front first:
//       { year: 2025, month: 6, title: 'June snail mail',
//         photos: ['2025-06-front.jpg', '2025-06-letter.jpg'] },

window.MAIL_ARCHIVE = [

  { year: 2026, month: 12, title: 'December VMAIL', vmail: 'current' },

];
