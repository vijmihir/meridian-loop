# Local development and delivery

## Shared Git branch

Adnan, Mihir and Paritosh all pull, commit and push directly on `dev`. Use `main` for stable releases. Individual work belongs on `dev`.

1. Read [CLAUDE.md](../CLAUDE.md) and check `git status --short --branch`. Review the relevant API contracts and the other portal owners before editing. If your workspace has edits, preserve them before switching or pulling.
2. If another developer may be editing `dev`, coordinate with them before pulling, committing or pushing. Agree on the order for overlapping changes and check the current remote tip. Pull with `git pull --ff-only origin dev`. When the fast-forward check fails, preserve both histories and agree on how to integrate them.
3. Keep each commit focused. Run `npm test`, `npm run eval`, `npm run lint`, `npm run typecheck`, `npm run build` and `npm run test:e2e` before publishing. Install Chromium with `npx playwright install chromium` when needed. Use fixtures isolated from the shared database.
4. Push normally with `git push origin dev`. If Git rejects the push because `dev` advanced, coordinate with the teammate who pushed and integrate their work. Never force-push or reset `dev`.

Automatic Vercel deployment is disabled for `dev`. Release and deployment decisions belong to the stable release workflow.

## Run locally

Use Node.js 22 or later. On a clean checkout, coordinate with teammates as needed, then run:

```sh
git switch dev
git pull --ff-only origin dev
npm ci
npm run dev
```

If pages keep reloading after a pull that changes the page shells, stop the server, delete `.next` and start it again.

All three developers use the [team’s Neon branch](shared-neon.md) through the Git-ignored `.env`. One developer coordinates each versioned migration. Use an explicit `MERIDIAN_STATE` path for isolated file tests. `ANTHROPIC_API_KEY` is optional for the legacy assistant.
