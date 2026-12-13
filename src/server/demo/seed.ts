import { day } from "@/config/dashboard";
import type { DemoState, Goal, User } from "@/types/dashboard";

const skill = (name: string) => ({ name, level: "Beginner" as const });
function person(
  id: string,
  name: string,
  teach: string[],
  learn: string[],
  location = "Bengaluru area",
): User {
  return {
    id,
    name,
    location,
    zone: "Asia/Kolkata",
    teaches: teach.map(skill),
    learns: learn.map(skill),
    languages: ["English"],
    publicProgress: false,
  };
}

export function seed(now: number): DemoState {
  const maya = person("mira", "Mira", ["Guitar"], ["Python", "Ceramics"]);
  const jo = person("jo", "Jo", ["Python"], ["Guitar"], "Pune area");
  const users = [
    maya,
    jo,
    person("noor", "Noor", [], []),
    person("aya", "Aya", ["Python"], ["Guitar"], "Delhi area"),
    person("sam", "Sam", ["Ceramics"], ["Guitar"]),
    person("leo", "Leo", ["Python"], ["Photography"]),
    person("dia", "Dia", ["Watercolour"], ["Guitar"]),
    person("ren", "Ren", ["Ceramics"], ["Guitar"], "Mumbai area"),
    person("lia", "Lia", ["Python"], ["Guitar"], "Kochi area"),
  ];
  const goals: Goal[] = [
    {
      id: "python",
      learner: "mira",
      teacher: "jo",
      skill: "Python",
      title: "Write a script that runs on its own",
      baseline: "Beginner",
      level: "Intermediate",
      updated: now - 3 * day,
      milestones: [
        { id: "variables", title: "Use variables and strings", done: true },
        { id: "loops", title: "Write your first for-loop", done: false },
        { id: "script", title: "Run a script from the terminal", done: false },
      ],
    },
    {
      id: "ceramics",
      learner: "mira",
      teacher: "sam",
      skill: "Ceramics",
      title: "Make a small pinch bowl",
      baseline: "Beginner",
      level: "Beginner",
      updated: now - 16 * day,
      milestones: [
        { id: "clay", title: "Prepare the clay", done: true },
        { id: "bowl", title: "Shape a small bowl", done: false },
      ],
    },
    ...["jo", "aya", "dia"].map(
      (learner, index): Goal => ({
        id: `guitar-${learner}`,
        learner,
        teacher: "mira",
        skill: "Guitar",
        title: "Play a song with three chords",
        baseline: "Beginner",
        level: index === 2 ? "Beginner" : "Intermediate",
        updated: now - day,
        milestones: [
          { id: "chord", title: "Play a clean G chord", done: true },
          { id: "song", title: "Play the song", done: false },
        ],
      }),
    ),
  ];
  return {
    users,
    goals,
    snapshots: goals.flatMap((goal) =>
      [51, 27, 20, 13, 6, 2].map((ago, i) => ({
        goal: goal.id,
        date: now - ago * day,
        score: [5, 12, 18, 27, 36, 44][i],
      })),
    ),
    swaps: [
      {
        id: "swap-jo",
        sender: "mira",
        recipient: "jo",
        proposer: "mira",
        teach: "Guitar",
        learn: "Python",
        status: "accepted",
        start: now + day,
        expires: now + day,
        revision: 0,
      },
      {
        id: "swap-sam",
        sender: "mira",
        recipient: "sam",
        proposer: "mira",
        teach: "Guitar",
        learn: "Ceramics",
        status: "accepted",
        start: now + day,
        expires: now + day,
        revision: 0,
      },
      {
        id: "swap-aya",
        sender: "aya",
        recipient: "mira",
        proposer: "aya",
        teach: "Python",
        learn: "Guitar",
        status: "pending",
        start: now + 2 * day,
        expires: now + 4 * day,
        revision: 0,
      },
      {
        id: "swap-dia",
        sender: "mira",
        recipient: "dia",
        proposer: "mira",
        teach: "Guitar",
        learn: "Watercolour",
        status: "pending",
        start: now + 3 * day,
        expires: now + 5 * day,
        revision: 0,
      },
    ],
    sessions: [
      {
        id: "python-next",
        teacher: "jo",
        learner: "mira",
        skill: "Python",
        start: now + day,
        minutes: 45,
        room: crypto.randomUUID(),
      },
      {
        id: "guitar-next",
        teacher: "mira",
        learner: "jo",
        skill: "Guitar",
        start: now + 4 * day,
        minutes: 30,
        room: crypto.randomUUID(),
      },
      {
        id: "ceramics-next",
        teacher: "sam",
        learner: "mira",
        skill: "Ceramics",
        start: now + 6 * day,
        minutes: 45,
        room: crypto.randomUUID(),
      },
      {
        id: "python-last",
        teacher: "jo",
        learner: "mira",
        skill: "Python",
        start: now - day,
        minutes: 45,
        room: crypto.randomUUID(),
      },
      ...[0, 1, 2].map((ago) => ({
        id: `history-${ago}`,
        teacher: "jo",
        learner: "mira",
        skill: "Python",
        start: now - ago * day - 3600_000,
        minutes: 45,
        room: crypto.randomUUID(),
      })),
    ],
    ledger: [
      { teacher: "jo", learner: "mira", minutes: 240 },
      { teacher: "mira", learner: "jo", minutes: 180 },
      { teacher: "sam", learner: "mira", minutes: 150 },
      { teacher: "mira", learner: "sam", minutes: 90 },
    ],
    checkins: [0, 1, 2].map((ago) => ({
      user: "mira",
      session: `history-${ago}`,
      confidence: 4,
      date: now - ago * day,
      note: "Practised between sessions.",
    })),
    notices: [
      {
        id: "n1",
        user: "mira",
        title: "Aya proposed a Python and guitar swap",
        date: now - 3 * 3_600_000,
      },
      {
        id: "n2",
        user: "mira",
        title: "Your Python session with Jo is scheduled",
        date: now - day,
      },
      {
        id: "n3",
        user: "jo",
        title: "Your guitar session with Mira is scheduled",
        date: now - day,
      },
    ],
    certificates: [
      {
        id: crypto.randomUUID(),
        user: "mira",
        skill: "Guitar basics",
        minutes: 180,
      },
    ],
    messages: [
      {
        id: "message-demo",
        swap: "swap-jo",
        author: "jo",
        text: "Bring a short idea for a Python script. We can turn it into a loop together.",
      },
    ],
    reports: [],
  };
}
