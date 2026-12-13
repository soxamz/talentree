import {
  day,
  joinEarlyMinutes,
  matchWeights,
  progressWeights,
} from "@/config/dashboard";
import type { Entry, Goal, Level, Session, User } from "@/types/dashboard";

export const levels: Level[] = ["Beginner", "Intermediate", "Expert"];

// Milestones drive the demo score. Level gains and learning confidence contribute separately.
export function progress(goal: Goal, confidence = 1) {
  const completed =
    goal.milestones.filter((m) => m.done).length /
    Math.max(1, goal.milestones.length);
  const gain =
    Math.max(0, levels.indexOf(goal.level) - levels.indexOf(goal.baseline)) /
    Math.max(1, 2 - levels.indexOf(goal.baseline));
  return Math.round(
    100 *
      (completed * progressWeights.milestones +
        gain * progressWeights.level +
        ((Math.min(5, Math.max(1, confidence)) - 1) / 4) *
          progressWeights.confidence),
  );
}

export const stalled = (goal: Goal, now: number) =>
  goal.milestones.some((m) => !m.done) && now - goal.updated >= 14 * day;
export const ends = (session: Session) =>
  session.start + session.minutes * 60_000;
export const canJoin = (session: Session, now: number) =>
  now >= session.start - joinEarlyMinutes * 60_000 && now < ends(session);
export const dateKey = (date: number, zone: string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
export function streak(dates: number[], now: number, zone: string) {
  const days = new Set(dates.map((date) => dateKey(date, zone)));
  const today = Date.parse(dateKey(now, zone));
  let date = today;
  if (!days.has(new Date(date).toISOString().slice(0, 10))) date -= day;
  let count = 0;
  while (days.has(new Date(date).toISOString().slice(0, 10))) {
    count++;
    date -= day;
  }
  return count;
}
export function balance(rows: Entry[], user: string) {
  const taught = rows.reduce(
    (sum, row) => (row.teacher === user ? sum + row.minutes : sum),
    0,
  );
  const learned = rows.reduce(
    (sum, row) => (row.learner === user ? sum + row.minutes : sum),
    0,
  );
  const share =
    taught + learned ? Math.round((100 * taught) / (taught + learned)) : 50;
  return {
    taught,
    learned,
    share,
    reciprocity:
      taught + learned
        ? Math.round((200 * Math.min(taught, learned)) / (taught + learned))
        : null,
    nudge:
      Math.abs(taught - learned) >= 60
        ? "Try taking turns in your next session to bring your time closer together."
        : null,
  };
}
export function match(viewer: User, candidate: User) {
  const learn = candidate.teaches.find((s) =>
    viewer.learns.some((l) => l.name === s.name),
  );
  if (!learn || viewer.id === candidate.id) return null;
  const teach = viewer.teaches.find((s) =>
    candidate.learns.some((l) => l.name === s.name),
  );
  const language = viewer.languages.some((l) =>
    candidate.languages.includes(l),
  );
  const timezone = viewer.zone === candidate.zone;
  // Reciprocal skill overlap has the largest weight. A one-way overlap still qualifies.
  const score =
    matchWeights.forward +
    Number(!!teach) * matchWeights.mutual +
    Number(language) * matchWeights.language +
    Number(timezone) * matchWeights.timezone;
  return {
    learn: learn.name,
    teach: teach?.name,
    score,
    why: [
      teach
        ? `Trade ${teach.name} for ${learn.name}`
        : `Learn ${learn.name} together`,
      language && "shared language",
      timezone && "same time zone",
    ]
      .filter(Boolean)
      .join(" · "),
  };
}
export function teachingImpact(goals: Goal[], teacher: string) {
  const taught = goals.filter((goal) => goal.teacher === teacher);
  if (new Set(taught.map((goal) => goal.learner)).size < 3) return null;
  return (
    taught.reduce(
      (sum, goal) =>
        sum + levels.indexOf(goal.level) - levels.indexOf(goal.baseline),
      0,
    ) / taught.length
  );
}
export const hours = (minutes: number) =>
  (minutes / 60).toLocaleString("en", { maximumFractionDigits: 1 });
