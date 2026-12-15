# VMAIL archive

A filing cabinet of every past mail: one drawer per year, a folder per
month. Click a month and the mail pops out — an interactive VMAIL envelope,
or photos of a snail mail.

Web address: `https://yourname.github.io/vomitdog-widgets/archive/`

## Adding a month

Edit `mail-list.js` (the notes at its top show both kinds of entry):

- **Interactive VMAIL:** when a month is over, move the whole `envelope/`
  folder into `archive/` with a name like `envelope_12-2026`, and in
  `mail-list.js` change that month to `vmail: 'envelope_12-2026'`. Then
  make the new month's `envelope/` (copy the old one and change it). Each
  archived envelope keeps its own code and pictures, so they can differ a lot.
- **Snail mail:** upload the photos to `archive/images`, then add a line
  with `photos: [...]`.

A new year gets its own drawer automatically.

## Showing it in Readymag

```html
<iframe src="https://yourname.github.io/vomitdog-widgets/archive/"
        style="width:100%; height:100%; border:0; background:transparent;"
        allowtransparency="true" title="VMAIL archive"></iframe>
```
