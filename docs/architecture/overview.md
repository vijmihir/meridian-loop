# Architecture
One Next.js App Router frontend serves public, brand, factory, shop and staff layouts. The original React marketplace remains reachable from /app.html for hash bookmarks, notifications and assistant conversations. The Express application keeps its /api routes and signed session cookie behind a Next Pages API adapter. The adapter preserves the native request/response stream used by chat. Server-side business logic is independent of presentation.

The repository began at a9a4864 with Vite, React, Express, 53 factories, 28 brands, Postgres/file state, 30 backend checks and 50 retrieval evaluation briefs. Keep directory, chat, quotes, profile editing, multilingual WhatsApp demo, metrics and certificate history accessible. Vercel and Render run Next. Hosted multi-instance use requires DATABASE_URL and the same MERIDIAN_SECRET across instances.

Use shared/sourcing.js for extraction and eligibility, server/store.js for canonical entity access and server/persist.js for storage. No portal writes directly to a database. The demo uses the existing document schema with serialized transactions. External checkout is the merchant's responsibility.
