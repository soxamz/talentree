import { z } from "zod";
import { day } from "@/config/dashboard";
import { ends, match, progress } from "@/lib/dashboard";
import type { DemoState } from "@/types/dashboard";
import { DashboardError, goalConfidence, ownedSession } from "./dashboard";

const idField = z.string().min(1).max(80);
const noteField = z.string().trim().min(1).max(500);
const timestamp = z.number().int().nonnegative().max(8.64e15);
export const actionSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("milestone"),
    goal: idField,
    item: idField,
    done: z.boolean(),
  }),
  z.object({
    kind: z.literal("request"),
    id: idField,
    revision: z.number().int().nonnegative(),
    decision: z.enum(["accept", "decline", "counter"]),
    start: timestamp.optional(),
  }),
  z.object({ kind: z.literal("invite"), to: idField, start: timestamp }),
  z.object({
    kind: z.literal("checkin"),
    id: idField,
    confidence: z.number().int().min(1).max(5),
    note: noteField,
  }),
  z.object({
    kind: z.literal("report"),
    subject: z.enum(["Safety", "Payment solicitation", "Other"]),
    note: noteField,
  }),
  z.object({ kind: z.literal("visibility"), publicProgress: z.boolean() }),
  z.object({ kind: z.literal("chat"), id: idField, text: noteField }),
]);
export type DashboardAction = z.infer<typeof actionSchema>;

export function applyAction(
  db: DemoState,
  id: string,
  action: DashboardAction,
  now: number,
) {
  const user = db.users.find((person) => person.id === id);
  if (!user) throw new DashboardError("Sign in first.", 401);
  const touched = new Set([id]);
  const notify = (user: string, title: string) => {
    db.notices.push({ user, title, id: crypto.randomUUID(), date: now });
    touched.add(user);
  };
  const future = (start: number | undefined) => {
    if (!start || start <= now || start > now + 90 * day)
      throw new DashboardError("Choose a future time within 90 days.", 400);
    return start;
  };
  switch (action.kind) {
    case "milestone": {
      const goal = db.goals.find(
        (goal) => goal.id === action.goal && goal.learner === id,
      );
      const milestone = goal?.milestones.find((m) => m.id === action.item);
      if (!goal || !milestone)
        throw new DashboardError("Milestone unavailable.");
      if (milestone.done !== action.done) {
        milestone.done = action.done;
        goal.updated = now;
        const confidence = goalConfidence(db, goal);
        db.snapshots.push({
          goal: goal.id,
          date: now,
          score: progress(goal, confidence),
        });
      }
      break;
    }
    case "request": {
      const swap = db.swaps.find(
        (swap) =>
          swap.id === action.id &&
          (swap.sender === id || swap.recipient === id),
      );
      if (!swap) throw new DashboardError("Request unavailable.");
      if (
        swap.status !== "pending" ||
        swap.proposer === id ||
        swap.revision !== action.revision ||
        now >= swap.expires
      ) {
        throw new DashboardError(
          "This offer has changed or is no longer awaiting your response.",
          409,
        );
      }
      if (action.decision === "counter") {
        swap.start = future(action.start);
        swap.proposer = id;
      }
      if (action.decision === "accept") {
        swap.status = "accepted";
        if (swap.start > now) {
          db.sessions.push({
            id: crypto.randomUUID(),
            teacher: swap.teach ? swap.sender : swap.recipient,
            learner: swap.teach ? swap.recipient : swap.sender,
            skill: swap.teach || swap.learn,
            start: swap.start,
            minutes: 45,
            room: crypto.randomUUID(),
          });
        }
      }
      if (action.decision === "decline") swap.status = "declined";
      swap.revision++;
      const other = swap.sender === id ? swap.recipient : swap.sender;
      notify(
        other,
        `${user.name} ${{ accept: "accepted your swap", decline: "declined the swap", counter: "suggested another time" }[action.decision]}`,
      );
      break;
    }
    case "invite": {
      const person = db.users.find((person) => person.id === action.to);
      const suggested = person && match(user, person);
      if (!person || !suggested) throw new DashboardError("Match unavailable.");
      if (
        db.swaps.some(
          (swap) =>
            ((swap.sender === id && swap.recipient === person.id) ||
              (swap.recipient === id && swap.sender === person.id)) &&
            (swap.status === "accepted" ||
              (swap.status === "pending" && swap.expires > now)),
        )
      )
        throw new DashboardError(
          "You already have a swap with this person.",
          409,
        );
      db.swaps.push({
        id: crypto.randomUUID(),
        sender: id,
        proposer: id,
        recipient: person.id,
        learn: suggested.learn,
        teach: suggested.teach ?? "",
        start: future(action.start),
        expires: now + 7 * day,
        revision: 0,
        status: "pending",
      });
      notify(person.id, `${user.name} sent a swap request`);
      break;
    }
    case "checkin": {
      const session = ownedSession(db, id, action.id);
      if (
        now < ends(session) ||
        db.checkins.some((row) => row.session === action.id && row.user === id)
      )
        throw new DashboardError("This check-in is unavailable.", 409);
      db.checkins.push({
        session: session.id,
        user: id,
        date: now,
        note: action.note,
        confidence: action.confidence,
      });
      const goal = db.goals.find(
        (goal) =>
          goal.learner === id &&
          goal.teacher === session.teacher &&
          goal.skill === session.skill,
      );
      if (goal) {
        goal.updated = now;
        db.snapshots.push({
          goal: goal.id,
          date: now,
          score: progress(goal, action.confidence),
        });
      }
      notify(id, "You completed a session check-in");
      break;
    }
    case "report":
      db.reports.push({ user: id, subject: action.subject, note: action.note });
      break;
    case "visibility":
      user.publicProgress = action.publicProgress;
      break;
    case "chat": {
      const swap = db.swaps.find(
        (swap) =>
          swap.id === action.id &&
          swap.status === "accepted" &&
          (swap.sender === id || swap.recipient === id),
      );
      if (!swap) throw new DashboardError("Conversation unavailable.");
      if (/\b(pay me|send money|upi|bank details)\b/i.test(action.text))
        throw new DashboardError(
          "Talentree exchanges are free. Please remove the payment request.",
          400,
        );
      db.messages.push({
        id: crypto.randomUUID(),
        swap: swap.id,
        author: id,
        text: action.text,
      });
      touched.add(swap.sender === id ? swap.recipient : swap.sender);
      break;
    }
  }
  return touched;
}
