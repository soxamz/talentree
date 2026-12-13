import { describe, expect, it } from "vitest";
import { day } from "@/config/dashboard";
import {
  balance,
  canJoin,
  match,
  progress,
  stalled,
  streak,
  teachingImpact,
} from "@/lib/dashboard";
import { seed } from "@/server/demo/seed";
import { dashboard, ownedSession } from "@/server/services/dashboard";
import { actionSchema, applyAction } from "@/server/services/dashboard-actions";

const now = Date.UTC(2026, 11, 13, 8);
describe("dashboard projections", () => {
  it("isolates swaps, goals, sessions, check-ins, time and activity", () => {
    const db = seed(now);
    const noor = dashboard(db, "noor", now);
    expect(noor).toMatchObject({
      requests: [],
      goals: [],
      upcoming: [],
      past: [],
      activity: [],
      chats: [],
      pairs: [],
      certificates: [],
      stats: { learned: 0, taught: 0, streak: 0, active: 0 },
    });
    expect(
      dashboard(db, "mira", now).requests.map((item) => item.id),
    ).toContain("swap-aya");
    expect(dashboard(db, "aya", now)).toMatchObject({
      goals: [{ skill: "Guitar" }],
      upcoming: [],
      activity: [],
      certificates: [],
    });
    expect(() => dashboard(db, "unknown", now)).toThrow("Sign in");
  });
  it("gates session and calendar reads by participant and acceptance", () => {
    const db = seed(now);
    expect(ownedSession(db, "jo", "python-next").skill).toBe("Python");
    expect(() => ownedSession(db, "noor", "python-next")).toThrow(
      "Session unavailable",
    );
    db.swaps[0].status = "pending";
    expect(() => ownedSession(db, "jo", "python-next")).toThrow(
      "Session unavailable",
    );
  });
  it("rejects unrelated mutations, invalid input and stale offers", () => {
    const db = seed(now);
    const request = {
      kind: "request",
      id: "swap-aya",
      revision: 0,
      decision: "accept",
    } as const;
    expect(actionSchema.safeParse({ ...request, revision: -1 }).success).toBe(
      false,
    );
    expect(() => applyAction(db, "noor", request, now)).toThrow(
      "Request unavailable",
    );
    expect(() => applyAction(db, "aya", request, now)).toThrow(
      "no longer awaiting",
    );
    expect(() =>
      applyAction(
        db,
        "noor",
        { kind: "milestone", goal: "python", item: "loops", done: true },
        now,
      ),
    ).toThrow("Milestone unavailable");
    expect(() =>
      applyAction(db, "aya", { kind: "chat", id: "swap-aya", text: "Hi" }, now),
    ).toThrow("Conversation unavailable");
    expect(() =>
      applyAction(
        db,
        "noor",
        { kind: "checkin", id: "python-last", note: "Note", confidence: 4 },
        now,
      ),
    ).toThrow("Session unavailable");
    expect(applyAction(db, "mira", request, now)).toEqual(
      new Set(["mira", "aya"]),
    );
    expect(
      dashboard(db, "mira", now).requests.find((item) => item.id === "swap-aya")
        ?.status,
    ).toBe("accepted");
    expect(() => applyAction(db, "mira", request, now)).toThrow(
      "no longer awaiting",
    );
  });
  it("updates the skill score and records only a single snapshot on retries", () => {
    const db = seed(now);
    const action = {
      kind: "milestone",
      goal: "python",
      item: "loops",
      done: true,
    } as const;
    const score = dashboard(db, "mira", now).goals[0].score;
    const count = db.snapshots.length;
    applyAction(db, "mira", action, now);
    applyAction(db, "mira", action, now);
    expect(dashboard(db, "mira", now).goals[0].score).toBeGreaterThan(score);
    expect(db.snapshots).toHaveLength(count + 1);
  });
});
describe("dashboard formulas", () => {
  it("bounds progress, detects two-week stalls and counts timezone-local days", () => {
    const { goals } = seed(now);
    expect(progress(goals[0], 4)).toBe(44);
    expect(stalled({ ...goals[0], updated: now - 14 * day }, now)).toBe(true);
    expect(stalled({ ...goals[0], updated: now - 14 * day + 1 }, now)).toBe(
      false,
    );
    expect(
      streak([now - day, now - day, now - 2 * day], now, "Asia/Kolkata"),
    ).toBe(2);
    expect(streak([], now, "UTC")).toBe(0);
  });
  it("calculates reciprocal time without inventing hours", () => {
    const rows = [
      { teacher: "mira", learner: "jo", minutes: 45 },
      { teacher: "jo", learner: "mira", minutes: 30 },
    ];
    expect(balance(rows, "mira")).toMatchObject({
      taught: 45,
      learned: 30,
      share: 60,
      reciprocity: 80,
      nudge: null,
    });
    expect(balance([], "noor").reciprocity).toBeNull();
  });
  it("prefers mutual fits, suppresses small teaching cohorts and enforces the join window", () => {
    const db = seed(now);
    expect(match(db.users[0], db.users[1])?.score).toBeGreaterThan(
      match(db.users[0], db.users[5])?.score ?? 100,
    );
    expect(teachingImpact(db.goals, "mira")).toBeCloseTo(2 / 3);
    expect(teachingImpact(db.goals, "jo")).toBeNull();
    const session = db.sessions[0];
    expect(canJoin(session, session.start - 600_001)).toBe(false);
    expect(canJoin(session, session.start - 600_000)).toBe(true);
    expect(canJoin(session, session.start + session.minutes * 60_000)).toBe(
      false,
    );
  });
});
