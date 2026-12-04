/**
 * P9 moderator log: local only (no network), read and exported only from the `?debug` panel.
 * Kept outside the scenario state so imports, exports and resets of the scenario stay unchanged.
 */
export const RESERVATION_LOG_KEY = "doroboty.p9.events.v1";
const MAX_EVENTS = 500;

export type ReservationEvent = {
  at: string;
  type:
    | "offer_shown"
    | "confirm_opened"
    | "confirm_back"
    | "terms_checked"
    | "terms_unchecked"
    | "reserve_submitted"
    | "reserved"
    | "decline_opened"
    | "decline_back"
    | "decline_reason"
    | "decline_saved"
    | "decision_changed"
    | "save_failed"
    | "retry"
    | "scenario_prepared"
    | "day21_simulated";
  companyId: string;
  jobId: string;
  detail?: string;
};

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readReservationLog(): ReservationEvent[] {
  try {
    const raw = storage()?.getItem(RESERVATION_LOG_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as ReservationEvent[]) : [];
  } catch {
    return [];
  }
}

export function logReservationEvent(event: Omit<ReservationEvent, "at">) {
  try {
    const previous = readReservationLog();
    const last = previous.at(-1);
    const at = new Date().toISOString();
    // React development mode mounts twice; one arrival at the offer is one event.
    if (
      event.type === "offer_shown" &&
      last?.type === "offer_shown" &&
      Date.parse(at) - Date.parse(last.at) < 1000
    )
      return;
    const events = [...previous, { at, ...event }];
    storage()?.setItem(RESERVATION_LOG_KEY, JSON.stringify(events.slice(-MAX_EVENTS)));
    window.dispatchEvent(new Event("p9-log"));
  } catch {
    // The log is a moderator aid; a full or blocked storage must not break the offer.
  }
}

export function clearReservationLog() {
  try {
    storage()?.removeItem(RESERVATION_LOG_KEY);
    window.dispatchEvent(new Event("p9-log"));
  } catch {
    // Ignore blocked storage.
  }
}

export function exportReservationLog() {
  const blob = new Blob([JSON.stringify(readReservationLog(), null, 2) + "\n"], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `p9-dziennik-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}
