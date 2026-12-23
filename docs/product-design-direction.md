# Meridian Loop product design direction

Meridian Loop is a sustainable fashion marketplace for shoppers and a sourcing and manufacturing platform for brands and factories. The public experience leads with fashion. The workspaces bring the same visual identity to sourcing decisions, production opportunities, and evidence review.

## Current UI audit

- **Public homepage.** The opening headline and assistant preview position Meridian Loop as a sourcing tool. Shop is present in the navigation, with no campaign or collection in the opening. [Homepage component](../features/site/landing.tsx)
- **Shopper.** Keep collection browsing, search, product galleries, fit tools, and the brand-site purchase handoff. At present, a product grid leads the shop, evidence reporting gets an early feature section, and some listings use labelled stand-in photography. [Shop homepage](../features/shop/home.tsx) · [Product detail](../features/shop/product.tsx)
- **Workspaces.** Brand, Factory, and Staff already share navigation and controls. The public pages use white, charcoal, and mint, while the workspaces use cream, forest, and sage. Manrope is common to both. [Public styles](../features/site/site.css) · [Workspace tokens](../client/src/tokens.css) · [Portal shell](../components/portal.tsx)

## Proposed shared design system

Use warm ivory `#F7F4EE` and off-white `#FCFAF6` for surfaces, with deep charcoal `#252322` for text. Use muted olive and clay sparingly for accents and pair status colours with text labels. Set editorial headlines and workspace page titles in Instrument Serif. Keep Manrope for body text, navigation, tables, and forms. Share spacing, borders, controls, and focus styles. Give editorial pages generous room and keep request queues and comparison tables compact.

Commission or license campaign and manufacturing images. Use consistent portrait crops for catalogue grids, with garment details, fabric texture, and production photographs where documented. Label illustrative images. Use Zara Studio as a reference for campaign-led storytelling, COS for the path from campaign to collection, and Studio Nicholson for fabric, fit, and care details. [Zara Studio](https://www.zara.com/za/en/woman-studio-mkt1317.html) · [COS campaign](https://www.cos.com/en-us/campaign/spring-summer-2026-womenswear) · [Studio Nicholson product page](https://www.studionicholson.com/products/milner-jersey-dress-in-black)

Follow Taste for visual hierarchy, plain language, and mobile recomposition. Follow Emil Kowalski for short, purposeful feedback and reduced-motion support. Keep frequent workspace interactions immediate and use existing motion tokens for transitions that clarify a state change. [Project design skills](design-skills.md)

## Proposed layouts

| Experience | Layout |
| --- | --- |
| **Public homepage** | Lead with a campaign image and **Shop the collection**. Keep clear entry points for sourcing and manufacturing in the public navigation. |
| **Shopper · Mihir** | Present curated collections and a clean, useful product grid. Put photography, fit, price, and the brand-site purchase action first on product pages. Follow with fabric, craftsmanship, origin, and scoped evidence. |
| **Brand · Adnan** | Open on active requests and **Find a factory**. Show match explanations, requirement gaps, and site evidence alongside supplier results. Align quotes by price, MOQ, and lead time, with the sample action beside the comparison. |
| **Factory · Paritosh** | Open on invitations that need a response. Put quantity, deadline, and next action first. Keep quotation forms practical on mobile and organize capabilities and certificates by site. |
| **Staff** | Keep a compact review queue that shows the site, scope, expiry, decision, and history together. |

## First implementation pass

Use Harbour Crew and its linked factory site to validate the direction. Map the public and workspace styles onto the shared tokens, then carry the system through a campaign entry point, product detail, a brand match, and a factory evidence view. The shopper sees the garment and its documented origin. The brand sees the evidence scope when assessing a supplier. The factory sees the same evidence against its production site.

Reuse the existing catalogue, matching, RFQ, quote, sample, and staff review workflows and their canonical records. Keep demo certificate claims explicitly labelled, and preserve role-based visibility for private requests and quotations. Validate the connected journey, keyboard access, and reduced motion at desktop and phone widths before expanding the design to the remaining screens. [Data model](architecture/data-model.md) · [Certificate contract](api-contracts/certificates.md) · [RFQ workflow](workflows/rfq.md)
