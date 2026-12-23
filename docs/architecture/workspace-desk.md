# Shared workspace desk

Decision record, 23 December 2026 (Paritosh). Commits `cd7ebe4` and `e788347` on `dev`.

## Decision

The Brand and Factory workspaces share one set of components and styles, called the desk. Before this change, they lived inside the Brand feature folder. The Factory portal is built on the desk rather than on a copy of Brand's code. Brand looks the same as before: screenshots of every Brand page at 1440 px and 390 px were compared against the previous version.

Put something in the desk only when both workspaces use it. Portal-specific code and styles stay in `features/brand` or `features/factory`. Staff and the shop do not use the desk.

## Where things are

| File | Holds |
| --- | --- |
| `components/desk.tsx` | `useLoad`, `useAction` with `DeskFeedback`, `DeskHeading`, `DeskLoadState`, `DeskDashboard`, `DeskIdentity`, `DeskMetrics`, `DeskSection`, `DeskActivity`, `DeskEmpty`, `DeskProfileCard`, `DeskIcon`, `DateLabel`, `formatDate`, `place`, `dollars`, `quoteRows`, `getRequests`, `getNotifications`, `rfqIdFromLink` |
| `components/desk.css` | The Instrument Serif face, the `--desk-*` tokens, the shell, the shared navigation icons, and the panel, list, record, status, form, summary, facts and table styles |
| `components/desk-dashboard.module.css` | Dashboard layout, exported from `desk.tsx` as `deskStyles` |
| `components/font/` | Instrument Serif and its licence |
| `shared/http.ts` | `api`, plus `write` and `message`, used by Brand, Factory and Staff |

`PortalShell` adds the `portal-desk` class to the Brand and Factory shells. Shared shell rules are scoped to `.portal-desk`; portal-only rules use `.portal-brand` or `.portal-factory`.

## Renames

| Before | After |
| --- | --- |
| `brand-work`, `brand-heading`, `brand-back`, `brand-primary`, `brand-secondary`, `brand-actions`, `brand-muted`, `brand-error`, `brand-feedback` | `desk-*` with the same suffix |
| `brand-panel`, `brand-panel-head`, `brand-panel-body`, `brand-panel-foot`, `brand-load`, `brand-empty` | `desk-*` |
| `brand-form`, `brand-form-grid`, `brand-form-pair`, `brand-check` | `desk-*` |
| `brand-list`, `brand-record`, `brand-record-title`, `brand-record-replies`, `brand-record-status`, `brand-status` | `desk-*` |
| `brand-summary`, `brand-table`, `brand-profile-grid`, `brand-identity`, `brand-monogram` | `desk-*` |
| `brand-factory-facts` | `desk-facts` |
| `BrandHeading`, `BrandLoadState` (`features/brand/workspace-ui.tsx`, deleted) | `DeskHeading`, `DeskLoadState` |
| `useLoad`, `write`, `message` in `features/brand/data.tsx` | `useLoad` in `components/desk.tsx`; `write`, `message` in `shared/http.ts` |
| `getRequests` in `features/brand/data.tsx` | `components/desk.tsx` |
| `quoteRows`, `dollars` in `features/brand/workspace.tsx` | `components/desk.tsx` |
| `features/brand/dashboard.module.css` | `components/desk-dashboard.module.css` |
| `features/brand/font/` | `components/font/` |
| Navigation icons for `/dashboard`, `/requests`, `/quotes`, `/profile` in `brand.css` | `desk.css`, matched on the end of the link |

Brand-only classes keep the `brand-` prefix: `brand-flow`, `brand-criteria-field`, `brand-product-*`, `brand-factory-grid`, `brand-match-layout`, `brand-results-summary`, `brand-score`, `brand-evidence-gap`, `brand-breakdown`, `brand-facts`, `brand-shortlist*` and `brand-certificate`. Factory-only classes use `factory-`.

## Factory workspace

- **Routing:** one catch-all page, `app/(factory)/factory/(workspace)/[...section]/page.tsx`, as in Brand. It replaces the six stub pages. URLs and navigation are unchanged. `/factory/requests/:id` and `/factory/quotes/:id` are new.
- **Code:** `features/factory/dashboard.tsx` (Production desk), `requests.tsx` (inbox, request page, quotation form), `workspace.tsx` (sites, certificates, profile), `data.ts` (`getMe`, `requestPath`, `stage`, `byUrgency`) and `factory.css`.
- **Stages:** `stage()` in `data.ts` is the one place that turns an RFQ and the factory's quote into the next step. The steps are: reply to the invitation, send your quotation, waiting for the brand's answer, waiting for the brand, send the requested sample, declined, chosen, another quotation chosen, and request closed. The dashboard, inbox and request page all read it.
- **Quotation form:** a revision starts from the terms already sent. A first quotation starts from the factory profile. The form is keyed on the quotation's timestamp, so the 5-second refresh never resets typed values.
- **Evidence:** certificates are grouped by production site. Certificates recorded before sites existed are listed under "Whole factory".
- **Demo labels** are unchanged: sample certificate records, the "Checked in demo" evidence states, the demo login notice and the investor demo footer.

## Contracts and data

No API routes, response shapes, status transitions, migrations or seeds changed. `Rfq` in `shared/marketplace.ts` now lists `awardedTo`, `materials` and `certifications`, which `GET /api/rfqs` already returned.

## Tests

- `tests/factory.spec.ts` has two new journeys: answering and quoting from a phone, where a revision keeps its terms, and submitting a certificate that reaches the staff queue.
- In the Brand sourcing journey in `tests/brand.spec.ts`, the factory now opens the request page and accepts and quotes there. Before, it used inline buttons in the request list.

## Known issue, not introduced here

Unknown routes under `/brand/` and `/factory/` render the not-found page with HTTP status 200, because the shell starts streaming before the catch-all page calls `notFound()`.

## If you have Brand work in progress

Rename `brand-*` classes from the table above to `desk-*`, import the moved helpers from their new files, and run `npm run typecheck`, which reports any import that moved.
