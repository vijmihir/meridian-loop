# Architecture
One Next.js App Router frontend serves public, brand, factory, shop and staff layouts. The original React marketplace remains reachable from /app.html for hash bookmarks, notifications and assistant conversations. The Express application keeps its /api routes behind a Next Pages API adapter. Its session cookie resolves to an expiring account session in PostgreSQL. The adapter preserves the native request/response stream used by chat.

The repository began at a9a4864 with Vite, React, Express, 53 factories, 28 brands, Postgres/file state, 30 backend checks and 50 retrieval evaluation briefs. Keep directory, chat, quotes, profile editing, multilingual WhatsApp demo, metrics and certificate history accessible. Every app process uses the shared PostgreSQL DATABASE_URL.

Use shared/sourcing.js for extraction and eligibility, server/store.js for canonical entity access and server/database for relational storage. Portals use role-checked API routes. External checkout is the merchant’s responsibility.
