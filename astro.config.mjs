// @ts-check
import { defineConfig } from "astro/config";
import { SITE_URL } from "./src/config.ts";

export default defineConfig({
  site: SITE_URL,
  // Every script and stylesheet is a separate file, so the Content-Security-Policy
  // in vercel.json can allow 'self' only, with no inline code.
  build: { inlineStylesheets: "never" },
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
