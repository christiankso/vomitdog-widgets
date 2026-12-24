# VMAIL ship date

A message for the VMAIL page that tells people which VMAIL they'll get first,
and when they'll be charged, if they subscribe today. It changes by itself on
the 1st of every month.

Web address: `https://yourname.github.io/vomitdog-widgets/ship-date/`

| Signs up | What it says |
|---|---|
| Jan 1-31 | **Your first VMAIL ships in February.** You'll be charged on the 1st of every month. |
| Feb 1-28 | **Your first VMAIL ships in March.** You'll be charged on the 1st of every month. |

The month changes at 0:00 PST on the 1st, wherever the visitor is. During
daylight saving time, that's 1:00 AM Pacific.

## What's in here

| File | What it is | Edit it? |
|---|---|---|
| `settings.js` | The words and their color | **Yes, this is the one** |
| `index.html`, `ship-date.css`, `ship-date.js` | The message itself | No |

## Seeing it on another day

Add a date to the end of the web address:

`https://yourname.github.io/vomitdog-widgets/ship-date/?date=2027-01-21`

## Showing it in Readymag

1. In the Readymag editor, add a **Code** widget (Embed > Code) to the VMAIL
   page, right above your Subscribe button.
2. Paste this, with your GitHub username in place of `yourname`:

```html
<iframe src="https://yourname.github.io/vomitdog-widgets/ship-date/"
        style="width:100%; height:100%; border:0; background:transparent;"
        allowtransparency="true" title="When your first VMAIL ships"></iframe>
```

3. Make the box wide and short, around 600 x 120. On phones, make it about
   150 tall so the words have room to wrap.

## The Subscribe button

This widget is only the message. The button links to the code in
[`../subscribe`](../subscribe/), which signs people up and charges them on the 1st.
