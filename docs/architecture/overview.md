# Architecture
One Next.js App Router frontend serves public, brand, factory, shop and staff layouts. The original React marketplace remains reachable from /app.html for hash bookmarks, notifications and assistant conversations. The Express application keeps its /api routes behind a Next Pages API adapter. Its session cookie resolves to an expiring account session in PostgreSQL. The adapter preserves the native request/response stream used by chat.

There are three page shells. Going between them loads a new page. The two public ones share one look, and the portals have their own.

- **Homepage** (`features/home/root.tsx`): `/`. Its `home.css` holds the public look: colours, type, buttons, links, header and footer.
- **Shop, directories and assistant** (`features/site/root.tsx`): /shop, /brands, /factories, /merchant-demo and /app.html. They load the homepage's fonts and `home.css`, and add `features/shop/shop.css` for fields, pills, rows and tables. /app.html also loads `client/src/styles.css` for the conversation, map, profiles, quotes and account. The header (`features/home/nav.tsx`) and the footer (`features/site/footer.tsx`) are the same on every public page, so check the homepage, the shop and /app.html after changing either one or `home.css`, and /app.html after changing `shop.css`.
- **Portals** (`components/portal-root.tsx`): brand, factory and staff, on `app/globals.css` and `client/src/tokens.css`. Brand and Factory are built on the [shared workspace desk](workspace-desk.md) in `components/desk.*`.

The figures on the homepage are counted from the seed records in `features/site/figures.ts`. No page loads the earlier landing page any more: `landing.tsx`, `header.tsx`, `kit.tsx`, `parts.tsx` and `site.css` in `features/site`, and the kit in `public/kit`.

The repository began at a9a4864 with Vite, React, Express, 53 factories, 28 brands, Postgres/file state, 30 backend checks and 50 retrieval evaluation briefs. Keep directory, chat, quotes, profile editing, multilingual WhatsApp demo, metrics and certificate history accessible. Every app process uses the shared PostgreSQL DATABASE_URL.

Use shared/sourcing.js for extraction and eligibility, server/store.js for canonical entity access and server/database for relational storage. Portals use role-checked API routes. External checkout is the merchant’s responsibility.
