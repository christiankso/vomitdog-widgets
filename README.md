# VOMITDOG widgets

Interactive pieces for the VOMITDOG Readymag site. Each folder is one widget,
and each gets its own web address through GitHub Pages:

| Widget | Folder | Web address |
|---|---|---|
| VMAIL envelope | [`envelope/`](envelope/) | `https://yourname.github.io/vomitdog-widgets/envelope/` |
| VMAIL ship date | [`ship-date/`](ship-date/) | `https://yourname.github.io/vomitdog-widgets/ship-date/` |
| Shop + cart | [`cart/`](cart/) | `https://yourname.github.io/vomitdog-widgets/cart/` |

Two folders aren't widgets. They run on Cloudflare, not GitHub Pages:

- [`subscribe/`](subscribe/): what the VMAIL Subscribe button links to
- [`checkout/`](checkout/): takes the shop cart to Stripe (on hold)

Each widget's folder has its own README with how to edit it and how to put
it on a Readymag page.

## One-time setup: turn on GitHub Pages

1. In this repository, go to **Settings** > **Pages**.
2. Under **Branch**, pick `main` and `/ (root)`, then click **Save**.
3. After a minute or two, every widget is live at
   `https://yourname.github.io/vomitdog-widgets/<folder name>/`.

## Adding a new widget

1. Make a new folder at the top level (e.g. `shop-button/`) with its own
   `index.html` inside.
2. Add a line for it to the table above and to `index.html` in this folder.
3. It's live at `https://yourname.github.io/vomitdog-widgets/shop-button/`.
