# GUI — DoRoboty.ai „Noc w Miami ’86”

The required visual direction for new and changed screens is the **DoRoboty Miami design system**, taken from the DoRoboty.ai landing page. Its rules, tokens, component markup, screen recipes and verification checklist live in the project skill [`.claude/skills/doroboty-miami-ui`](.claude/skills/doroboty-miami-ui/SKILL.md). Poster People is archived (see below).

## Read

1. [SKILL.md](.claude/skills/doroboty-miami-ui/SKILL.md): colours, typography, layout, buttons, where expression is allowed, checklist.
2. [components.md](.claude/skills/doroboty-miami-ui/references/components.md): buttons, category chip vs state badge, alerts, rows, fields, loading and empty states.
3. [screens.md](.claude/skills/doroboty-miami-ui/references/screens.md): offer list, offer detail and the P9 reservation offer with its seven states.
4. [assets/landing-ref](.claude/skills/doroboty-miami-ui/assets/landing-ref): landing screenshots for the visual comparison.

## Implement in this app

- Theme values: [tokens.css](tokens.css) (`--gui-*`, shadcn bridge, `--pp-*` and `--dr-*`). Expressive layer: [src/app/miami.css](src/app/miami.css).
- Fonts: Archivo (headings, 62–125% width axis), Instrument Sans (text), JetBrains Mono (metadata), local in `src/app/fonts/miami`.
- Glow, skew and the sunset gradient only on page titles (`main h1`), big numbers, the primary action (`dr-primary`, default `Button` variant) and the brand. Lists, forms, cards and tables stay flat; the focus ring is cyan.
- Category colours mark categories only (`data-cat` → filled chip with dark text). States use icon + word + outline in success `#8ccb4d`, warning `#ff9f43`, error `#ff6b5b`.
- Reuse the existing React components and Base UI `render` composition; keep hash routes, Zod, persona data and localStorage flows.
- Verify: `check_style.py` from the skill with 0 errors, desktop/mobile screenshots compared with the landing references, keyboard focus, all recipe states, then `./scripts/verify`.

## Archived: Poster People

`docs/design-system` keeps the immutable Poster People v1.0.0 kit (`npm run design-system:check`, `npm run design-system:dev`) and the host docs for component ownership, routes, state and focus. They no longer define the visual target.
