# Project design skills

Read the vendored instructions for [Emil Kowalski’s animate](../.claude/skills/animate/SKILL.md) and [Taste](../.claude/skills/design-taste-frontend/SKILL.md) before UI work. The project lockfile records the two upstream revisions. Keep the installed instructions and source licences with the project.

Use the upstream installers from the repository root to refresh the project-scoped copies and retrieve Taste's full reference media and generator assets.

```sh
npx skills@latest add emilkowalski/skills --skill animate -a claude-code --copy -y
npx skills@latest add Leonxlnx/taste-skill --skill design-taste-frontend -a claude-code --copy -y
```

The full Taste asset catalogue stays local. It includes reference imagery and is separate from the app's licensed public images in public/editorial. Use the [shared colour tokens](../client/src/tokens.css) for every portal and the marketplace. The Product Blueprint supplies cream surfaces, forest headings and controls, sage accents, and clay for warm status cues. Motion uses short feedback transitions, hover-capable devices and reduced-motion overrides.
