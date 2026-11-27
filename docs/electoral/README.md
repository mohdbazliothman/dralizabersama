# Electoral analysis integration

Public route: /analisaprn2026. All ten analytical views use this prefix.

Components: components/electoral. Scoped CSS: app/analisaprn2026/electoral.css.
Only sanitized aggregate JSON from data/electoral is bundled. Never copy source voter workbooks into this repository.

The dashboard is retrospective research, with missing results and unverified reported totals labelled. It is noindex. No new environment variables are required. Deploy through the existing Next.js/Vercel project.

Preprocessing stays in the separate bukit-katil-intelligence workspace. After a reviewed regeneration, copy its aggregate JSON, dictionary, inventory and reconciliation JSON into data/electoral. Run lint and production build before publishing.

## Verification

Integrated production build and lint passed. All ten prefixed routes passed browser checks at 1440px and 768px, including filters, missing-data states, CSV/PNG exports and language/theme persistence.

Run `node tests/electoral-browser.mjs` against a production server on port 3300. Screenshots and results go to the ignored `test-results/electoral` directory.
