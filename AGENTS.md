# Working on DoRoboty.ai Case

This is an AIPH3 teaching prototype, separate from the public production portal.
Read BRIEF.md, docs/case/CASE_PROTOCOL.md, TODO.md and relevant FEATURES.md entries before product work.

## Start and boundaries

- Participant setup: Node.js 24, npm ci, npm run dev (http://127.0.0.1:3001).
- Role selection is a simulation, not security.
- Share plain Zod schemas between forms and domain operations.
- Preserve human editing and approval. Use synthetic data only.
- Keep historical case evidence separate from prototype state. Include only baseline in participant packages; source history and instructor materials must not be distributed.

## Workflow

1. Record intent and acceptance criteria in docs/tasks/ for changes larger than one line.
2. Do not let multiple agents write in one worktree.
3. Implement and run ./scripts/verify before claiming completion; explain actual failures.
4. Perform a separate review pass before merging. Record durable lessons when useful.

## Product behavior register

FEATURES.md describes current behavior, not a roadmap. Update it in the same change/commit for added, changed, removed or simulated flows. Preserve stable IDs, route/role/data boundaries and source/test references. Do not equate source coverage with an executed test or deployment. For changes without behavioral impact, record that the register was reviewed and did not need updating.

## Required design system

For every new or changed screen, use the project skill [`doroboty-miami-ui`](.claude/skills/doroboty-miami-ui/SKILL.md) (DoRoboty „Noc w Miami ’86”, the landing-page style). Read its SKILL.md, `assets/tokens.css`, `references/components.md` and, for the offer list, offer detail and P9 reservation offer, `references/screens.md` before choosing styles or layout. [GUI.md](GUI.md) is the short entry point.

In this app the skill's tokens are mapped onto the existing host layer: [tokens.css](tokens.css) holds the Miami values behind `--gui-*`, shadcn and `--pp-*` names plus `--dr-*`, and [src/app/miami.css](src/app/miami.css) holds the expressive layer (page title, primary action, brand, category markers). Reuse the existing React components and Base UI `render` composition; do not create a parallel `.dr-*` component library in React. Keep hash routes, domain data and persistent local flows.

Poster People is archived. The kit in docs/design-system/agent-kit stays immutable and `npm run design-system:check` still verifies it; the host docs in docs/design-system (IMPLEMENTATION, HOST-COMPONENTS, RECORDS, VERIFICATION) remain valid for component ownership, routes, state and focus, not for visuals. Before claiming a UI task done, run the skill's checklist: `check_style.py` with 0 errors, desktop (1440) and mobile (390) screenshots compared with `assets/landing-ref/`, all states of the recipe, keyboard focus.

## Standards

- Code, comments and authored engineering documentation are English; end-user UI and canonical AIPH source wording are Polish.
- Use npm, Node.js 24 and package-lock.json. No second package manager.
- Features belong in src/features; src/components/ui contains shared Base UI primitives.
- For UI changes follow GUI.md and the project skill .claude/skills/doroboty-miami-ui; use the existing Base UI components and render composition API. Do not restore Poster People visuals or the removed theme guides.
- Use React Router hash routes.
- Never log private free text or introduce secrets into the frontend.

## Validation

- npm run check verifies formatting, lint, types, unit tests, static build and browser journeys. ./scripts/verify runs the same gate.
- npm run dev never installs browser binaries or system tools. Browser tests require a provisioned Playwright Chromium; if missing, report it. Do not install OS dependencies automatically.
- Check mobile/desktop, keyboard access, error states and data recovery.
- Report what actually ran. Local checks do not prove CI, publishing or human approval.
