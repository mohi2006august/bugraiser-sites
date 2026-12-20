# BugRaiser website

The showcase site for [BugRaiser](https://github.com/mohi2006august/BugRaiser), an open-source
Rust tool that finds vulnerabilities and bugs, helps verify them, and drafts reports to the right
private channel. The documentation lives in the main repository and is published at
<https://mohi2006august.github.io/BugRaiser/>; this site links to it rather than copying it.

Built with [Astro](https://astro.build/) as plain static pages and hand-written CSS. Deployed on
Vercel.

## Run it

Needs Node.js 24.

```sh
npm ci
npm run dev       # http://localhost:4321
```

Astro sends anonymous usage data from the command line unless told not to. Set
`ASTRO_TELEMETRY_DISABLED=1` in your shell to turn it off (CI does).

## Build

```sh
npm run build     # writes dist/
npm run preview   # serves dist/ locally
```

## Deploy (Vercel)

1. In Vercel, **Add New → Project**, import `mohi2006august/bugraiser-sites`, and keep the
   detected framework (Astro). `vercel.json` sets the install command (`npm ci`), the build, the
   output folder, and the security headers.
2. Leave Vercel Analytics and Speed Insights off: the site promises no trackers.
3. Every push to `main` deploys to production; other branches get preview deployments.

### Moving to a custom domain

1. Add the domain under the Vercel project's **Settings → Domains**.
2. Change `SITE_URL` in [`src/config.ts`](src/config.ts). Canonical and Open Graph URLs come from
   it.
3. `Strict-Transport-Security` in `vercel.json` has no `includeSubDomains`; add it only if every
   subdomain of the new domain serves HTTPS.

## Changing what the page says

- **New BugRaiser release:** change `VERSION` in [`src/config.ts`](src/config.ts). Install
  commands, the Action snippet, and links follow it, and "next release" tags disappear from
  features that shipped in that version.
- **Logo:** [`src/data/logo.mjs`](src/data/logo.mjs) holds the mark as vector outlines, redrawn
  from [`brand/logo-original.png`](brand/logo-original.png). After changing it, run
  `npm run icons` to regenerate the favicons in `public/`.
- **Wordmark:** [`src/data/wordmark.mjs`](src/data/wordmark.mjs) holds the block letters from
  BugRaiser's terminal home screen (`src/shell.rs`).

Every claim on the page must be true of BugRaiser's code today: no invented findings, numbers,
users, or testimonials.

## Security choices

- **Few, pinned dependencies.** One direct dependency (`astro`), exact versions, and a committed
  lockfile. CI installs with `npm ci` and runs `npm audit signatures`. `.npmrc` turns off
  dependency install scripts.
- **No third parties.** No analytics, trackers, external fonts, or CDNs. The page loads only its
  own files.
- **Strict headers.** `vercel.json` sends a Content-Security-Policy that allows only the site's
  own scripts, styles, and images. Astro is configured to emit no inline scripts or styles, so
  the policy needs no `unsafe-inline`.
- **Pinned CI.** The workflow pins every action to a full commit SHA, with read-only permissions.
- **Known advisory:** `npm audit` reports `css-what` (GHSA-4x64-245j-54h4, GHSA-2xp8-p559-r942,
  GHSA-9j36-46c5-8qff) through Astro's `svgo`. It is a build-time dependency, used at most on
  this repository's own SVG files, and nothing from it reaches visitors. It will clear when Astro
  updates `svgo`.

## License

Dual-licensed under either of [Apache License, Version 2.0](LICENSE-APACHE) or
[MIT license](LICENSE-MIT) at your option, like BugRaiser itself.
