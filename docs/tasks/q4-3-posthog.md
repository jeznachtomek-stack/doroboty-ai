# Q4.3 Event Scout: PostHog browser analytics

## Intent and acceptance

Connect PostHog (project "DoRoboty.ai", EU Cloud, `https://eu.i.posthog.com`) so a pageview and an autocaptured click from the production link (`https://doroboty-ai-dun.vercel.app/`) appear in Activity → Live.

- Key and host only from environment variables: `VITE_POSTHOG_KEY`, `VITE_POSTHOG_HOST` (`.env.local` locally, not committed; `.env.example` without values; Vercel Production variables).
- Autocapture and pageviews on. Autocapture skips fields people type into (inputs, textareas, selects, contenteditable; explicitly the P9 "Inny powód" field) and places that show personal data (`ph-no-capture`). Session recording off.
- GDPR: the simplest option that needs no consent banner. Chosen: `persistence: 'memory'`, no cookies or browser storage for analytics, a new anonymous ID per page load, no person profiles, no IP storage (project setting "Discard client IP data"), query strings removed from URLs. Rejected: PostHog `cookieless_mode` (also bannerless, better unique-visitor counts, but needs a project setting and server-side hashing; can be switched on later) and a consent banner (more UI and consent state for a course prototype).
- The privacy page describes the statistics.
- Analytics never run in automated tests: without the variables (CI) the library is not loaded, and in automated browsers (`navigator.webdriver`, Playwright) it is not started.

## Validation

Implemented `src/lib/analytics.ts` (switch, options, URL sanitising `before_send`, lazy `posthog-js` import) with unit tests, `src/vite-env.d.ts`, the `initAnalytics()` call in `src/main.tsx`, `ph-no-capture` on the person picker cards, the workspace topbar name, employer candidate links, the P9 "Inny powód" textarea and the stored decline summary, the privacy page section, `.env.example` (tracked via `!.env.example`), `.env.local` (local only), FEATURES.md PUB-09/SYS-03, docs/release.md (Vercel variables, smoke step 6), docs/SECURITY.md. `.prettierignore` now skips the generated `docs/production-readiness.html`, which `npm run format:check` otherwise rejects.

VM on the Mac (Node 24.23.0, scratch copy of this working tree): `npm ci`, format, design-system check, lint, typecheck, 40 unit tests (7 files), packet and build pass; `npm audit --omit=dev` 0. A build without the variables contains no `phc_` key or PostHog host in the main bundle (posthog-js is a separate chunk loaded only when enabled); a build with `.env.local` contains the configured key and host. `check_style.py` on the changed screens: 0 errors, 0 warnings. Browser journeys were not run here (no Chromium system libraries in the VM); CI runs them on the pull request, and Playwright's `navigator.webdriver` keeps analytics off there.

The PostHog connector available in this session belongs to a different organisation, so the DoRoboty.ai project settings (autocapture on, "Discard client IP data", session recording) could not be read; they are listed as owner steps. No deployment was performed.

## Follow-up: pageviews of hash routes

Reported on production: after "Przeglądaj role" PostHog did not show a pageview of `/oferty`. Checked in the built-in browser on the production link by reading the events the page serialises: the `$pageview` for `#/oferty` was sent (`navigation_type: pushState`, `hash_route: /oferty`), but `$pathname` was `/` for every view because the app uses hash routing, so PostHog showed it as the home page. Fix: `before_send` sets `$pathname` (and `$prev_pageview_pathname` when present) to the hash route. Also: `Claude outputs/` (files the desktop app saves from chats) is ignored by Git.
