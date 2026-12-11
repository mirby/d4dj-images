# d4dj-images

Historical D4DJ event screenshots, served as a static site by Cloudflare Pages.

URL format: `https://<project>.pages.dev/screenshots/<file>`, for example
`https://<project>.pages.dev/screenshots/227_1.PNG`. Paths are case-sensitive.

## Adding images

Put new files in `screenshots/`, then commit and push. Cloudflare Pages redeploys automatically.

## Event art

Banner, title logo and background for each event, copied from the game assets in a local
miyu-next checkout:

`https://<project>.pages.dev/events/<jp|en>/<eventid>/<banner_event.png|title_logo.png|background.jpg>`

`<eventid>` is the number muni-web uses for the event. To add new events, update the miyu-next
assets, then run:

```sh
node tools/copy-event-art.mjs --dry-run   # list what would change
node tools/copy-event-art.mjs             # copy it
```

It only copies files that are new or changed, and never deletes anything. `--server jp|en` limits
it to one server; `--source <folder>` points at another `assets` folder.

## Cloudflare Pages settings

- Framework preset: None
- Build command: (empty)
- Build output directory: `/`

`_headers` sets CORS and a one-day browser cache.
