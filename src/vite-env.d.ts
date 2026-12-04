/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** PostHog project API key (public by design). Empty or missing disables analytics. */
  readonly VITE_POSTHOG_KEY?: string;
  /** PostHog ingestion host, e.g. https://eu.i.posthog.com. */
  readonly VITE_POSTHOG_HOST?: string;
}
