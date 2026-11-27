# Verification report

Completed against the production build on 27 November 2026.

- ESLint: passed without warnings.
- TypeScript: passed.
- Next.js production build: passed.
- Python data audit: eight tests passed, covering recorded totals, missing-versus-zero semantics, composite keys, historical totals, ballot reconciliation, register aggregates, private-field exclusion and historical party separation.
- Browser: all ten views checked at 1440px and 768px; no horizontal overflow or browser errors detected.
- Interaction checks: CSV and PNG downloads, missing-data states, language/theme persistence and unavailable 2021 results passed.
- Screenshots: docs/screenshots. Machine-readable results: docs/browser-results.json.

Source limitations remain visible in the application. Passing tests does not certify the completeness or official status of the supplied election records. Two registered-voter denominator discrepancies remain unresolved and require the source owner's review; see reconciliation.md.

No deployment or GitHub push was performed. A clean npm ci on another machine has not been tested: this host's disk limit required local dependency junctions. The portable lockfile is provided for a normal installation.

To repeat browser checks after installing dependencies:

    npx playwright install chromium
    npm run build
    npm start

In another terminal:

    node tests/browser.mjs

The browser test defaults to the local production preview on port 3200. It writes screenshots and its results report under docs.
