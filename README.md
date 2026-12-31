# BugRaiser website

The public website for [BugRaiser](https://github.com/mohi2006august/BugRaiser), an open-source
Rust command-line tool that finds vulnerabilities and helps you report them privately.

It is a static site: plain HTML, CSS and JavaScript, with no build step and no dependencies.

## Run it

```sh
python3 -m http.server 8000 --directory public
```

Then open <http://localhost:8000>.

## Files

- `public/index.html`: all the text and sections.
- `public/404.html`: the page for addresses that don't exist.
- `public/css/site.css`: the colours, type and spacing are the variables at the top.
- `public/js/site.js`: tabs, copy buttons, the review demo, the version picker, the `--offline`
  switch and the 90-day scene. The page reads fully without it.
- `public/art/`: pixel pictures. `python3 tools/make_art.py public/art` redraws them (needs numpy
  and Pillow). Change the colours at the top of that script to recolour them.
- `public/fonts/`: Familjen Grotesk and JetBrains Mono, with their licences. Keep the licence
  files next to the fonts.
- `brand/logo-original.png`: the original BugRaiser logo.

## Keep it true

The terminal output on the page comes from real runs of BugRaiser on a small sample project,
shortened where the page says so. The advisory counts are from OSV on December 31, 2026. Update
both when BugRaiser's output or the Jinja2 advisories change.

## Deploy (GitHub Pages)

`.github/workflows/pages.yml` publishes `public/` to
<https://mohi2006august.github.io/bugraiser-sites/> on every push to `main`. It needs
**Settings > Pages > Source** set to **GitHub Actions**.

- `public/404.html` uses `/bugraiser-sites/` paths, because it is shown at any address. At the root
  of a domain (Vercel or a custom domain), change them back to `/`.
- GitHub Pages does not send the security headers in `vercel.json`; only Vercel does.

## Deploy (Vercel)

`vercel.json` serves `public/` as it is and sets the security headers. Every push to `main`
deploys to production.

- The Content-Security-Policy allows only the site's own files. Inline scripts and `style="…"`
  attributes are blocked, so put them in `public/js/` and `public/css/`.
- Leave Vercel Analytics and Speed Insights off: the site loads nothing from other hosts.
- For a custom domain, change the canonical and `og:url` addresses in `public/index.html`.

## License

Dual-licensed under either of [Apache License, Version 2.0](LICENSE-APACHE) or
[MIT license](LICENSE-MIT) at your option, like BugRaiser itself. The fonts have their own licence,
the SIL Open Font License, in `public/fonts/`.
