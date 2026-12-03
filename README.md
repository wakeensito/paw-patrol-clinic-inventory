# Paw Patrol · Clinic Inventory

FIU Capstone I prototype for the December 11, 2026 showcase. An office manager can inspect 28 fictional clinic supplies, record deliveries and consumption, export reorder needs, and review a transaction history. The demo is designed to run in under five minutes.

- Repository: https://github.com/wakeensito/paw-patrol-clinic-inventory (private)
- Website: https://wakeensito.github.io/paw-patrol-clinic-inventory/
- Deployment verified on December 2, 2026: GitHub Actions deployed successfully; all four hosted Chromium browser tests passed in fresh isolated contexts. Lint, type checking, 19 unit tests and production build also pass.

![Inventory overview](docs/screenshots/dashboard.png)
![Searchable inventory](docs/screenshots/inventory.png)

## Stack and structure

React, TypeScript, Vite, Tailwind CSS, Lucide React; localStorage persistence; Vitest and Playwright tests; ESLint; GitHub Actions and GitHub Pages. Hash navigation supports direct links such as `#/reorder` on static hosting. Palette: soft beige `#E7DBC5`, Polar Snow `#FDFEFD`, and Hunter Green `#023933`. No remote fonts or external application services are required at runtime.

`src/domain.ts` owns seed data, stock validation, reorder calculation, serialization and simulated permissions. `src/App.tsx` contains screens and user interactions. `tests/` verifies domain behavior; `e2e/` verifies the browser showcase, permissions, filters, storage failures and responsive layouts. `DESIGN.md` records visual tokens.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite (including `/paw-patrol-clinic-inventory/`). For a production build:

```sh
npm run build
npm run preview
```

`VITE_BASE_PATH` can override the default `/paw-patrol-clinic-inventory/` when hosting under another repository or domain. The app uses hash routes and needs no server rewrites.

## Demo accounts

Choose an account on the sign-in screen. No passwords or real accounts are used. Sign out with the icon beside the current user's name to switch roles. Refresh returns to demo sign-in while preserving inventory.

| Account     | Role             | Simulated permissions                                                     |
| ----------- | ---------------- | ------------------------------------------------------------------------- |
| Alex Morgan | Office Manager   | View inventory and activity, record stock, export reorder CSV, reset demo |
| Jordan Lee  | Clinic Staff     | Read-only inventory, reorder needs and activity                           |
| Taylor Chen | IT Administrator | Read-only inventory and activity, reset demo; no stock edits or export    |

## Showcase and reset

See [the five-minute demo script](docs/DEMO_SCRIPT.md). Nitrile gloves start at **35 boxes**, with a threshold of **25** and target stock of **100**. Consume **10**: stock becomes 25 and appears on Reorder list with a suggested order of 75. Export CSV, then receive **50**: stock becomes 75 and leaves the reorder list. Both changes appear in Activity log.

To repeat, sign in as Office Manager or IT Administrator, open **Demo settings → Reset demo data → Restore sample data**. This restores all supplies and the two original sample transactions in this browser. Reset is destructive to local demo edits and requires confirmation.

## Validation

```sh
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

Browser tests use a clean isolated context for each test. To verify the hosted deployment from a fresh context:

```sh
E2E_BASE_URL=https://wakeensito.github.io/paw-patrol-clinic-inventory/ npm run test:e2e
```

Tests cover 35 → 25 → 75, CSV file content, reorder transitions, immutable updates, permission guards, nonnegative and integer validation, corrupt/unavailable storage, persistence, reset, search/combined filters and mobile page overflow. Browser screenshots are generated in `docs/screenshots/`.

## CI and GitHub Pages

`.github/workflows/ci.yml` runs lint, typecheck, unit tests, production build and Chromium tests for pushes and pull requests. Only successful main-branch checks publish the build using the GitHub Pages artifact and deployment actions. Pages is configured to use **GitHub Actions** as its build source. The repository remains private; the demonstration website is public. No repository visibility change is required for the current account's Pages configuration.

If forking, configure Pages → Source → GitHub Actions, allow the `github-pages` environment, and adjust `VITE_BASE_PATH` when changing the repository name. GitHub Pages for a private repository requires an eligible GitHub plan. Do not make the repository public without the owner's authorization.

## Prototype limitations and Capstone II

- **Authentication and permissions are simulated client-side, not production security controls.** There is no identity verification, server authorization or password management. Anyone with browser tools can alter code or data.
- **localStorage is prototype persistence.** Data is local to one browser/profile/device and is not encrypted, shared, backed up or synchronized. Clearing site data removes inventory history. Avoid editing the same workspace concurrently in multiple tabs; last save wins. Incognito data is temporary.
- Only fictional clinic data is included. Do not enter patient, personal, regulated or real clinical information. The public demonstration page includes no secrets.
- Timestamps use the device clock and local time zone. Sample activity uses fixed illustrative dates. History is editable in browser tools and is not a tamper-proof audit trail.
- Units are explicit (boxes, packs, bottles, rolls, units); the app does not convert packaging or count individual gloves inside a box. All quantities must be positive whole numbers. Stock is capped at 1,000,000 per item.
- Suggested reorder quantity is `target stock − on hand`; an item is flagged at or below its threshold, including zero. CSV is a planning aid; no supplier integration or purchase order is sent.
- No supply catalog editing, expiration/lot tracking, billing, multi-clinic support, patient records or real security claims. Storage errors are shown and failed writes do not commit inventory updates.
- Capstone II: evaluate Amazon Cognito for real identity, API Gateway/Lambda for server-enforced operations and permissions, DynamoDB for shared persistence, and CloudWatch/append-only events for operational monitoring and auditable stock changes. Add concurrency control, backup/recovery, access review and deployment security before real use. AWS is not provisioned in this MVP.
