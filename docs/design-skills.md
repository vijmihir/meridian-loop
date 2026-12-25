# Project design skills

See the [product design direction](product-design-direction.md) for the UI audit and the proposed shared system for the shopper, brand, factory, and staff experiences.

Read the vendored instructions for [Emil Kowalski’s animate](../.claude/skills/animate/SKILL.md) and [Taste](../.claude/skills/design-taste-frontend/SKILL.md) before UI work. The project lockfile records the two upstream revisions. Keep the installed instructions and source licences with the project.

Use the upstream installers from the repository root to refresh the project-scoped copies and retrieve Taste's full reference media and generator assets.

```sh
npx skills@latest add emilkowalski/skills --skill animate -a claude-code --copy -y
npx skills@latest add Leonxlnx/taste-skill --skill design-taste-frontend -a claude-code --copy -y
```

The full Taste asset catalogue stays local. It includes reference imagery and is separate from the app's licensed public images in public/editorial. The brand, factory and staff portals use the [shared colour tokens](../client/src/tokens.css): cream surfaces, forest headings and controls, sage accents, and clay for warm status cues. The homepage, the shop, the public directories and the assistant page share one look: ivory, ink and clay, with Cormorant Garamond for names and headings and Manrope for the rest. [home.css](../features/home/home.css) sets the colours, type, buttons, links, header and footer for all of them, [shop.css](../features/shop/shop.css) adds tiles, filters, forms and fit tools on the same variables, and [styles.css](../client/src/styles.css) adds the conversation, the map, profiles, quotes and the account at /app.html. The Brand and Factory workspaces share one desk: [components/desk.tsx](../components/desk.tsx) for headings, load states, dashboards, metrics, activity and form feedback, [desk.css](../components/desk.css) for the shell, panels, lists, forms and tables, [desk-skin.css](../components/desk-skin.css) for their colours, type, surfaces and motion, and [desk-dashboard.module.css](../components/desk-dashboard.module.css). Add to them only what both workspaces use, and keep portal-specific styles in each feature folder. Motion uses short feedback transitions, hover-capable devices and reduced-motion overrides.
