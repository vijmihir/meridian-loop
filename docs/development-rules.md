# Meridian Loop — Mandatory AI Development Rules

These rules apply to every developer, every Claude Code session and every portal.

## 1. Mandatory design skill usage

The project has two mandatory design skills:

- Emil Kowalski — Animation and interaction design.
- Taste — Visual design, aesthetic quality and interface craftsmanship.

Before creating or substantially modifying any UI:

1. Read the root CLAUDE.md.
2. Read the Emil Kowalski skill instructions.
3. Read the Taste skill instructions.
4. Apply the relevant guidance from both skills.
5. Inspect existing project components and design tokens before creating new ones.

Do not assume the skills have been applied simply because they are installed.

### Emil Kowalski skill rules

Use this skill when implementing:

- Page transitions.
- Scroll-based interactions.
- Hover effects.
- Button and card interactions.
- Loading transitions.
- Modal and drawer animations.
- Navigation transitions.
- Micro-interactions.
- Feedback and state transitions.

Animations must be intentional, smooth and functional.

Avoid:
- Unnecessary animations.
- Excessive motion.
- Animations that delay user actions.
- Animations that cause layout shifts.
- Repeated decorative effects without purpose.

Respect reduced-motion preferences.

### Taste skill rules

Use this skill when implementing:

- Page layouts.
- Typography.
- Colour systems.
- Spacing.
- Visual hierarchy.
- Dashboards.
- Navigation.
- Tables and data visualisation.
- Forms and input interfaces.
- Responsive layouts.
- Empty, loading and error states.

Every screen must look intentionally designed.

Avoid generic dashboard templates, inconsistent spacing, arbitrary colours, excessive gradients and unstructured layouts.

### Design skill enforcement

- Both skills must be available in the repository.
- Do not silently skip them.
- If a skill is unavailable or unreadable, report the issue.
- Do not replace the skills with generic design assumptions.
- Follow existing design decisions unless a documented improvement is agreed.
- Do not introduce new design patterns without checking existing components.

## 2. One product, three portals

Meridian Loop is one product, not three separate websites.

The following portals share the same application:

- Brand portal — Adnan.
- Client/shopper portal — Mihir.
- Factory portal — Paritosh.

Every portal must follow the same:

- Typography system.
- Colour tokens.
- Spacing scale.
- Button system.
- Form controls.
- Card styles.
- Border and radius conventions.
- Icon style.
- Animation principles.
- Responsive behaviour.

Portal-specific layouts and navigation are allowed, but the product must always feel like one coherent platform.

## 3. Mandatory cross-portal inspection

Before implementing any feature:

1. Inspect the portal you are modifying.
2. Inspect the other two portals for dependencies.
3. Inspect shared components.
4. Inspect relevant API endpoints.
5. Inspect shared types and database models.
6. Identify every affected workflow.

Never implement a shared feature based only on the requirements of one portal.

Examples:

- Factory capability changes must be reflected in brand matching.
- Certificate approval must update the relevant factory and product evidence.
- RFQ status changes must appear in both brand and factory portals.
- Quotation changes must be reflected in brand comparison.
- Product data changes must not break shopper product pages.

If another portal is affected, update and test the affected integration.

## 4. Single source of truth

Never duplicate shared business records.

Use canonical records for:

- Brands.
- Manufacturers.
- Facilities.
- Products.
- Certificates.
- Evidence.
- Sourcing requests.
- RFQs.
- Invitations.
- Quotations.
- Sample requests.

All portals must consume the same underlying records.

Portal-specific display components may format information differently, but must not maintain separate copies of business data.

## 5. API and database discipline

Before changing a shared API:

- Identify every consumer.
- Check whether existing response fields are used elsewhere.
- Preserve backward compatibility where possible.
- Update shared types and validation schemas.
- Update API documentation.
- Test every affected portal.

Never silently change a shared API contract.

Do not use hardcoded duplicate data inside individual portal components.

Do not introduce a second source of truth for existing entities.

## 6. Portal ownership

- Adnan owns the brand portal.
- Mihir owns the client/shopper portal.
- Paritosh owns the factory portal.

Developers should primarily modify their assigned portal.

Changes to shared infrastructure, API contracts, database schemas and shared components require coordination.

Do not overwrite another developer's work or modify their portal unnecessarily.

## 7. Matching integrity

The matching engine must use actual seeded factory records.

- Apply hard eligibility filters before scoring.
- Check manufacturing capability.
- Check MOQ and requested quantity.
- Check material compatibility.
- Check price and currency units.
- Check production and delivery timelines.
- Check certification scope and verification status.
- Explain every score using recorded facts.
- Show missing requirements honestly.
- Never let payment influence rankings.

Never label a factory as fully eligible when it fails a must-have requirement.

## 8. Demo data integrity

All three portals must use consistent seeded data.

Demo data must:

- Be realistic.
- Be internally consistent.
- Have stable IDs.
- Support the complete investor demo.
- Be repeatable through seed/reset commands.

Clearly distinguish demo verification from real-world verification.

Never claim that sample certificates have been independently verified.

## 9. UI quality requirements

Every screen must have:

- Proper loading states.
- Empty states.
- Error states.
- Success feedback.
- Clear navigation.
- Responsive layouts.
- Keyboard-accessible interactions.
- Consistent spacing and typography.

Do not leave dead buttons or decorative controls that appear functional.

Every visible action must perform its advertised operation.

## 10. Development and Git discipline

Before coding:

- Check Git status.
- Check the current branch.
- Inspect recent changes.
- Read relevant documentation.

During development:

- Work directly on `dev` with Adnan, Mihir and Paritosh. Reserve `main` for stable releases.
- Coordinate with teammates before pulling, committing or pushing when they may be editing `dev`.
- Keep changes focused.
- Avoid unrelated refactoring.
- Do not overwrite other developers' changes.
- Never commit secrets.
- Never force-push or reset the shared branch.

Before declaring work complete:

- Run relevant tests.
- Run lint.
- Run type checking.
- Run production build.
- Test affected portals.
- Test connected workflows.
- Inspect the final Git diff.

## 11. Mandatory completion report

At the end of every feature, report:

1. What was implemented.
2. Which files were changed.
3. Which portals were affected.
4. Which shared APIs or data models changed.
5. Which skills were applied.
6. Tests performed and their results.
7. Known limitations.
8. Any coordination required from another developer.

## 12. Golden rule

Never optimise one portal at the expense of the complete Meridian Loop experience.

Every feature must fit the shared architecture, design system and connected workflows.

The objective is to build one coherent, investor-ready product with three independent portal experiences.
