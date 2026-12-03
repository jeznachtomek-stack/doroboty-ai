import { describe, expect, it } from "vitest";
import { initialState, transition, stateSchema, type State } from "./model";
const time = "2026-11-03T10:00:00.000Z";
function as(state: State, id: string) {
  return transition(state, { type: "select_person", id });
}
function submitted() {
  const s = as(initialState(), "candidate-anna");
  return transition(
    s,
    {
      type: "submit",
      jobId: s.jobs[0].id,
      notes: "Original notes",
      generated: "Generated copy",
      answer: "Approved application with sufficient context.",
      consent: true,
    },
    time,
    "application-anna",
  );
}
describe("coherent browser scenario", () => {
  it("requires approval and prevents duplicate applications", () => {
    const s = as(initialState(), "candidate-anna");
    const input = {
      type: "submit" as const,
      jobId: s.jobs[0].id,
      notes: "",
      generated: "",
      answer: "Approved application with sufficient context.",
      consent: false,
    };
    expect(() => transition(s, input, time)).toThrow("Zatwierdź");
    expect(() => transition(submitted(), { ...input, consent: true }, time)).toThrow("już wysłana");
    expect(s.applications).toHaveLength(1);
  });
  it("preserves approved sources while profile and notes evolve", () => {
    const s = submitted();
    const app = s.applications.at(-1)!;
    const changed = transition(s, {
      type: "profile",
      value: {
        name: "Updated Name",
        headline: "Updated Headline",
        bio: "Changed",
        location: "Wrocław",
      },
    });
    expect(changed.applications.at(-1)).toEqual(app);
    expect(app.candidateName).toBe("Anna Kowalska");
    expect(app.sourceNotes).toBe("Original notes");
    expect(app.generatedAnswer).toBe("Generated copy");
  });
  it("supports employer review through conversation and continuation without skipping stages", () => {
    let s = as(submitted(), "employer-brightlabs");
    expect(() =>
      transition(
        s,
        { type: "stage", applicationId: "application-anna", stage: "continued", note: "" },
        time,
      ),
    ).toThrow();
    for (const stage of [
      "reviewed",
      "interview_invited",
      "first_conversation_held",
      "continued",
      "hired",
    ] as const)
      s = transition(
        s,
        { type: "stage", applicationId: "application-anna", stage, note: "Employer note" },
        time,
      );
    expect(s.applications.at(-1)?.stage).toBe("hired");
    expect(s.applications.at(-1)?.events).toHaveLength(6);
  });
  it("rejects another employer’s stage writes and another candidate’s withdrawal", () => {
    expect(() =>
      transition(
        as(submitted(), "employer-northstar"),
        { type: "stage", applicationId: "application-anna", stage: "reviewed", note: "" },
        time,
      ),
    ).toThrow();
    expect(() =>
      transition(
        as(submitted(), "candidate-marek"),
        { type: "withdraw", applicationId: "application-anna" },
        time,
      ),
    ).toThrow();
  });
  it("makes withdrawal terminal and keeps drafts and saved jobs person-specific", () => {
    let s = submitted();
    s = transition(s, { type: "withdraw", applicationId: "application-anna" }, time);
    expect(() =>
      transition(
        as(s, "employer-brightlabs"),
        { type: "stage", applicationId: "application-anna", stage: "reviewed", note: "" },
        time,
      ),
    ).toThrow();
    s = transition(s, {
      type: "draft",
      jobId: s.jobs[1].id,
      notes: "Notes",
      generated: "Output",
      answer: "Edited",
    });
    s = transition(s, { type: "toggle_saved", jobId: s.jobs[1].id });
    expect(s.drafts[0].candidateId).toBe("candidate-anna");
    expect(s.saved[0].candidateId).toBe("candidate-anna");
  });
  it("validates broken references, duplicate submissions and invalid histories on import", () => {
    const s = submitted();
    s.applications.push({ ...s.applications.at(-1)!, id: "another-id" });
    expect(stateSchema.safeParse(s).success).toBe(false);
    const broken = submitted();
    broken.applications.at(-1)!.events.push({ stage: "hired", at: time, note: "" });
    broken.applications.at(-1)!.stage = "hired";
    expect(stateSchema.safeParse(broken).success).toBe(false);
    const unknown = initialState();
    unknown.jobs[0].companyId = "missing";
    expect(stateSchema.safeParse(unknown).success).toBe(false);
  });
  it("only publishes own-company jobs and keeps submitted job snapshots unchanged", () => {
    const state = as(submitted(), "employer-brightlabs");
    const updated = { ...state.jobs[0], title: "Updated public role" };
    const result = transition(state, { type: "publish", job: updated });
    expect(result.jobs[0].title).toBe("Updated public role");
    expect(result.applications.at(-1)?.jobTitle).toBe("AI Product Manager");
    expect(() =>
      transition(as(state, "employer-northstar"), { type: "publish", job: updated }),
    ).toThrow();
    expect(() =>
      transition(state, { type: "publish", job: { ...updated, salaryMin: 500, salaryMax: 1 } }),
    ).toThrow();
  });
});

describe("P9 reservation offer", () => {
  const employer = () => as(initialState(), "employer-brightlabs");
  const moveTo = (s: State, stages: Parameters<typeof transition>[1][]) =>
    stages.reduce(
      (acc, action, index) => transition(acc, action, `2026-12-0${index + 1}T10:00:00.000Z`),
      s,
    );
  const toContinued = ["reviewed", "interview_invited", "first_conversation_held", "continued"].map(
    (stage) => ({
      type: "stage" as const,
      applicationId: "application-example",
      stage: stage as "reviewed",
      note: "",
    }),
  );

  it("offers the reservation once per company at the first „Kolejny etap”", () => {
    const before = moveTo(employer(), toContinued.slice(0, 3));
    expect(before.reservations).toEqual([]);
    const s = moveTo(employer(), toContinued);
    expect(s.reservations).toHaveLength(1);
    expect(s.reservations[0]).toMatchObject({
      companyId: "10000000-0000-4000-8000-000000000001",
      jobId: s.jobs[0].id,
      trigger: "continued",
      status: "offered",
    });
    const again = transition(s, { type: "reservation_day21", jobId: s.jobs[3].id });
    expect(again.reservations).toEqual(s.reservations);
  });

  it("records a reservation, a decline with reason and a changed decision", () => {
    const s = moveTo(employer(), toContinued);
    const reserved = transition(s, { type: "reservation_reserve" }, time);
    expect(reserved.reservations[0]).toMatchObject({ status: "reserved", decidedAt: time });
    expect(() => transition(reserved, { type: "reservation_reserve" })).toThrow();
    const reopened = transition(reserved, { type: "reservation_reopen" });
    expect(reopened.reservations[0]).toMatchObject({ status: "offered", decidedAt: null });
    const declined = transition(reopened, {
      type: "reservation_decline",
      reason: "other",
      text: "Rekrutujemy przez agencję",
    });
    expect(declined.reservations[0]).toMatchObject({
      status: "declined",
      reason: "other",
      reasonText: "Rekrutujemy przez agencję",
    });
    const plain = transition(transition(declined, { type: "reservation_reopen" }), {
      type: "reservation_decline",
      reason: "no_role",
      text: "ignored",
    });
    expect(plain.reservations[0]).toMatchObject({ reason: "no_role", reasonText: "" });
  });

  it("keeps candidates, other companies and missing offers out", () => {
    const s = employer();
    expect(() => transition(s, { type: "reservation_reserve" })).toThrow();
    const candidate = as(moveTo(employer(), toContinued), "candidate-anna");
    expect(() => transition(candidate, { type: "reservation_reserve" })).toThrow();
    const northstar = as(moveTo(employer(), toContinued), "employer-northstar");
    expect(() => transition(northstar, { type: "reservation_reserve" })).toThrow();
    expect(() =>
      transition(northstar, { type: "reservation_day21", jobId: s.jobs[0].id }),
    ).toThrow();
  });

  it("prepares the test scenario and accepts version-1 saves without reservations", () => {
    const s = transition(moveTo(employer(), toContinued), {
      type: "reservation_prepare",
      applicationId: "application-example",
    });
    const app = s.applications[0];
    expect(app.stage).toBe("first_conversation_held");
    expect(app.events.map((x) => x.stage)).toEqual([
      "submitted",
      "reviewed",
      "interview_invited",
      "first_conversation_held",
    ]);
    expect(s.reservations).toEqual([]);
    const legacy: Record<string, unknown> = structuredClone(initialState());
    delete legacy.reservations;
    expect(stateSchema.parse(legacy).reservations).toEqual([]);
    const broken = structuredClone(moveTo(employer(), toContinued));
    broken.reservations.push({ ...broken.reservations[0] });
    expect(() => stateSchema.parse(broken)).toThrow();
  });
});
