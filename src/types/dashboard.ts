export type Level = "Beginner" | "Intermediate" | "Expert";
export type Skill = { name: string; level: Level };
export type User = {
  id: string;
  name: string;
  location: string;
  zone: string;
  teaches: Skill[];
  learns: Skill[];
  languages: string[];
  publicProgress: boolean;
};
export type Goal = {
  id: string;
  learner: string;
  teacher: string;
  skill: string;
  title: string;
  baseline: Level;
  level: Level;
  updated: number;
  milestones: { id: string; title: string; done: boolean }[];
};
export type Snapshot = { goal: string; date: number; score: number };
export type Session = {
  id: string;
  learner: string;
  teacher: string;
  skill: string;
  start: number;
  minutes: number;
  room: string;
};
export type Swap = {
  id: string;
  sender: string;
  recipient: string;
  proposer: string;
  teach: string;
  learn: string;
  start: number;
  expires: number;
  revision: number;
  status: "pending" | "accepted" | "declined";
};
export type Entry = { teacher: string; learner: string; minutes: number };
export type Checkin = {
  session: string;
  user: string;
  date: number;
  note: string;
  confidence: number;
};
export type Notice = { user: string; id: string; title: string; date: number };
export type Certificate = {
  id: string;
  user: string;
  skill: string;
  minutes: number;
};
export type Message = {
  id: string;
  swap: string;
  author: string;
  text: string;
};
export type DemoState = {
  users: User[];
  goals: Goal[];
  snapshots: Snapshot[];
  sessions: Session[];
  swaps: Swap[];
  ledger: Entry[];
  checkins: Checkin[];
  notices: Notice[];
  certificates: Certificate[];
  messages: Message[];
  reports: { user: string; subject: string; note: string }[];
};
