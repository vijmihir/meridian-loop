# Shared records

Company IDs retain their original values. Harbour Thread remains harbour-thread. Factory A is kaveri-organic-knits, Factory B is hue-jersey-works and Factory C is coimbatore-knit-house. Existing RFQ and quote IDs carry forward. Companies and products are loaded from PostgreSQL after the migration.

| Tables | Relationship |
| --- | --- |
| meridian_companies, meridian_accounts, meridian_sessions | Company profiles, demo accounts and roles, and expiring session-token digests |
| meridian_facilities, meridian_certificates, meridian_certificate_reviews | Factory sites, scoped certificates and their dated review history |
| meridian_products, meridian_product_evidence | Brand-owned listings and links to specific certificates at specific sites |
| meridian_rfqs, meridian_invitations, meridian_quotes | Brand requests, invited factories and their response or quotation |
| meridian_quote_revisions, meridian_sample_requests | Terms history and sample-request time by quotation |
| meridian_notifications, meridian_outbox, meridian_events | In-app notifications, simulated email history and measured activity |
| meridian_saved_searches, meridian_bookmarks, meridian_drafts, meridian_documents | Account-owned searches, company bookmarks, sourcing drafts and documents |
| meridian_settings, meridian_migrations | Pilot metrics baseline and applied migration versions |

Records use relational identifiers and foreign keys with a JSONB payload for variable fields. PostgreSQL transaction locks serialize application writers. Each command reads the current state under that lock and writes changed rows. A single SQL statement gives each reader a consistent snapshot. The API sends success after commit. Quote updates, sample requests and their notifications commit together.

The first migration creates the tables and indexes. The second copies the original state and seed catalogue in one transaction, then locks the original table against legacy writes. A database with existing target rows causes the initial copy to roll back. The archived legacy JSON is retained for comparison. See [the shared Neon workflow](../shared-neon.md) for access and test environments.
