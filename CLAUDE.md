# Meridian Loop development agreement

Read this file and [Mandatory AI Development Rules](docs/development-rules.md) before implementing a feature. Then read docs/architecture, the affected API contracts and workflow guides. Inspect all three portals, current routes, shared services and Git status. Trace a real record from its producer to every consumer before editing.

## Cross-portal review
Ask who else consumes the field, whether permissions, API shapes, types or shared components change, and whether the complete journey still works. Factory edits feed matching. RFQ and quote transitions appear on both sides. Products reference site evidence and certificate decisions appear wherever that evidence is shown. Update every affected consumer together. Preserve existing ids, role names, legacy routes and documented contracts.

## Sources of truth
Use one store for companies, facilities, products, certificates, RFQs and quotes. Portal views may project those entities. Never persist a portal-specific copy. Use shared validation and TypeScript contracts, validate every input on the server, check role and ownership before access, and document changes to response shapes and status transitions.

## Ownership
Adnan owns brand, Mihir owns public shopping and Paritosh owns factory. Coordinate changes to another owner's portal and communicate API, infrastructure and design-system changes to all affected owners. Staff review and the marketplace backend are shared. Avoid parallel implementations of the same feature.

## Interface
Before UI work read and apply [animate by Emil Kowalski](.claude/skills/animate/SKILL.md) and [design-taste-frontend](.claude/skills/design-taste-frontend/SKILL.md). Check shared CSS variables, components and existing screens before adding a button, table, card or form style. The Brand and Factory workspaces share the desk in `components/desk.tsx` and `components/desk.css` (`desk-*` classes, `Desk*` components); read the [shared workspace desk](docs/architecture/workspace-desk.md) record before changing either workspace, and keep portal-only code in its feature folder. Inspect all three portals when changing shared UI. Test keyboard, reduced motion, mobile inbox and quote forms, loading, empty, error and success states. Report unavailable skill resources.
See [project skill setup](docs/design-skills.md) for the upstream installer commands and full reference assets.

## Delivery
Adnan, Mihir and Paritosh work directly on `dev`, the sole shared development branch. Reserve `main` for stable releases. Follow the [development workflow](docs/development-workflow.md) and coordinate with teammates before pulling, committing or pushing if they may be editing `dev`. Keep commits focused, preserve everyone's work, and use normal fast-forward pushes. Never force-push or reset `dev`. Keep secrets and environment files out of Git. Run lint, type checks, regressions, the production build and the browser story before publishing changes. Check shared API permissions, affected portals, console, links and repeatable seeds.

Report implementation, files, portals, changed contracts and models, applied skills, tests, known limitations and coordination at feature completion.

## Demo boundaries
All organisations, claims, certification checks, quotes and scenario products are sample data. Label demo sign-in, simulated replies and sample evidence. No real registry checks, supplier messaging, payments or AI verification are implied. Payment never affects ranking. Use deterministic extraction and evidence-backed matching. Shopper purchases belong on the brand website. Keep demo identity and reset separate from production secrets.
