import type { CaptureResult, PostHogConfig } from "posthog-js";

/**
 * Browser analytics (PostHog, EU Cloud). Privacy rules for this prototype:
 * - no cookies or browser storage: identity lives in memory and resets on every page load;
 * - autocapture records clicks and form submits only, never what anyone types;
 * - elements with the `ph-no-capture` class (personal data) are skipped;
 * - query strings are removed from URLs before sending (search phrases are user input);
 * - no session recording, surveys, heatmaps, dead clicks, exceptions, performance or person profiles;
 * - disabled without a key and in automated browsers (Playwright sets navigator.webdriver).
 */
export type AnalyticsEnv = {
  key?: string;
  host?: string;
  automated?: boolean;
};

export function analyticsEnabled({ key, host, automated }: AnalyticsEnv) {
  return Boolean(key?.trim() && host?.trim() && !automated);
}

/** Hash route without its query: `#/oferty/ai-pm?q=x` → `/oferty/ai-pm`. */
export function hashRoute(url: string) {
  const hash = url.includes("#") ? url.slice(url.indexOf("#") + 1) : "";
  const path = hash.split("?")[0] || "/";
  return path.length > 120 ? path.slice(0, 120) : path;
}

/** Same URL without any query string, keeping the hash route. */
export function sanitizeUrl(url: string) {
  if (!url.includes("#")) return url.split("?")[0];
  const base = url.slice(0, url.indexOf("#")).split("?")[0];
  return `${base}#${hashRoute(url)}`;
}

const URL_PROPERTY = /(^\$referrer$|url$)/i;

/**
 * Removes query strings from URL properties, adds `hash_route` and drops repeated pageviews.
 * The app uses hash routing, so the browser path is always `/`. PostHog's Activity, web analytics
 * and paths read `$pathname`, so it is set to the hash route (`/oferty`), otherwise every view
 * would look like the home page.
 */
export function createBeforeSend() {
  let lastPageviewRoute: string | null = null;
  return (event: CaptureResult | null): CaptureResult | null => {
    if (!event) return null;
    const properties = event.properties ?? {};
    for (const [name, value] of Object.entries(properties))
      if (typeof value === "string" && URL_PROPERTY.test(name) && /^https?:\/\//.test(value))
        properties[name] = sanitizeUrl(value);
    const current = properties.$current_url;
    const route = typeof current === "string" ? hashRoute(current) : "/";
    properties.hash_route = route;
    properties.$pathname = route;
    if ("$prev_pageview_pathname" in properties && lastPageviewRoute)
      properties.$prev_pageview_pathname = lastPageviewRoute;
    event.properties = properties;
    if (event.event === "$pageview") {
      // A filter change rewrites only the query of the hash: same route, not a new page.
      if (route === lastPageviewRoute) return null;
      lastPageviewRoute = route;
    }
    return event;
  };
}

export const IGNORED_SELECTORS = [
  ".ph-no-autocapture",
  "[data-ph-no-autocapture]",
  "input",
  "textarea",
  "select",
  "[contenteditable]",
];

export function posthogOptions(host: string): Partial<PostHogConfig> {
  return {
    api_host: host,
    defaults: "2026-01-30",
    persistence: "memory",
    person_profiles: "identified_only",
    capture_pageview: { path: true, hash: true },
    disable_capture_url_hashes: false,
    autocapture: {
      dom_event_allowlist: ["click", "submit"],
      element_allowlist: ["a", "button", "form", "label"],
      css_selector_ignorelist: IGNORED_SELECTORS,
    },
    // Only pageviews and click/submit autocapture: project-level extras stay off here.
    disable_session_recording: true,
    disable_surveys: true,
    capture_heatmaps: false,
    capture_dead_clicks: false,
    capture_exceptions: false,
    capture_performance: false,
    before_send: createBeforeSend(),
  };
}

/** Starts PostHog when configured; loads the library only then, so tests and CI ship nothing. */
export async function initAnalytics(
  env: AnalyticsEnv = {
    key: import.meta.env.VITE_POSTHOG_KEY,
    host: import.meta.env.VITE_POSTHOG_HOST,
    automated: typeof navigator !== "undefined" && navigator.webdriver === true,
  },
) {
  if (!analyticsEnabled(env)) return false;
  try {
    const { default: posthog } = await import("posthog-js");
    posthog.init(env.key!.trim(), posthogOptions(env.host!.trim()));
    return true;
  } catch {
    // Analytics must never break the prototype.
    return false;
  }
}
