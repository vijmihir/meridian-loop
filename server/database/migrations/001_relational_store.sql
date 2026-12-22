-- Relational records with flexible payloads for existing API contracts.

CREATE TABLE meridian_companies (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  kind text GENERATED ALWAYS AS (data->>'kind') STORED NOT NULL CHECK (kind IN ('brand','maker')), UNIQUE (id, kind)
);

CREATE TABLE meridian_accounts (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  role text GENERATED ALWAYS AS (data->>'role') STORED NOT NULL CHECK (role IN ('brand','maker','team')),
  company_id text GENERATED ALWAYS AS (data->>'companyId') STORED,
  CHECK ((role = 'team' AND company_id IS NULL) OR (role <> 'team' AND company_id = id AND company_id IS NOT NULL)),
  FOREIGN KEY (company_id, role) REFERENCES meridian_companies(id, kind)
);

CREATE TABLE meridian_sessions (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  account_id text GENERATED ALWAYS AS (data->>'accountId') STORED NOT NULL REFERENCES meridian_accounts(id)
);

CREATE TABLE meridian_facilities (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  factory_id text GENERATED ALWAYS AS (data->>'factoryId') STORED NOT NULL REFERENCES meridian_companies(id),
  site_id text GENERATED ALWAYS AS (data->>'id') STORED NOT NULL, UNIQUE (factory_id, site_id)
);

CREATE TABLE meridian_certificates (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  factory_id text GENERATED ALWAYS AS (data->>'factoryId') STORED NOT NULL REFERENCES meridian_companies(id),
  site_id text GENERATED ALWAYS AS (data->>'siteId') STORED,
  FOREIGN KEY (factory_id, site_id) REFERENCES meridian_facilities(factory_id, site_id)
);

CREATE TABLE meridian_certificate_reviews (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  certificate_id text GENERATED ALWAYS AS (data->>'certificateId') STORED NOT NULL REFERENCES meridian_certificates(id)
);

CREATE TABLE meridian_products (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  brand_id text GENERATED ALWAYS AS (data->>'brandId') STORED NOT NULL REFERENCES meridian_companies(id)
);

CREATE TABLE meridian_product_evidence (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  product_id text GENERATED ALWAYS AS (data->>'productId') STORED NOT NULL REFERENCES meridian_products(id),
  certificate_id text GENERATED ALWAYS AS (data->>'certificateId') STORED NOT NULL REFERENCES meridian_certificates(id),
  UNIQUE (product_id, certificate_id)
);

CREATE TABLE meridian_rfqs (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  brand_id text GENERATED ALWAYS AS (data->>'brandId') STORED NOT NULL REFERENCES meridian_companies(id),
  submission_id text GENERATED ALWAYS AS (data->>'submissionId') STORED, UNIQUE (brand_id, submission_id)
);

CREATE TABLE meridian_invitations (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  rfq_id text GENERATED ALWAYS AS (data->>'rfqId') STORED NOT NULL REFERENCES meridian_rfqs(id),
  factory_id text GENERATED ALWAYS AS (data->>'makerId') STORED NOT NULL REFERENCES meridian_companies(id),
  UNIQUE (rfq_id, factory_id)
);

CREATE TABLE meridian_quotes (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  rfq_id text GENERATED ALWAYS AS (data->>'rfqId') STORED NOT NULL,
  factory_id text GENERATED ALWAYS AS (data->>'makerId') STORED NOT NULL,
  FOREIGN KEY (rfq_id, factory_id) REFERENCES meridian_invitations(rfq_id, factory_id), UNIQUE (rfq_id, factory_id)
);

CREATE TABLE meridian_quote_revisions (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  quote_id text GENERATED ALWAYS AS (data->>'quoteId') STORED NOT NULL REFERENCES meridian_quotes(id)
);

CREATE TABLE meridian_sample_requests (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  quote_id text GENERATED ALWAYS AS (data->>'quoteId') STORED NOT NULL UNIQUE REFERENCES meridian_quotes(id)
);

CREATE TABLE meridian_notifications (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  account_id text GENERATED ALWAYS AS (data->>'to') STORED NOT NULL REFERENCES meridian_accounts(id)
);

CREATE TABLE meridian_saved_searches (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  account_id text GENERATED ALWAYS AS (data->>'owner') STORED NOT NULL REFERENCES meridian_accounts(id)
);

CREATE TABLE meridian_bookmarks (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  account_id text GENERATED ALWAYS AS (data->>'owner') STORED NOT NULL REFERENCES meridian_accounts(id),
  company_id text GENERATED ALWAYS AS (data->>'companyId') STORED NOT NULL REFERENCES meridian_companies(id), UNIQUE (account_id, company_id)
);

CREATE TABLE meridian_documents (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  account_id text GENERATED ALWAYS AS (data->>'owner') STORED NOT NULL REFERENCES meridian_accounts(id)
);

CREATE TABLE meridian_drafts (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object'),
  account_id text GENERATED ALWAYS AS (data->>'owner') STORED NOT NULL UNIQUE REFERENCES meridian_accounts(id)
);

CREATE TABLE meridian_events (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object')
);

CREATE TABLE meridian_outbox (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object')
);

CREATE TABLE meridian_settings (
  id text PRIMARY KEY,
  position integer NOT NULL,
  data jsonb NOT NULL CHECK (jsonb_typeof(data) = 'object')
);

CREATE INDEX meridian_sessions_lookup ON meridian_sessions (account_id);

CREATE INDEX meridian_facilities_lookup ON meridian_facilities (factory_id);

CREATE INDEX meridian_certificates_lookup ON meridian_certificates (factory_id, site_id);

CREATE INDEX meridian_certificate_reviews_lookup ON meridian_certificate_reviews (certificate_id, position);

CREATE INDEX meridian_products_lookup ON meridian_products (brand_id);

CREATE INDEX meridian_product_evidence_lookup ON meridian_product_evidence (certificate_id);

CREATE INDEX meridian_invitations_lookup ON meridian_invitations (factory_id, rfq_id);

CREATE INDEX meridian_quote_revisions_lookup ON meridian_quote_revisions (quote_id, position);

CREATE INDEX meridian_notifications_lookup ON meridian_notifications (account_id, position);

CREATE INDEX meridian_saved_searches_lookup ON meridian_saved_searches (account_id);

CREATE INDEX meridian_documents_lookup ON meridian_documents (account_id);
