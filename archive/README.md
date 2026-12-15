# VMAIL archive

A filing cabinet of every past mail: one drawer per year, a folder per
month. Click a month and the mail pops out — an interactive VMAIL envelope,
or photos of a snail mail.

Web address: `https://yourname.github.io/vomitdog-widgets/archive/`

## Adding a month

Edit `mail-list.js` (the notes at its top show both kinds of entry):

- **Interactive VMAIL:** before you change the envelope for next month,
  copy `envelope/settings.js` into `envelope/past/` named like `2026-12.js`,
  then in `mail-list.js` change that month's `vmail: 'current'` to
  `vmail: '2026-12'`. Keep the old pictures in `envelope/images`.
- **Snail mail:** upload the photos to `archive/images`, then add a line
  with `photos: [...]`.

A new year gets its own drawer automatically.

## Showing it in Readymag

```html
<iframe src="https://yourname.github.io/vomitdog-widgets/archive/"
        style="width:100%; height:100%; border:0; background:transparent;"
        allowtransparency="true" title="VMAIL archive"></iframe>
```
