# Prototype data boundary

This static frontend has no trusted server or real authentication. Role-specific UI and local transition checks organize the scenario; anyone using the browser can inspect all stored data. Use synthetic data only.

No API keys, credentials, real CVs or private material belong in frontend source, JSON, localStorage or exports. Exports include private-in-the-UI source/recruiter notes.

The one exception is the PostHog project API key, which is public by design (it can only send events). It is supplied through `VITE_POSTHOG_KEY` at build time (`.env.local` locally, hosting environment variables in production), never written in source. Analytics must not receive typed text or candidate data; see [src/lib/analytics.ts](../src/lib/analytics.ts).

Render imported text through React text nodes, validate imports with shared Zod schemas, reject unsupported versions, duplicate IDs, broken references and oversized files. Never overwrite an unreadable save automatically.
