# Project design skills

See the [product design direction](product-design-direction.md) for the UI audit and the proposed shared system for the shopper, brand, factory, and staff experiences.

Read the vendored instructions for [Emil Kowalski’s animate](../.claude/skills/animate/SKILL.md) and [Taste](../.claude/skills/design-taste-frontend/SKILL.md) before UI work. The project lockfile records the two upstream revisions. Keep the installed instructions and source licences with the project.

Use the upstream installers from the repository root to refresh the project-scoped copies and retrieve Taste's full reference media and generator assets.

```sh
npx skills@latest add emilkowalski/skills --skill animate -a claude-code --copy -y
npx skills@latest add Leonxlnx/taste-skill --skill design-taste-frontend -a claude-code --copy -y
```

The full Taste asset catalogue stays local. It includes reference imagery and is separate from the app's licensed public images in public/editorial. The brand, factory and staff portals use the [shared colour tokens](../client/src/tokens.css): cream surfaces, forest headings and controls, sage accents, and clay for warm status cues. The landing page, the public directories, the shop and the marketplace keep the live site's white, ink and mint, set in [site.css](../features/site/site.css) and [live.css](../app/app.html/live.css). Motion uses short feedback transitions, hover-capable devices and reduced-motion overrides.
