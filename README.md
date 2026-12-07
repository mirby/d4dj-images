# d4dj-images

Historical D4DJ event screenshots, served as a static site by Cloudflare Pages.

URL format: `https://<project>.pages.dev/screenshots/<file>`, for example
`https://<project>.pages.dev/screenshots/227_1.PNG`. Paths are case-sensitive.

## Adding images

Put new files in `screenshots/`, then commit and push. Cloudflare Pages redeploys automatically.

## Cloudflare Pages settings

- Framework preset: None
- Build command: (empty)
- Build output directory: `/`

`_headers` sets CORS and a one-day browser cache.
