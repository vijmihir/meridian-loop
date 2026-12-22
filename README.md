# Meridian Loop

A shared investor demo for sustainable apparel sourcing. Brands find factories and compare quotations. Factories manage invitations, profiles and site evidence. Shoppers discover products and follow merchant links. An internal review queue demonstrates how a decision changes the evidence across the product.

## Run locally

Use Node.js 22 or newer. Run `npm ci` then `npm run dev` and open http://localhost:3000.

To use PostgreSQL, set `DATABASE_URL` in the Git-ignored `.env`. The first request initializes an empty store with sample records. The fallback is `data/state.json`; set `MERIDIAN_STATE` for an isolated file fixture. `npm run seed` replaces the configured demo state, including live demo activity. Use it only on a dedicated demo store.

Set the same `MERIDIAN_SECRET` across hosted instances. Set `ANTHROPIC_API_KEY` to enable the optional legacy assistant provider. The factory finder uses deterministic extraction with a confirmation form. Demo identities and simulated evidence are intended for fictional records.

## Walkthrough

1. Sign in at `/brand/login` as **Harbour Thread**. Extract and confirm the prefilled 500 organic cotton T-shirt brief. Review three eligible factories, compare them and send one request.
2. In a separate browser profile, sign in at `/factory/login` as **Kaveri Organic Knits**. Accept the request and send the prefilled **US$7.60** quotation. For a second live price, sign in as **Hue Jersey Works** in another browser profile and quote.
3. Return to the brand comparison and request a sample. It appears on the factory invitation.
4. Sign in at `/staff/login` as the demo team. Approve, request changes to or reject the pending dye-house assessment. Visit the factory certificate page, refresh a match and open **Harbour Crew** in `/shop` to see the same evidence.
5. Use **Buy on brand’s site** to follow the product referral. The fictional Harbour Thread walkthrough opens a labelled merchant preview. An HTTPS merchant URL can be saved through the brand-owned product API.

The original marketplace at `/app.html` retains its assistant, map, directories, inbox, legacy quotes, document upload, multilingual WhatsApp simulator and metrics. Its bookmarks and hash routes still work.

## Quality checks

- `npm test` runs the marketplace regressions and a two-process concurrency check.
- `npm run eval` runs the 50 legacy search briefs.
- `npm run lint` and `npm run typecheck` validate the source.
- `npm run build` compiles the production application.
- `npx playwright install chromium` installs the browser for `npm run test:e2e` after the build.

To run the concurrency check against PostgreSQL, set `MERIDIAN_TEST_DATABASE_URL` to a **disposable** database and run `node tests/concurrency.mjs`. This check resets its fixture. Browser tests always select an isolated file.

Render and Vercel build the same Next.js app. Set `DATABASE_URL` to a dedicated PostgreSQL demo database for persistence across instances and deployments. Existing stores from the original Express app retain their data and IDs.

See [CLAUDE.md](CLAUDE.md), [development rules](docs/development-rules.md), [architecture](docs/architecture/overview.md) and [API contracts](docs/api-contracts/README.md).
