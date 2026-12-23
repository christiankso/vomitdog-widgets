# VMAIL ship date

A message for the VMAIL page that tells people when their first VMAIL ships
if they subscribe today. It changes by itself with the date.

Web address: `https://yourname.github.io/vomitdog-widgets/ship-date/`

| Today | What it says |
|---|---|
| Jan 1-20 | **Your first VMAIL ships February 1.** Subscribe by January 20 to get the February VMAIL. |
| Jan 21-31 | **Your first VMAIL ships March 1.** Signups for the February VMAIL are closed. You'll be charged today. |

The day ends at midnight Pacific time, wherever the visitor is.

## What's in here

| File | What it is | Edit it? |
|---|---|---|
| `settings.js` | The cutoff day, the words and their color | **Yes, this is the one** |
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

This widget is only the message. The button is designed in Readymag and
links to a Stripe Payment Link, which charges people when they sign up and
then every month on that same day.

Everyone who pays from the 21st through the 20th gets the VMAIL that ships on
the next 1st. For example, payments from Dec 21 to Jan 20 get the Feb 1 VMAIL.
Set the time zone in Stripe's settings to Pacific, so its dates match this message.

If you change the cutoff day here, change it anywhere else it's written too,
such as the note on Stripe's payment page.
