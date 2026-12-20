/**
 * Every fact that changes between releases or deployments lives here.
 */

/** The BugRaiser release that install commands and the Action snippet point at. */
export const VERSION = "0.2.0";
export const TAG = `v${VERSION}`;

/** Where this site is served. Canonical and Open Graph URLs are built from it. */
export const SITE_URL = "https://bugraiser-sites.vercel.app";

export const REPO = "mohi2006august/BugRaiser";
export const REPO_URL = `https://github.com/${REPO}`;
export const RELEASES_URL = `${REPO_URL}/releases`;
export const RELEASE_URL = `${RELEASES_URL}/tag/${TAG}`;
export const DOWNLOAD_URL = `${RELEASES_URL}/download/${TAG}`;
export const SECURITY_URL = `${REPO_URL}/blob/main/SECURITY.md`;
export const DOCS_URL = "https://mohi2006august.github.io/BugRaiser/";
export const IMAGE = "ghcr.io/mohi2006august/bugraiser";
export const SITE_REPO_URL = "https://github.com/mohi2006august/bugraiser-sites";

export const TITLE = "BugRaiser: find, verify, and responsibly report vulnerabilities";
export const DESCRIPTION =
  "An open-source Rust command-line tool that finds vulnerabilities and bugs, helps you verify them, and drafts reports to the right private channel. Nothing is reported without a human decision.";

function parts(version: string): number[] {
  return version.split(".").map(Number);
}

/**
 * True when a feature first ships in a release newer than VERSION: it is on
 * main but not in the release the install commands point at.
 */
export function unreleased(since: string): boolean {
  const [a, b] = [parts(since), parts(VERSION)];
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return false;
}
