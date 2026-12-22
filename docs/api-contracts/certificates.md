# Demo site evidence

Certificates are identified by makerId, siteId and name. Each read projects the canonical certificate embedded in the manufacturer record. Joined and legacy companies may have no registered sites.

* GET /api/staff/certificates requires the team role. Each row includes maker and site names, current effective status, revision and history.
* POST /api/staff/certificates/review requires the team role. Submit makerId, siteId, name, the revision displayed, a decision (approve, request-changes, reject), and a note. A reason is required for changes or rejection. Stale revision and expired approval return 409. The saved certificate is returned. Previous versions preserve the earlier check and document details.
* POST /api/me/certificates requires a maker. Submit siteId, name, scope, issuer and an ISO expiry date. The registered site must belong to this maker. New and requested replacement evidence enters checking status. The demo form records sample metadata.
* Read certificate status with certState(certificate). It respects expiry; checked only denotes an approved sample review. A matching must-have uses checked evidence. Product evidence resolves its factory, site and certificate at read time. A seeded review is fictional and performs no registry lookup.

The legacy simulated register endpoint remains available for unscoped records. Staff and manufacturers follow the site review workflow for site-scoped records.
