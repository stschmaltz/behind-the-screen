---
name: encounter-release-qa
description: Verify Encounter Manager changes before merge and after Vercel promotion. Use for QA, incident recovery, production smoke tests, dependency updates, and releases including changes outside combat.
---

# Encounter release QA

Start with a returning DM opening a saved fight. Expand Completed Encounters and click a previous fight as well as one in Ready Encounters. A homepage, demo, fresh encounter, green build or sign-in redirect alone cannot establish that this works.

## Before merge

1. Record the candidate SHA and inspect the full diff, lockfile, server imports and affected routes. For a bug, reproduce the failure on the previous revision and add a regression check. For a live outage, prioritize recovery and keep unrelated changes separate.
2. Read docs/testing.md. Use disposable local MongoDB, a test DB name and dedicated sessions. Check the effective environment before building. Leave E2E_BASE_URL and E2E_ALLOW_ANY_DB unset. Never use production data for write tests.
3. Run type check, lint without fixes, Jest and a fresh npm run build on the candidate. Require the postbuild check of the emitted encounter handler. Exclude generated PWA and sitemap changes from commits.
4. Set E2E_PRODUCTION=1 and run npm run test:e2e locally. Require the list click, successful Next JSON, full reload, correct roster and usable controls at 375 and 1280 px. Check an active fight, turn order, HP changes and persistence after reload. Verify account isolation. Treat unexpected 5xx, uncaught errors, blank states or lost progress as failures.
5. Exercise changed functionality beyond the suite. For rendering changes open a monster with spell traits and check its popover. For schema changes seed a representative older record without new fields. Check narrow screens for clipping, controls covered by overlays and inaccessible actions.
6. Check the preview matches the reviewed SHA. Exercise the affected route and inspect errors. Record access limitations separately. Review the final diff, Copilot feedback and required checks again after fixes.

## After deployment

1. Match the merged SHA's Vercel deployment ID to the production domain. Run npm run smoke:encounter -- https://www.encountermanager.com against the live alias. Require both HTML and current-build navigation JSON to return 200 with the expected ID.
2. With an authorized signed-in session, open an existing encounter from the list and reload. Verify the expected roster and combat state without editing it. For an incident repeat the reported URL and action. Check a fresh browser and an existing tab after the service worker updates. If signed out, report authenticated coverage as unverified.
3. Inspect deployment logs since promotion for new errors. If a core check fails, alert the user immediately, pause other releases and identify a known-good rollback or verified fix. Recheck the live alias after recovery.
4. Report the revision, environment, actual results and any gaps. Distinguish local fixture coverage from live verification. Keep user IDs, campaign contents, session data and secrets out of artifacts.
