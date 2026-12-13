import {
  balance,
  canJoin,
  ends,
  match,
  progress,
  stalled,
  streak,
  teachingImpact,
} from "@/lib/dashboard";
import type { DemoState, Goal } from "@/types/dashboard";

export class DashboardError extends Error {
  constructor(
    message: string,
    public readonly status = 404,
  ) {
    super(message);
  }
}

export function goalConfidence(db: DemoState, goal: Goal) {
  const ids = new Set(
    db.sessions
      .filter(
        (session) =>
          session.learner === goal.learner &&
          session.teacher === goal.teacher &&
          session.skill === goal.skill,
      )
      .map((session) => session.id),
  );
  return db.checkins
    .filter((row) => row.user === goal.learner && ids.has(row.session))
    .sort((a, b) => b.date - a.date)[0]?.confidence;
}

export function dashboard(db: DemoState, id: string, now: number) {
  const people = new Map(db.users.map((person) => [person.id, person]));
  const user = people.get(id);
  if (!user) throw new DashboardError("Sign in to open your dashboard.", 401);
  const name = (id: string) => people.get(id)?.name ?? "Partner";
  const swaps = db.swaps.filter(
    (swap) => swap.sender === id || swap.recipient === id,
  );
  const partner = (swap: (typeof swaps)[number]) =>
    swap.sender === id ? swap.recipient : swap.sender;
  const accepted = swaps.filter((swap) => swap.status === "accepted");
  const matched = new Set(accepted.map(partner));
  const used = new Set(
    swaps
      .filter(
        (s) =>
          s.status === "accepted" ||
          (s.status === "pending" && now < s.expires),
      )
      .map(partner),
  );
  const checkins = db.checkins
    .filter((row) => row.user === id)
    .sort((a, b) => b.date - a.date);
  const checked = new Set(checkins.map((row) => row.session));
  const ownedGoals = db.goals.filter((goal) => goal.learner === id);
  const goalIds = new Set(ownedGoals.map((goal) => goal.id));
  const sessionById = new Map(
    db.sessions.map((session) => [session.id, session]),
  );
  const confidence = new Map<string, number>();
  for (const row of checkins) {
    const session = sessionById.get(row.session);
    if (session?.learner === id) {
      const key = JSON.stringify([session.teacher, session.skill]);
      if (!confidence.has(key)) confidence.set(key, row.confidence);
    }
  }
  const progressByGoal = new Map<string, { date: number; score: number }[]>();
  for (const snapshot of db.snapshots) {
    if (!goalIds.has(snapshot.goal)) continue;
    const list = progressByGoal.get(snapshot.goal) ?? [];
    list.push({ date: snapshot.date, score: snapshot.score });
    progressByGoal.set(snapshot.goal, list);
  }
  const goals = ownedGoals.map((goal) => ({
    id: goal.id,
    skill: goal.skill,
    title: goal.title,
    level: goal.level,
    baseline: goal.baseline,
    milestones: goal.milestones,
    score: progress(
      goal,
      confidence.get(JSON.stringify([goal.teacher, goal.skill])),
    ),
    stalled: stalled(goal, now),
    history: (progressByGoal.get(goal.id) ?? [])
      .sort((a, b) => a.date - b.date)
      .slice(-90),
  }));
  const sessions = db.sessions
    .filter((session) => {
      if (session.learner !== id && session.teacher !== id) return false;
      return matched.has(
        session.learner === id ? session.teacher : session.learner,
      );
    })
    .sort((a, b) => a.start - b.start);
  function sessionView(session: (typeof sessions)[number]) {
    return {
      id: session.id,
      skill: session.skill,
      start: session.start,
      end: ends(session),
      partner: name(session.learner === id ? session.teacher : session.learner),
    };
  }
  const ledger = db.ledger.filter(
    (row) => row.learner === id || row.teacher === id,
  );
  const pairs = new Map<string, typeof ledger>();
  for (const row of ledger) {
    const id2 = row.learner === id ? row.teacher : row.learner;
    const group = pairs.get(id2) ?? [];
    group.push(row);
    pairs.set(id2, group);
  }
  const time = balance(ledger, id);
  const chatIds = new Set(accepted.slice(0, 8).map((swap) => swap.id));
  const messagesBySwap = new Map<string, DemoState["messages"]>();
  for (const message of db.messages) {
    if (!chatIds.has(message.swap)) continue;
    const records = messagesBySwap.get(message.swap) ?? [];
    records.push(message);
    messagesBySwap.set(message.swap, records);
  }
  return {
    user: {
      name: user.name,
      zone: user.zone,
      teaches: user.teaches,
      learns: user.learns,
      publicProgress: user.publicProgress,
    },
    stats: {
      ...time,
      streak: streak(
        checkins.map((row) => row.date),
        now,
        user.zone,
      ),
      active: accepted.length,
    },
    goals,
    upcoming: sessions
      .filter((session) => ends(session) > now)
      .slice(0, 3)
      .map(sessionView),
    past: sessions
      .filter((session) => ends(session) <= now && !checked.has(session.id))
      .slice(-3)
      .reverse()
      .map(sessionView),
    requests: swaps
      .sort((a, b) => b.start - a.start)
      .slice(0, 12)
      .map((swap) => ({
        id: swap.id,
        partner: name(partner(swap)),
        direction: swap.sender === id ? "Outgoing" : "Incoming",
        start: swap.start,
        expires: swap.expires,
        revision: swap.revision,
        teach: swap.teach,
        learn: swap.learn,
        status:
          swap.status === "pending" && now >= swap.expires
            ? "expired"
            : swap.status,
        canRespond:
          swap.proposer !== id &&
          swap.status === "pending" &&
          now < swap.expires,
      })),
    pairs: Array.from(pairs, ([other, rows]) => ({
      id: other,
      name: name(other),
      ...balance(rows, id),
    })),
    matches: db.users
      .flatMap((person) => {
        const score = used.has(person.id) ? null : match(user, person);
        return score
          ? [
              {
                id: person.id,
                name: person.name,
                location: person.location,
                ...score,
              },
            ]
          : [];
      })
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
      .slice(0, 3),
    impact: user.teaches.length
      ? { average: teachingImpact(db.goals, id) }
      : null,
    badges: [
      checkins.length > 0 ? "First reflection" : null,
      time.taught >= 60 ? "Skill sharer" : null,
      goals.some((goal) => goal.score === 100) ? "Goal keeper" : null,
    ].filter(Boolean),
    certificates: db.certificates
      .filter((certificate) => certificate.user === id)
      .map(({ id, skill, minutes }) => ({ id, skill, minutes })),
    activity: db.notices
      .filter((notice) => notice.user === id)
      .sort((a, b) => b.date - a.date)
      .slice(0, 6)
      .map(({ id, title, date }) => ({ id, title, date })),
    chats: accepted.slice(0, 8).map((swap) => ({
      id: swap.id,
      partner: name(partner(swap)),
      messages: (messagesBySwap.get(swap.id) ?? [])
        .slice(-10)
        .map((message) => ({
          id: message.id,
          author: message.author === id ? "You" : name(message.author),
          text: message.text,
        })),
    })),
  };
}
export type Dashboard = ReturnType<typeof dashboard>;

export function ownedSession(db: DemoState, id: string, sessionId: string) {
  const session = db.sessions.find(
    (row) => row.id === sessionId && (row.teacher === id || row.learner === id),
  );
  if (
    !session ||
    !db.swaps.some(
      (swap) =>
        swap.status === "accepted" &&
        ((swap.sender === session.teacher &&
          swap.recipient === session.learner) ||
          (swap.recipient === session.teacher &&
            swap.sender === session.learner)),
    )
  ) {
    throw new DashboardError("Session unavailable.");
  }
  return session;
}

export function joinRoom(
  db: DemoState,
  id: string,
  sessionId: string,
  now: number,
) {
  const session = ownedSession(db, id, sessionId);
  if (!canJoin(session, now))
    throw new DashboardError(
      "The room opens 10 minutes before the session and closes when it ends.",
      409,
    );
  return `https://meet.jit.si/Talentree-${session.room}`;
}
