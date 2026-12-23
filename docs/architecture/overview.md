# Architecture
One Next.js App Router frontend serves public, brand, factory, shop and staff layouts. The original React marketplace remains reachable from /app.html for hash bookmarks, notifications and assistant conversations. The Express application keeps its /api routes behind a Next Pages API adapter. Its session cookie resolves to an expiring account session in PostgreSQL. The adapter preserves the native request/response stream used by chat.

There are two page shells, and neither loads the other's styles. Going between them loads a new page.

- **Public site** (`features/site/root.tsx`): the landing page, /brands, /factories, /merchant-demo and /shop. It keeps the look of the live site. The kit in `public/kit` is served as it is and never edited; colours and type sit in `features/site/site.css`, shop styles in `features/shop/shop.css`. All of these pages share one header and one footer.
- **Portals** (`components/portal-root.tsx`): brand, factory, staff and /app.html, on `app/globals.css` and `client/src/tokens.css`. /app.html also loads `app/app.html/live.css`, which gives the marketplace the live site's colours without changing the shared tokens. Brand and Factory are built on the [shared workspace desk](workspace-desk.md) in `components/desk.*`.

The figures on the landing page are counted from the seed records in `features/site/figures.ts`.

The repository began at a9a4864 with Vite, React, Express, 53 factories, 28 brands, Postgres/file state, 30 backend checks and 50 retrieval evaluation briefs. Keep directory, chat, quotes, profile editing, multilingual WhatsApp demo, metrics and certificate history accessible. Every app process uses the shared PostgreSQL DATABASE_URL.

Use shared/sourcing.js for extraction and eligibility, server/store.js for canonical entity access and server/database for relational storage. Portals use role-checked API routes. External checkout is the merchant’s responsibility.
