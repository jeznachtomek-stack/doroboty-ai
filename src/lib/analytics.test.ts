import { describe, expect, it } from "vitest";
import type { CaptureResult } from "posthog-js";
import {
  analyticsEnabled,
  createBeforeSend,
  hashRoute,
  IGNORED_SELECTORS,
  initAnalytics,
  posthogOptions,
  sanitizeUrl,
} from "./analytics";

const BASE = "https://doroboty-ai-dun.vercel.app/";
function event(name: string, url: string, extra: Record<string, unknown> = {}) {
  return { event: name, properties: { $current_url: url, ...extra } } as unknown as CaptureResult;
}

describe("analytics switch", () => {
  it("runs only with a key and host outside automated browsers", () => {
    expect(analyticsEnabled({ key: "phc_x", host: "https://eu.i.posthog.com" })).toBe(true);
    expect(analyticsEnabled({ key: "", host: "https://eu.i.posthog.com" })).toBe(false);
    expect(analyticsEnabled({ key: "phc_x", host: undefined })).toBe(false);
    expect(
      analyticsEnabled({ key: "phc_x", host: "https://eu.i.posthog.com", automated: true }),
    ).toBe(false);
  });

  it("does not load the library when disabled", async () => {
    expect(await initAnalytics({ key: "", host: "" })).toBe(false);
    expect(
      await initAnalytics({ key: "phc_x", host: "https://eu.i.posthog.com", automated: true }),
    ).toBe(false);
  });
});

describe("privacy-safe URLs", () => {
  it("keeps the hash route and drops every query string", () => {
    expect(hashRoute(`${BASE}#/oferty/ai-pm?q=moje%20nazwisko`)).toBe("/oferty/ai-pm");
    expect(hashRoute(BASE)).toBe("/");
    expect(sanitizeUrl(`${BASE}?utm=x#/oferty?q=fraza&page=2`)).toBe(`${BASE}#/oferty`);
    expect(sanitizeUrl(`${BASE}?a=1`)).toBe(BASE);
  });

  it("cleans URL properties, adds hash_route and skips repeated pageviews", () => {
    const beforeSend = createBeforeSend();
    const first = beforeSend(
      event("$pageview", `${BASE}#/oferty?q=Jan%20Kowalski`, {
        $referrer: `${BASE}#/?x=1`,
        $prev_pageview_url: `${BASE}#/app?y=2`,
        $el_text: "Zobacz oferty",
      }),
    );
    expect(first?.properties).toMatchObject({
      $current_url: `${BASE}#/oferty`,
      $pathname: "/oferty",
      $referrer: `${BASE}#/`,
      $prev_pageview_url: `${BASE}#/app`,
      hash_route: "/oferty",
      $el_text: "Zobacz oferty",
    });
    expect(JSON.stringify(first)).not.toContain("Kowalski");
    expect(beforeSend(event("$pageview", `${BASE}#/oferty?q=inna`))).toBeNull();
    expect(beforeSend(event("$autocapture", `${BASE}#/oferty?q=inna`))?.properties.hash_route).toBe(
      "/oferty",
    );
    const next = beforeSend(
      event("$pageview", `${BASE}#/oferty/ai-pm`, { $pathname: "/", $prev_pageview_pathname: "/" }),
    );
    expect(next?.properties).toMatchObject({
      $pathname: "/oferty/ai-pm",
      $prev_pageview_pathname: "/oferty",
      hash_route: "/oferty/ai-pm",
    });
    expect(beforeSend(null)).toBeNull();
  });
});

describe("PostHog options", () => {
  it("uses memory only, no recording, clicks and submits only, and ignores typing fields", () => {
    const options = posthogOptions("https://eu.i.posthog.com");
    expect(options).toMatchObject({
      api_host: "https://eu.i.posthog.com",
      persistence: "memory",
      disable_session_recording: true,
      disable_surveys: true,
      capture_heatmaps: false,
      capture_dead_clicks: false,
      capture_exceptions: false,
      capture_performance: false,
      person_profiles: "identified_only",
      capture_pageview: { path: true, hash: true },
      disable_capture_url_hashes: false,
      autocapture: { dom_event_allowlist: ["click", "submit"] },
    });
    for (const selector of ["input", "textarea", "select", "[contenteditable]"])
      expect(IGNORED_SELECTORS).toContain(selector);
  });
});
