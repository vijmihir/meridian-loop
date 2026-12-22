# Shared HTTP contracts
All paths below begin with /api. Existing paths and response shapes remain supported. Validation failures return 400 and an error string. An absent session receives 401, an incorrect role 403, inaccessible objects 404 and invalid transitions 409.

| Method and path | Caller and contract |
|---|---|
| GET /session, POST /session {id}, DELETE /session | Demo login/logout. Returns {user} with brand, maker or team role. |
| GET /me, PATCH /me/profile | Current organisation and its editable fields. Existing marketplace contract. |
| GET /manufacturers/:id, /brands/:id | Shared profiles. |
| POST /matching/extract {text} | Brand. Returns editable requirements directly. |
| POST /matching/results | Brand. Takes confirmed requirements directly and returns ranked array with factory id, score, parts and gaps. |
| GET or POST /rfqs | Shared marketplace collection filtered by session. Creation accepts title, quantity, makerIds, optional confirmed requirements and an optional submissionId for retries. With requirements, the server checks eligibility again before creating invitations. |
| GET /rfqs/:id | Brand sees comparison, maker sees its own quote. |
| POST /rfqs/:id/respond | Invited maker submits status accepted, declined or clarification and optional note. |
| POST /rfqs/:id/quote | Invited maker submits unitPrice, moq, leadTimeDays, sampleCost, sampleDays, incoterm, optional validUntil and note. Revised terms keep the previous quotation in revisions. |
| POST /rfqs/:id/sample | Owner brand chooses a quoted makerId. Returns the quote with sampleRequestedAt. Repeating the request returns the same sample timestamp. |
| POST /rfqs/:id/close | Owner brand closes a request. |
| POST /me/certificates | Factory submits metadata for a site it owns. Returns a sample certificate awaiting review. |
| GET /staff/certificates, POST /staff/certificates/review | Team-only. Submit makerId, siteId, name, revision, decision and note. Decisions are approve, request-changes and reject. A stale revision returns 409. |
| GET /products, GET /products/:slug | Public catalogue and live scoped evidence. |
| PATCH /products/:slug | Listing brand can edit price, stock, description and merchantUrl. |
| POST /products/:slug/referral | Public. Records a referral and returns the destination or labelled demo merchant URL. |

Reuse the legacy search, chat, metrics, documents, notifications, WhatsApp and alerts endpoints. Coordinate edits to this table with all consumers and record the request/response examples in each feature's tests.
