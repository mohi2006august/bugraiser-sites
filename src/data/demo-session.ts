/**
 * A real BugRaiser session, replayed by src/components/Terminal.astro.
 *
 * Recorded on Windows 11 in a 120-column terminal (the plan asked for 80; the terminal panel
 * used was 120 wide, so the findings table is sized to 120), from BugRaiser main at commit
 * 3304ff8, on 2026-12-20, with a throwaway database. Trailing spaces removed; no other edits.
 * No path substitutions were needed: the demo ran in a neutral folder.
 *
 * The answers to `bugraiser review` (a, y, q) were piped in from a script, because the
 * recording tool could not type into a running program; BugRaiser's output is the same either
 * way, and the answers are shown here as typed, each followed by Enter. A first `review` was
 * interrupted with Ctrl-C at its first prompt, before any answer, and changed nothing.
 *
 * Between the report and raise commands, the draft's bracketed sections were filled in by hand
 * from `findings show` and the advisory. The raise command ran without --confirm: a dry run.
 */
export const RECORDED = {
  commit: "3304ff8",
  date: "2026-12-20",
  project: "a requirements.txt that pins requests==2.19.1",
};

/** What BugRaiser printed, or what was typed at a prompt (without the Enter). */
export type Chunk = { text: string } | { input: string };

export interface Step {
  command: string;
  output: Chunk[];
}

export const SESSION: Step[] = [
  {
    command: "bugraiser scan repo .",
    output: [
      { text: "Found 1 lockfiles listing 1 packages.\nOSV: 5 vulnerable dependency findings.\nSecret patterns: 0 matches.\nStored 5 new findings for review; skipped 0 already stored and 0 below --min-confidence.\n" },
    ],
  },
  {
    command: "bugraiser findings list",
    output: [
      { text: "╭──────────┬──────────────┬──────────┬──────┬─────────────────────────────────────────────────────┬────────────────────╮\n│ ID       │ STATUS       │ SEVERITY │ CONF │ TITLE                                               │ TARGET             │\n├──────────┼──────────────┼──────────┼──────┼─────────────────────────────────────────────────────┼────────────────────┤\n│ 3027e35d │ needs-review │ medium   │ 0.90 │ Requests has Insecure Temp File Reuse in its extra… │ .\\requirements.txt │\n│ 5a0d0893 │ needs-review │ high     │ 0.90 │ Insufficiently Protected Credentials in Requests (… │ .\\requirements.txt │\n│ b79073a6 │ needs-review │ medium   │ 0.90 │ Requests vulnerable to .netrc credentials leak via… │ .\\requirements.txt │\n│ ce28f6f4 │ needs-review │ medium   │ 0.90 │ Requests `Session` object does not verify requests… │ .\\requirements.txt │\n│ e66e3539 │ needs-review │ medium   │ 0.90 │ Unintended leak of Proxy-Authorization header in r… │ .\\requirements.txt │\n╰──────────┴──────────────┴──────────┴──────┴─────────────────────────────────────────────────────┴────────────────────╯\n" },
    ],
  },
  {
    command: "bugraiser review",
    output: [
      { text: "\nFinding 1 of 5 that need review\nID: 3027e35d-2e3b-49c3-a77e-1d33fb6b7054\nTitle: Requests has Insecure Temp File Reuse in its extract_zipped_paths() utility function (requests@2.19.1)\nStatus: needs-review\nKind: vulnerability\nTarget: .\\requirements.txt\nScanner: osv\nComponent: PyPI:requests@2.19.1\nSeverity: medium\nCVSS: 4.4 CVSS:3.1/AV:L/AC:H/PR:L/UI:R/S:U/C:N/I:H/A:N\nConfidence: 0.90\nReferences: CVE-2026-25645, GHSA-gc5v-m9x4-r6x2, PYSEC-2026-2275\nDetails:\n  ### Impact\n  The `requests.utils.extract_zipped_paths()` utility function uses a predictable filename when extracting files from zip archives into the system temporary directory. If the target file already exists, it is reused without validation. A local attacker with write access to the temp directory could pre-create a malicious file that would be loaded in place of the legitimate one.\n\n  ### Affected usages\n  **Standard usage of the Requests library is not affected by this vulnerability.** Only applications that call `extract_zipped_paths()` directly are impacted.\n\n  ### Remediation\n  Upgrade to at least Requests 2.33.0, where the library now extracts files to a non-deterministic location.\n\n  If developers are unable to upgrade, they can set `TMPDIR` in their environment to a directory with restricted write access.\n\n  Fixed versions: 2.33.0\n  Advisory: https://osv.dev/vulnerability/GHSA-gc5v-m9x4-r6x2\n[a]pprove [r]eject [d]uplicate [f]alse positive [n]ext [p]revious [q]uit > " },
      { input: "a" },
      { text: "\nMark \"Requests has Insecure Temp File Reuse in its extract_zipped_paths() utility function (requests@2.19.1)\" as approved? [y/N] > " },
      { input: "y" },
      { text: "\n3027e35d-2e3b-49c3-a77e-1d33fb6b7054 marked approved.\n\nFinding 1 of 4 that need review\nID: 5a0d0893-f815-4f83-903c-63e97df5baa8\nTitle: Insufficiently Protected Credentials in Requests (requests@2.19.1)\nStatus: needs-review\nKind: vulnerability\nTarget: .\\requirements.txt\nScanner: osv\nComponent: PyPI:requests@2.19.1\nSeverity: high\nCVSS: 7.5 CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:N\nConfidence: 0.90\nReferences: CVE-2018-18074, GHSA-x84v-xcm2-53pg, PYSEC-2018-28\nDetails:\n  The Requests package through 2.19.1 before 2018-09-14 for Python sends an HTTP Authorization header to an http URI upon receiving a same-hostname https-to-http redirect, which makes it easier for remote attackers to discover credentials by sniffing the network.\n\n  Fixed versions: 2.20.0\n  Advisory: https://osv.dev/vulnerability/GHSA-x84v-xcm2-53pg\n[a]pprove [r]eject [d]uplicate [f]alse positive [n]ext [p]revious [q]uit > " },
      { input: "q" },
      { text: "\nReviewed 1; 4 left in this session.\n" },
    ],
  },
  {
    command: "bugraiser findings report 3027e35d security --output draft.md",
    output: [
      { text: "Wrote an unsent report draft to draft.md.\n" },
    ],
  },
  {
    command: "bugraiser disclosure raise 3027e35d --channel email --report draft.md --to security@example.com --output report.eml",
    output: [
      { text: "Dry run: nothing was sent.\nChannel: Email\nDestination: security@example.com\n\n# Private vulnerability report draft\n\n\n**Subject:** `[Security] Requests has Insecure Temp File Reuse in its extract\\_zipped\\_paths\\(\\) utility function \\(requests@2\\.19\\.1\\)`\n\nHello security team,\n\n## Summary\n\nRequests has Insecure Temp File Reuse in its extract\\_zipped\\_paths\\(\\) utility function \\(requests@2\\.19\\.1\\)\n\n## Affected target and component\n\n- Target: \\.\\\\requirements\\.txt\n- Component: PyPI:requests@2\\.19\\.1\n- Finding status: approved\n\n## Severity assessment\n\nmedium\n\n- CVSS: 4.4 (`CVSS:3\\.1/AV:L/AC:H/PR:L/UI:R/S:U/C:N/I:H/A:N`)\n- References: CVE\\-2026\\-25645, GHSA\\-gc5v\\-m9x4\\-r6x2, PYSEC\\-2026\\-2275\n\n## Scanner details\n\n\\#\\#\\# Impact The \\`requests\\.utils\\.extract\\_zipped\\_paths\\(\\)\\` utility function uses a predictable filename when extracting files from zip archives into the system temporary directory\\. If the target file already exists, it is reused without validation\\. A local attacker with write access to the temp directory could pre\\-create a malicious file that would be loaded in place of the legitimate one\\.  \\#\\#\\# Affected usages \\*\\*Standard usage of the Requests library is not affected by this vulnerability\\.\\*\\* Only applications that call \\`extract\\_zipped\\_paths\\(\\)\\` directly are impacted\\.  \\#\\#\\# Remediation Upgrade to at least Requests 2\\.33\\.0, where the library now extracts files to a non\\-deterministic location\\.  If developers are unable to upgrade, they can set \\`TMPDIR\\` in their environment to a directory with restricted write access\\.  Fixed versions: 2\\.33\\.0 Advisory: https://osv\\.dev/vulnerability/GHSA\\-gc5v\\-m9x4\\-r6x2\n\n## Technical details and reproduction\n\nThe project's requirements.txt pins requests 2.19.1, which advisory GHSA-gc5v-m9x4-r6x2 (CVE-2026-25645) covers. According to the advisory, `extract_zipped_paths()` extracts files from zip archives to a predictable name in the system temporary directory and reuses a file that already exists there without validation. No reproduction was attempted.\n\n## Impact\n\nAccording to the advisory, a local attacker with write access to the temporary directory could pre-create a file that is loaded in place of the legitimate one. Standard use of Requests is not affected; only applications that call `extract_zipped_paths()` directly are.\n\n## Suggested fix\n\nUpgrade requests to 2.33.0 or later, as the advisory says. Until then, set `TMPDIR` to a directory with restricted write access.\n\n## Disclosure and credit\n\nThe advisory is already public, so no embargo is needed. No credit requested.\n\nRe-run with --confirm to send exactly this report.\n" },
    ],
  },
];
