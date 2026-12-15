// =====================================================================
//  MAIL ARCHIVE LIST  -  this is the only file you need to edit
// =====================================================================
//
//  One line per month that had mail. Each year that appears here gets
//  its own drawer in the cabinet (newest at the bottom). Months with no line
//  show as empty folders.
//
//  Two kinds of mail:
//
//  1. An interactive VMAIL (the envelope that opens):
//       { year: 2026, month: 12, title: 'December VMAIL', vmail: 'current' },
//     'current' = the live envelope (the envelope/ folder).
//     When a month is over, move the whole envelope/ folder into the archive/ folder
//     with a new name like envelope_12-2026 and write
//     vmail: 'envelope_12-2026'. Then make a fresh envelope/ for the
//     new month. Each past envelope keeps its own code and pictures.
//
//  2. Snail mail (photos / scans): put the pictures in file_cabinet/images
//     and list them, front first:
//       { year: 2025, month: 6, title: 'June snail mail',
//         photos: ['2025-06-front.jpg', '2025-06-letter.jpg'] },

window.MAIL_ARCHIVE = [

  { year: 2026, month: 12, title: 'December VMAIL', vmail: 'envelope_12-2026' },

];
