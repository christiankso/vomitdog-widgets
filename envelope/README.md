# VMAIL envelope

A click-to-open envelope for the VMAIL page.

Web address: `https://yourname.github.io/vomitdog-widgets/envelope/`

## What's in here

| File | What it is | Edit it? |
|---|---|---|
| `settings.js` | Which mail pops out, where it sits, how high it rises | **Yes, this is the one** |
| `images/` | All the pictures | Add or replace pictures here |
| `index.html`, `envelope.css`, `envelope.js` | The animation itself | No |

## Changing the mail (anytime, right on github.com)

1. In the repository, open the `envelope` folder, click `settings.js`,
   then the pencil icon (Edit).
2. Each line in `items` is one piece of mail, listed from back to front.
   Change the numbers; the notes at the top of the file explain each one.
3. Click **Commit changes**. The live envelope updates in a minute or two
   (refresh with Ctrl+F5 if it still looks the same).

Made a mistake? Click **History** on `settings.js` to see and copy back
any earlier version.

To add or replace a picture: open `envelope/images`, click
**Add file** > **Upload files**, then use its file name in `settings.js`.

## Showing it in Readymag

1. In the Readymag editor, add a **Code** widget (Embed > Code) to the page.
2. Paste this, with your GitHub username in place of `yourname`:

```html
<iframe src="https://yourname.github.io/vomitdog-widgets/envelope/"
        style="width:100%; height:100%; border:0; background:transparent;"
        allowtransparency="true" title="VMAIL envelope"></iframe>
```

3. Resize the widget box to about square. The envelope fits itself to the box.
