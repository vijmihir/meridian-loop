# Shared Neon development data

| Setting | Value |
| --- | --- |
| Neon organization | org-spring-moon-30170200 |
| Project | rough-water-78784316 |
| Development branch | br-hidden-term-bi6uekmh |
| Application | One Next.js app with the Brand, Factory, Shopper and Staff routes |

## Connect locally

Adnan, Mihir and Paritosh all work directly on the shared Git branch `dev`. Follow the [development workflow](development-workflow.md) and coordinate before pulling, committing or pushing when teammates may be editing the branch.

Each developer signs in to Neon with their assigned organization access and selects the development branch above in **Connect**. Save the branch's PostgreSQL connection string as `DATABASE_URL` in the Git-ignored `.env` at the repository root. Use the existing database shown in Neon. Keep the connection string out of Git, client-side variables, logs and chat. Each developer can run their own Next.js process against the same branch.

```powershell
git switch dev
git pull --ff-only origin dev
npm.cmd ci
npm.cmd run dev
```

- **Adnan** signs in at /brand/login as Harbour Thread and works with sourcing drafts, RFQs, quote comparison and samples.
- **Paritosh** signs in at /factory/login as Kaveri Organic Knits and works with factory profiles, certificates and invitations.
- **Mihir** visits /shop/products/harbour-crew and sees Harbour Thread's listing and the factory's current scoped evidence.
- **Staff** signs in at /staff/login as the demo team. Review decisions are stored and read by the factory, matching and shop views.

Use separate browser profiles when demonstrating different roles on one machine. Existing signed cookies from the previous version require signing in once again. Accounts are demo identities for trusted collaborators. Real supplier records require a production identity provider and an authenticated ownership model.

## Coordinate migrations

The legacy `meridian_state` row is retained as an archive. New application processes read the relational tables. Complete the migration while team writers are stopped, then start processes on the new code. The database rejects legacy writes after cutover, so an older checkout needs an update before it can write again.

One developer coordinates each schema change. Add a versioned SQL file under `server/database/migrations` and register its version in `server/database/migrate.js`. First verify against a disposable database, then check the shared branch with a rollback-only run. After coordinating the team cutover, apply the migration once. A repeated command skips applied versions.

```powershell
npm.cmd run db:migrate -- --dry-run
npm.cmd run db:migrate
```

`npm run seed` is an alias for the non-destructive initialization. It creates the catalogue and initial demo activity once, or imports the existing PostgreSQL legacy row on first migration. Changes to fixtures after initialization belong in a versioned data migration. The API reset action is restricted to explicit file fixtures. Avoid sharing raw backups outside approved team access. If another developer has old local JSON data, preserve that file and reconcile its record IDs with the shared branch before importing anything.

## Test with isolated data

The default unit, API and browser tests use isolated file fixtures. For PostgreSQL tests, use a disposable local PostgreSQL database or a separate Neon test branch, set `MERIDIAN_TEST_DATABASE_URL` to that target, then run `node tests/concurrency.mjs`. Apply the schema to the test target before running `npm run test:e2e` with the same test variable. The browser runner starts two app processes against it. `node tests/postgres-import.mjs` needs an **empty** disposable database because it creates a legacy fixture and exercises the first migration. Those tests create and update demo records.

The signed-in legacy shortlist, saved searches, account language and confirmed sourcing draft are stored centrally. A legacy draft can be imported from the account's previous browser session when its shared draft slot is empty. Anonymous chat history, its guest shortlist, unconfirmed form input and the browser's metrics identifier stay in the browser. A listing form can remember a language locally before sign-in. The browser holds a session cookie, and PostgreSQL holds the token digest, owning account and expiry. Static editorial photos and migration seed sources live in the repository.
