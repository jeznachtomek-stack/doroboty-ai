@AGENTS.md

Start with npm ci and npm run dev. Do not infer work from historical course material. Keep durable task notes in docs/tasks and review the actual diff before claiming completion.

## UI work uses the DoRoboty Miami design system

The required visual direction for new and changed screens is **DoRoboty „Noc w Miami ’86”**, the style of the DoRoboty.ai landing page. Load the project skill [`doroboty-miami-ui`](.claude/skills/doroboty-miami-ui/SKILL.md) before any UI work and follow its colour, layout and button rules, its screen recipes and its verification checklist (including the visual comparison with the landing references). Before reporting UI work as done, run its `scripts/check_style.py` on the changed files and compare desktop/mobile screenshots with `assets/landing-ref/`.

The host theme lives in [tokens.css](tokens.css) (Miami values behind the existing `--gui-*`, shadcn and `--pp-*` names, plus `--dr-*` tokens) and the expressive layer in [src/app/miami.css](src/app/miami.css). Glow, skew and the sunset gradient belong only to page titles, big numbers, the primary action (`dr-primary`, the default `Button` variant) and the brand; lists, forms, cards and tables stay flat. Category colours (Build/Apply/Lead) mark categories only, never states; states use icon + word + outline.

Poster People is archived: [docs/design-system](docs/design-system/README.md) stays as the immutable reference kit and its host docs (IMPLEMENTATION, HOST-COMPONENTS, RECORDS, VERIFICATION) still describe component ownership, routes, state and focus behaviour, but no longer the visual target. `npm run design-system:check` keeps verifying the archived kit. Validate new UI at desktop/mobile widths with keyboard/state checks, run ./scripts/verify, update FEATURES.md for actual behavior changes and report actual evidence.
