# Meridian Loop

A shared investor demo for sustainable apparel sourcing. Brands find factories and compare quotations. Factories manage invitations, profiles and site evidence. Shoppers discover products and follow merchant links. An internal review queue demonstrates how a decision changes the evidence across the product.

## Run locally

Use Node.js 22 or newer. The team works directly on `dev`. Follow the [shared development workflow](docs/development-workflow.md), then run `npm ci` and `npm run dev` and open http://localhost:3000.

Set `DATABASE_URL` in the Git-ignored `.env` using the [shared Neon development branch](docs/shared-neon.md). A coordinator applies `npm run db:migrate` once before the team starts the new version. `npm run seed` runs the same idempotent migrations. Shared PostgreSQL has no reset action.

Set `ANTHROPIC_API_KEY` to enable the optional legacy assistant provider. The factory finder uses deterministic extraction with a confirmation form. Demo identities and simulated evidence are intended for fictional records.

## Walkthrough

1. Sign in at `/brand/login` as **Harbour Thread**. Extract and confirm the prefilled 500 organic cotton T-shirt brief. Review three eligible factories, compare them and send one request.
2. In a separate browser profile, sign in at `/factory/login` as **Kaveri Organic Knits**. Accept the request and send the prefilled **US$7.60** quotation. For a second live price, sign in as **Hue Jersey Works** in another browser profile and quote.
3. Return to the brand comparison and request a sample. It appears on the factory invitation.
4. Sign in at `/staff/login` as the demo team. Approve, request changes to or reject the pending dye-house assessment. Visit the factory certificate page, refresh a match and open **Harbour Crew** in `/shop` to see the same evidence.
5. Open the **Shop** tab on the landing page, then **Harbour Crew**. “Organic” stays hidden until the dye-house paper is approved in step 4. Use **Try it on**, switch between **Me** and **My business**, then use **Buy on brand’s site** to follow the product referral. The fictional Harbour Thread walkthrough opens a labelled merchant preview. An HTTPS merchant URL can be saved through the brand-owned product API.

The original marketplace at `/app.html` retains its assistant, map, directories, inbox, legacy quotes, document upload, multilingual WhatsApp simulator and metrics. Its bookmarks and hash routes still work.

## Quality checks

- `npm test` runs the marketplace regressions and a two-process concurrency check.
- `npm run eval` runs the 50 legacy search briefs.
- `npm run lint` and `npm run typecheck` validate the source.
- `npm run build` compiles the production application.
- `npx playwright install chromium` installs the browser for `npm run test:e2e` after the build.

To run the concurrency check against PostgreSQL, set `MERIDIAN_TEST_DATABASE_URL` to a **disposable** database and run `node tests/concurrency.mjs`. The check creates records and restarts both app processes. Browser tests use an isolated file by default. Set the test database URL to run two browser-test servers against migrated PostgreSQL.

Render and Vercel build the same Next.js app. Each instance uses its configured PostgreSQL database. The legacy Neon migration retains existing data and IDs and keeps the original JSON row as a read-only archive.

See [CLAUDE.md](CLAUDE.md), [development rules](docs/development-rules.md), [architecture](docs/architecture/overview.md) and [API contracts](docs/api-contracts/README.md).
