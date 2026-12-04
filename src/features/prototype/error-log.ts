/**
 * Local error log: no network. It keeps only the error type, a short message and the hash path,
 * never form text or saved scenario data. Visible and exportable in Settings with `?debug`.
 * Reporting errors to the owner is deferred to PostHog (Q4.3).
 */
export const ERROR_LOG_KEY = "doroboty.errors.v1";
export const MAX_ERROR_EVENTS = 50;
export const MAX_MESSAGE_LENGTH = 160;

export type ErrorSource = "render" | "window" | "promise";
export type ErrorEvent = {
  at: string;
  source: ErrorSource;
  name: string;
  message: string;
  route: string;
};

type LogStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function browserStorage(): LogStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function shorten(text: string, max: number) {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

/** Hash path only: query strings can carry user input, so they are dropped. */
export function routeOf(hash: string) {
  return shorten(hash.replace(/^#/, "").split("?")[0] || "/", 120);
}

export function describeError(
  error: unknown,
  source: ErrorSource,
  hash: string,
  now = new Date(),
): ErrorEvent {
  const name =
    error instanceof Error
      ? shorten(error.name || "Error", 60)
      : typeof error === "string"
        ? "String"
        : "Unknown";
  const raw = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  return {
    at: now.toISOString(),
    source,
    name,
    message: shorten(raw, MAX_MESSAGE_LENGTH),
    route: routeOf(hash),
  };
}

export function readErrorLog(storage: LogStorage | null = browserStorage()): ErrorEvent[] {
  try {
    const raw = storage?.getItem(ERROR_LOG_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as ErrorEvent[]) : [];
  } catch {
    return [];
  }
}

export function recordError(
  error: unknown,
  source: ErrorSource,
  storage: LogStorage | null = browserStorage(),
  hash = typeof window === "undefined" ? "" : window.location.hash,
) {
  try {
    const events = [...readErrorLog(storage), describeError(error, source, hash)];
    storage?.setItem(ERROR_LOG_KEY, JSON.stringify(events.slice(-MAX_ERROR_EVENTS)));
  } catch {
    // The log is a diagnostic aid; a full or blocked storage must not cause a second failure.
  }
}

export function clearErrorLog(storage: LogStorage | null = browserStorage()) {
  try {
    storage?.removeItem(ERROR_LOG_KEY);
  } catch {
    // Ignore blocked storage.
  }
}

/** Uncaught errors outside React rendering do not blank the page, but they are worth recording. */
export function installGlobalErrorLogging(target: Window = window) {
  target.addEventListener("error", (event) => recordError(event.error ?? event.message, "window"));
  target.addEventListener("unhandledrejection", (event) => recordError(event.reason, "promise"));
}
