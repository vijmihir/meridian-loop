# Shared workspace desk

Decision record, 23 December 2026 (Paritosh). Commits `cd7ebe4` and `e788347` on `dev`. The factory scope additions below (F-02, F-03, F-04, F-05, F-08) came in a later commit.

## Decision

The Brand and Factory workspaces share one set of components and styles, called the desk. Before this change, they lived inside the Brand feature folder. The Factory portal is built on the desk rather than on a copy of Brand's code. Brand looks the same as before: screenshots of every Brand page at 1440 px and 390 px were compared against the previous version.

Put something in the desk only when both workspaces use it. Portal-specific code and styles stay in `features/brand` or `features/factory`. Staff and the shop do not use the desk.

## Where things are

| File | Holds |
| --- | --- |
| `components/desk.tsx` | `useLoad`, `useAction` with `DeskFeedback`, `DeskHeading`, `DeskLoadState`, `DeskDashboard`, `DeskIdentity`, `DeskMetrics`, `DeskSection`, `DeskActivity`, `DeskEmpty`, `DeskFacts`, `DeskProfileCard`, `DeskIcon`, `DateLabel`, `formatDate`, `place`, `dollars`, `quoteRows`, `getRequests`, `getNotifications`, `rfqIdFromLink` |
| `components/desk.css` | The Instrument Serif face, the `--desk-*` tokens, the shell, the shared navigation icons, and the panel, list, record, status, form, summary, facts and table styles |
| `components/desk-skin.css` | Adnan's workspace skin (commit `016c1f4`): colours, type, surfaces, motion, the fixed bar and menu on wide screens, and the sign-in page. It always loads with `desk.css`, after it |
| `components/desk-dashboard.module.css` | Dashboard layout, exported from `desk.tsx` as `deskStyles` |
| `components/font/` | Instrument Serif and its licence |
| `shared/http.ts` | `api`, plus `write` and `message`, used by Brand, Factory and Staff |
| `shared/factory.ts` | `capabilityFacts` and `termFacts`: a factory's products, materials, processes, capacity, minimum order and timings, worded once for Brand's factory view and the factory's own pages |

`PortalShell` adds the `portal-desk` class to the Brand and Factory shells. Shared shell rules are scoped to `.portal-desk`; portal-only rules use `.portal-brand` or `.portal-factory`.

## Renames

| Before | After |
| --- | --- |
| `brand-work`, `brand-heading`, `brand-back`, `brand-primary`, `brand-secondary`, `brand-actions`, `brand-muted`, `brand-error`, `brand-feedback` | `desk-*` with the same suffix |
| `brand-panel`, `brand-panel-head`, `brand-panel-body`, `brand-panel-foot`, `brand-load`, `brand-empty` | `desk-*` |
| `brand-form`, `brand-form-grid`, `brand-form-pair`, `brand-check` | `desk-*` |
| `brand-list`, `brand-record`, `brand-record-title`, `brand-record-replies`, `brand-record-status`, `brand-status` | `desk-*` |
| `brand-summary`, `brand-table`, `brand-profile-grid`, `brand-identity`, `brand-monogram` | `desk-*` |
| `brand-factory-facts` | `desk-facts`, rendered by `DeskFacts` |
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
- **Code:** `features/factory/dashboard.tsx` (Production desk), `requests.tsx` (inbox, request page, quotation form), `workspace.tsx` (My page, sites, certificates, profile), `data.ts` (`getMe`, `requestPath`, `stage`, `byUrgency`, `certificateState`, `certificatesToRenew`, `profileChecklist`) and `factory.css`.
- **My page** (`/factory/my-page`, in the navigation before Profile) is the factory's page as brands read it: about, products, materials, processes, export countries, languages, trade terms, production terms, price range, traceability and certificates by site. "Save as PDF" uses the browser's print dialog, and a print stylesheet in `factory.css` hides the shell.
- **Dashboard** adds "Certificates to renew" (expired, or expiring within 90 days) and "Profile completeness" (nine checks from `profileChecklist`, each linking to where it is fixed).
- **Request page** lists earlier quotation versions from `quote.revisions`.
- **Sites** show each site's processes with the factory's materials and terms. Capacity, minimum order, timings and sample cost are stored per factory, not per site, and the page says so.
- **Certificate photo (sample):** choosing a photo fills the form with a sample read: a standard guessed from the file name, or else one the site does not hold, with a two-year expiry. The file input has no `name`, so the file is never sent or read, and the form says so.
- **Profile** adds languages, price range with its unit, and trade terms.
- **Stages:** `stage()` in `data.ts` is the one place that turns an RFQ and the factory's quote into the next step. The steps are: reply to the invitation, send your quotation, waiting for the brand's answer, waiting for the brand, send the requested sample, declined, chosen, another quotation chosen, and request closed. The dashboard, inbox and request page all read it.
- **Quotation form:** a revision starts from the terms already sent. A first quotation starts from the factory profile. The form is keyed on the quotation's timestamp, so the 5-second refresh never resets typed values.
- **Evidence:** certificates are grouped by production site. Certificates recorded before sites existed are listed under "Whole factory".
- **Demo labels** are unchanged: sample certificate records, the "Checked in demo" evidence states, the demo login notice and the investor demo footer.

## Workspace skin

Adnan restyled the Brand workspace in `016c1f4` with `features/brand/skin.css`, scoped to Brand. On 25 December 2026 it was shared with Factory so the two workspaces look the same:

- Its rules moved unchanged to `components/desk-skin.css`. Only the scope changed: `.portal-brand.portal-desk` became `.portal.portal-desk`, and the sign-in rules cover `.login-brand` and `.login-factory`. The rules for pages only Brand has (`brand-score`, `brand-product-*`, `brand-breakdown`, `brand-certificate`, `brand-results-summary`) stay in `features/brand/skin.css`.
- The declarations in `desk.css` that the skin always overrode were removed, so each value is set once. `desk.css` now holds structure, and `desk-skin.css` holds the look.
- The fixed bar and menu apply only on screens (`@media screen and (min-width: 761px)`), so printing My page lays out the whole page.
- Two Factory rules on panel bodies and footers now use `.portal.portal-factory` so they win over the skin's panel padding.
- The skin's form label rule also styles `.desk-legend`, the label for a group of checkboxes (Factory's trade terms), so group labels look like field labels. Brand does not use the class.
- One rule was split: "reading text is regular weight" keeps its shared selectors in `desk-skin.css`, and its `brand-certificate` and `brand-results-summary` parts stay in `features/brand/skin.css`. Every other rule is unchanged.

Checked: Brand screenshots at 1440 px and 390 px match `016c1f4` pixel for pixel, and every element's computed style, hover state and reduced-motion state is unchanged by the clean-up.

## Contracts and data

No API routes, response shapes, status transitions, migrations or seeds changed. `Rfq` in `shared/marketplace.ts` now lists `awardedTo`, `materials` and `certifications`, which `GET /api/rfqs` already returned. `FactoryRecord` in `features/factory/types.ts` now lists `languages`, `destinations`, `founded` and `traceability`, which `GET /api/me` already returned.

**Client change in `api()`:** when a 400 response carries `fields`, the thrown message is the field messages joined (for example "List at least one material.") instead of the generic "Check the highlighted fields.". This applies to every Brand and Factory form that uses `api`.

## Tests

- `tests/factory.spec.ts` has three new journeys: answering and quoting from a phone, where a revision keeps its terms and earlier versions are listed; submitting a certificate, including the sample photo read, that reaches the staff queue; and the dashboard renewal and completeness panels, My page, and profile price range and trade terms.
- In the Brand sourcing journey in `tests/brand.spec.ts`, the factory now opens the request page and accepts and quotes there. Before, it used inline buttons in the request list.

## Known issue, not introduced here

Unknown routes under `/brand/` and `/factory/` render the not-found page with HTTP status 200, because the shell starts streaming before the catch-all page calls `notFound()`.

## Known API gap

An expired certificate cannot be renewed from the factory workspace. `POST /api/me/certificates` refuses a certificate name the site already holds (409) unless staff asked for changes. Renewal needs a backend change to the shared marketplace API, so it is left for the owners to agree on. The dashboard still flags expired certificates.

## For Adnan after pulling

- Brand looks the same: screenshots match `016c1f4`, and so does every element's computed style, hover state and reduced-motion state.
- Change the shared look (colours, type, surfaces, motion, sign-in) in `components/desk-skin.css`. Both workspaces use it, so check Factory too. Brand-only page styles go in `features/brand/skin.css`.
- The order the stylesheets load in matters. Brand loads `desk.css`, `brand.css`, `desk-skin.css`, then `skin.css`, as before. Factory loads `desk.css`, `desk-skin.css`, then `factory.css`.
- If you have unpushed edits to `features/brand/skin.css`, move the shared rules to `components/desk-skin.css` with `.portal.portal-desk` in place of `.portal-brand.portal-desk`.

## If you have Brand work in progress

Rename `brand-*` classes from the table above to `desk-*`, import the moved helpers from their new files, and run `npm run typecheck`, which reports any import that moved.
