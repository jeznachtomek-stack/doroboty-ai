import { describe, expect, it } from "vitest";
import {
  clearErrorLog,
  describeError,
  ERROR_LOG_KEY,
  MAX_ERROR_EVENTS,
  MAX_MESSAGE_LENGTH,
  readErrorLog,
  recordError,
  routeOf,
} from "./error-log";

function memory(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
}

describe("local error log", () => {
  it("keeps the type, a short message and the hash path without its query", () => {
    const event = describeError(
      new TypeError(`Cannot read ${"x".repeat(400)}`),
      "render",
      "#/app/oferty/job-1?note=prywatna%20notatka",
      new Date("2026-12-04T10:00:00Z"),
    );
    expect(event).toMatchObject({
      at: "2026-12-04T10:00:00.000Z",
      source: "render",
      name: "TypeError",
      route: "/app/oferty/job-1",
    });
    expect(event.message.length).toBe(MAX_MESSAGE_LENGTH);
    expect(event.message.endsWith("…")).toBe(true);
    expect(JSON.stringify(event)).not.toContain("prywatna");
  });

  it("handles non-Error values and an empty hash", () => {
    expect(describeError("boom", "promise", "")).toMatchObject({
      name: "String",
      message: "boom",
      route: "/",
    });
    expect(describeError({ secret: "x" }, "window", "#/")).toMatchObject({
      name: "Unknown",
      message: "",
    });
    expect(routeOf("#/oferty?q=llm")).toBe("/oferty");
  });

  it("appends, caps at the newest entries and clears", () => {
    const storage = memory();
    for (let i = 0; i < MAX_ERROR_EVENTS + 5; i++)
      recordError(new Error(`e${i}`), "render", storage, "#/");
    const events = readErrorLog(storage);
    expect(events).toHaveLength(MAX_ERROR_EVENTS);
    expect(events.at(-1)?.message).toBe(`e${MAX_ERROR_EVENTS + 4}`);
    clearErrorLog(storage);
    expect(readErrorLog(storage)).toEqual([]);
  });

  it("survives unreadable or blocked storage", () => {
    expect(readErrorLog(memory({ [ERROR_LOG_KEY]: "{not json" }))).toEqual([]);
    const blocked = {
      getItem: () => null,
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    expect(() => recordError(new Error("x"), "render", blocked, "#/")).not.toThrow();
    expect(() => clearErrorLog(blocked)).not.toThrow();
    expect(readErrorLog(null)).toEqual([]);
  });
});
