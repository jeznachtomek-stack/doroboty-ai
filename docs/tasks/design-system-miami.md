# Switch the app to the DoRoboty Miami design system

## Intent

Replace the Poster People visuals with DoRoboty „Noc w Miami ’86”, the style of the DoRoboty.ai landing page (AIPH3 quest System Weaver). The rules live in the project skill `.claude/skills/doroboty-miami-ui`. Keep component structure, routes, data, state and focus behaviour unchanged.

## Acceptance criteria

- `CLAUDE.md`, `AGENTS.md` and `GUI.md` point to the skill as the required visual direction; Poster People is documented as an archived reference that still describes component ownership, routes, state and focus.
- `tokens.css` carries the Miami values behind the existing `--gui-*`, shadcn and `--pp-*` names, plus `--dr-*` tokens; fonts are local (Archivo, Instrument Sans, JetBrains Mono).
- Glow, skew and the sunset gradient appear only on page titles, big numbers, the primary action and the brand. Lists, forms, cards and tables are flat.
- Category colours mark categories only; Match Score bands are outlined, never filled.
- The immutable kit in `docs/design-system/agent-kit` is unchanged.
- Browser journeys pass with updated visual expectations; no horizontal overflow at 320–1440 px.

## Implementation

- `tokens.css`: night palette (`#120a2a` canvas, `#1d1240` surfaces, `#fff0f7` text), pink action `#ff3ea5`, cyan focus `#2de2ff`, states success `#8ccb4d` / warning `#ff9f43` / error `#ff6b5b`, 2 px contours, 6 px radii, spacing 4–64, `cubic-bezier(.2,.8,.2,1)` motion, `color-scheme: dark`.
- `src/app/miami.css` (imported last): page title, primary action (`.dr-primary`, default `Button` variant), brand, header/footer, category markers (`data-cat`), outlined Match Score, cyan offer action card, mono metadata labels; phone rules for long titles and tablet navigation gutter.
- Hard-coded Poster People colours and radii in `src/app/*.css` replaced with tokens; inverted selected states use cyan with dark text.
- `Button`: pill radius, `data-variant`, `dr-primary` marker on the default variant, outline variant with cyan contour, readable destructive text.
- `data-cat` added to category tabs, job card category and offer category.
- Fonts in `src/app/fonts/miami`; Geist Serif no longer loaded.
- E2E expectations updated from Poster People to Miami values (background, card radius/contour, primary action weight, spacing, rim and glow).

## Verification

- Node 22.23.5 in a cloud sandbox (repo expects Node 24): `format:check`, `lint`, `typecheck`, 27 unit tests, `verify:packet`, `build` and 34 Chromium journeys passed. `docs/design-system/verify-kit.mjs` passed (67 files); the kit's own example check refuses Node 22 and was not run.
- `check_style.py` from the skill on `src` and `tokens.css`: 0 errors, 0 warnings.
- Screenshots at 1440 and 390 px of the offer list, offer detail, home, person picker, methodology and employer offers compared with the landing references: same night background, gradient skewed titles, pink primary action with glow, flat 2 px cards.

## Open findings

- The yellow Match Score band uses a mix of warning and success; check readability with real scores.
- Workspace, records and application screens were re-themed through tokens and checked only at a glance; run the skill checklist on them when they are next changed.
- FEATURES.md reviewed: no behaviour change, no update needed.

## Review round 1 (2026-12-03)

- Removed the Poster People people illustration from the home intro, the list intro and the offer employer section. Home intro is a two-column row from `lg` (title left, lead and actions right); list intro from 1101 px (title left, lead right). No empty column remains.
- Brand word (`.dr-brand-word`) has the sunset gradient in the public header and in the workspace sidebar and mobile header.
- Salary is no longer pink: list tag is a 2 px `--dr-line-mid` outline with ink text (15.7:1 on `#1d1240`); the offer card shows a flat big number (Archivo 900, 70% width, ink, single line at 320–1440 px).
- Focus ring uses the full cyan `--ring` (was 50% alpha on links). Offer term labels use mono metadata style.
- E2E: only appearance values changed (salary font size and line height, one test title); 34 journeys pass.
