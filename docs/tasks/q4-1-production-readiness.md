# Q4.1 production readiness before the first Vercel release

## Intent and acceptance

Prepare branch `q4-1-production-readiness` (P9 + Miami design system) for a public `*.vercel.app` link on the Vercel Hobby plan. Data is fictional course data only: no real login, backend or API keys. PostHog (EU) arrives in Q4.3. The audit is `docs/production-readiness.html` (production-readiness skill).

Agreed repair package (Tomasz Jeznach, 2026-12-04):

- A1. An unexpected render error must not leave a blank page. Show a Polish recovery screen in the Miami style with "Odśwież stronę" (primary), "Pobierz moje dane" (downloads the raw saved scenario without parsing or deleting it) and a link to the home page. Record the error in a local log (`doroboty.errors.v1`, at most 50 entries, error name, message capped at 160 characters, hash path without query; no form text or saved data). Also record uncaught window errors and unhandled promise rejections. The log is visible, exportable and clearable in Settings with `?debug`. `?debug=crash` deliberately triggers the screen for moderators and browser tests. Reporting errors to the owner is deferred to PostHog in Q4.3.
- B3. Pin Node 24 (`engines.node: 24.x`) so Vercel builds with the tested runtime. Add `docs/release.md`: branch → pull request to `main` → Vercel publishes `main` as the production deployment; 5-minute smoke plan; rollback; recovery; owner.
- B1. Run the full browser suite on a copy of the code in the cloud (the local VM lacks Chromium system libraries).

Not in scope now: lighter company logos, a support contact, privacy copy (Q4.3 with PostHog).

## Validation

Implemented: `AppErrorBoundary` + `CrashScreen` and `DebugCrashProbe` (src/features/prototype/error-boundary.tsx), the local log (error-log.ts with unit tests), the `?debug` log panel in Settings, recovery-screen styles in src/app/miami.css, `engines.node: 24.x` (package.json and package-lock.json), docs/release.md, FEATURES.md SYS-12 and SYS-13, browser journey tests/e2e/error-boundary.spec.ts.

Local VM on the Mac (Linux arm64, Node 24.23.0, scratch copy of the working tree): format, design-system check, lint, typecheck, 35 unit tests, packet and build pass. `check_style.py` on error-boundary.tsx, settings.tsx and miami.css: 0 errors, 0 warnings. Browser tests cannot start in this VM (missing libatk system library; no OS packages installed by rule).

Cloud container (Linux x64, Node 24.23.0, provisioned Playwright Chromium) on an archive of exactly this working tree: `./scripts/verify` passed, including 40 Chromium journeys (38 existing + 2 new). Desktop 1440 and mobile 390 screenshots of the recovery screen match the landing references: same night background, sunset title with skew and pink shadow, one pink primary action with glow, flat error alert with icon + words, mono context label; fonts Archivo, Instrument Sans and JetBrains Mono loaded; no horizontal scroll at 390 px; keyboard order download → reload → home link with a visible cyan focus ring. The only console error is the deliberate `?debug=crash` error that React reports. The recovery screen has no navigation bar on purpose: it renders outside the router so that a broken route cannot break it too.

Review: the fallback depends only on React, the shared Button and localStorage; the log stores no form text, saved data or query strings (unit and browser tests assert this). No deployment was performed; deployment checks stay open in docs/production-readiness.html.
