"use client";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { joinEarlyMinutes } from "@/config/dashboard";
import type { DashboardAction } from "@/server/services/dashboard-actions";

export async function post(url: string, data: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok)
    throw new Error(
      (await response.json().catch(() => null))?.error ?? "Please try again.",
    );
}
export function useAction() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(action: DashboardAction) {
    setBusy(true);
    setError("");
    try {
      await post("/api/dashboard", action);
      router.refresh();
      return true;
    } catch (error) {
      setError(error instanceof Error ? error.message : "Please try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}
export function Theme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("talentree-theme");
    const enabled = saved
      ? saved === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", enabled);
    setDark(enabled);
  }, []);
  return (
    <button
      className="tt-theme"
      type="button"
      aria-label={dark ? "Use light mode" : "Use dark mode"}
      onClick={() => {
        localStorage.setItem("talentree-theme", dark ? "light" : "dark");
        document.documentElement.classList.toggle("dark", !dark);
        setDark(!dark);
      }}
    >
      {dark ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  );
}
export function Live() {
  const router = useRouter();
  useEffect(() => {
    const events = new EventSource("/api/dashboard/events");
    events.onmessage = (event) => {
      if (event.data === "refresh") router.refresh();
    };
    return () => events.close();
  }, [router]);
  return null;
}
export function SignOut() {
  const router = useRouter();
  const [error, setError] = useState("");
  return (
    <>
      <Button
        className="tt-button"
        onClick={async () => {
          try {
            await post("/api/demo/session", { kind: "signout" });
            router.push("/sign-in");
            router.refresh();
          } catch {
            setError("Could not sign out. Try again.");
          }
        }}
      >
        Sign out
      </Button>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
export function Reminder() {
  const [closed, setClosed] = useState(false);
  useEffect(
    () => setClosed(localStorage.getItem("talentree-reminder") === "closed"),
    [],
  );
  if (closed) return null;
  return (
    <aside className="tt-reminder">
      <strong>Talentree is free. Never pay or ask for payment.</strong>
      <a href="#guidelines">Guidelines</a>
      <a href="#report">Report a concern</a>
      <button
        type="button"
        aria-label="Dismiss community reminder"
        onClick={() => {
          localStorage.setItem("talentree-reminder", "closed");
          setClosed(true);
        }}
      >
        ×
      </button>
    </aside>
  );
}
export function MilestoneList({
  goal,
  items,
}: {
  goal: string;
  items: { id: string; title: string; done: boolean }[];
}) {
  const { busy, error, run } = useAction();
  const [pending, setPending] = useState<{ id: string; done: boolean }>();
  useEffect(() => {
    if (
      pending &&
      items.some((item) => item.id === pending.id && item.done === pending.done)
    )
      setPending(undefined);
  }, [items, pending]);
  return (
    <>
      <ul className="tt-checklist">
        {items.map((item) => (
          <li key={item.id}>
            <label>
              <input
                type="checkbox"
                checked={pending?.id === item.id ? pending.done : item.done}
                disabled={busy}
                onChange={async (e) => {
                  const done = e.target.checked;
                  setPending({ id: item.id, done });
                  if (
                    !(await run({
                      kind: "milestone",
                      goal,
                      item: item.id,
                      done,
                    }))
                  )
                    setPending(undefined);
                }}
              />
              <span>{item.title}</span>
            </label>
          </li>
        ))}
      </ul>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
export function Countdown({ expires, now }: { expires: number; now: number }) {
  const [time, setTime] = useState(now);
  useEffect(() => {
    const timer = setInterval(() => setTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const minutes = Math.max(0, Math.ceil((expires - time) / 60_000));
  return (
    <span>
      {!minutes
        ? "Expired"
        : minutes >= 1440
          ? `Expires in ${Math.floor(minutes / 1440)}d ${Math.floor((minutes % 1440) / 60)}h`
          : minutes >= 60
            ? `Expires in ${Math.floor(minutes / 60)}h ${minutes % 60}m`
            : `Expires in ${minutes}m`}
    </span>
  );
}
export function Join({
  id,
  start,
  end,
  now,
}: {
  id: string;
  start: number;
  end: number;
  now: number;
}) {
  const [time, setTime] = useState(now);
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(Date.now());
      if (Date.now() >= end) {
        clearInterval(timer);
        router.refresh();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [end, router]);
  return time >= start - joinEarlyMinutes * 60_000 && time < end ? (
    <a
      className="tt-button"
      href={`/api/dashboard/session?id=${id}&view=join`}
      target="_blank"
      rel="noreferrer"
    >
      Join session <ArrowUpRight size={14} />
    </a>
  ) : (
    <small>{time >= end ? "Session ended" : "Join opens 10 min before"}</small>
  );
}
export function ActionForm({
  label,
  mode,
  id,
  revision,
}: {
  label: string;
  mode: "invite" | "counter" | "checkin" | "report" | "chat";
  id?: string;
  revision?: number;
}) {
  const { busy, error, run } = useAction();
  const [saved, setSaved] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const date = new Date(String(data.get("time"))).getTime();
    const note = String(data.get("note") ?? "");
    let action: DashboardAction;
    switch (mode) {
      case "invite":
        action = { kind: "invite", to: id ?? "", start: date };
        break;
      case "counter":
        action = {
          kind: "request",
          id: id ?? "",
          revision: revision ?? 0,
          decision: "counter",
          start: date,
        };
        break;
      case "checkin":
        action = {
          kind: "checkin",
          id: id ?? "",
          confidence: Number(data.get("confidence")),
          note,
        };
        break;
      case "report": {
        const subject = data.get("subject");
        action = {
          kind: "report",
          subject:
            subject === "Safety" || subject === "Payment solicitation"
              ? subject
              : "Other",
          note,
        };
        break;
      }
      case "chat":
        action = { kind: "chat", id: id ?? "", text: note };
        break;
    }
    if (await run(action)) {
      setSaved(true);
      form.reset();
    }
  }
  return (
    <details className="tt-action">
      <summary>{label}</summary>
      <form onSubmit={submit}>
        {mode === "invite" || mode === "counter" ? (
          <label>
            Proposed time (your device timezone)
            <input type="datetime-local" name="time" required />
          </label>
        ) : (
          <>
            {mode === "checkin" && (
              <label>
                Confidence
                <select name="confidence" defaultValue="3">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            )}
            {mode === "report" && (
              <label>
                Reason
                <select name="subject">
                  <option>Safety</option>
                  <option>Payment solicitation</option>
                  <option>Other</option>
                </select>
              </label>
            )}
            <label>
              {mode === "checkin"
                ? "What did you learn and what will you practise next?"
                : mode === "chat"
                  ? "Message"
                  : "What happened?"}
              <textarea rows={2} name="note" required maxLength={500} />
            </label>
          </>
        )}
        <Button className="tt-button" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Submit"}
        </Button>
        {error && <p role="alert">{error}</p>}
        {saved && <output>Saved.</output>}
      </form>
    </details>
  );
}
export function RequestButtons({
  id,
  revision,
}: {
  id: string;
  revision: number;
}) {
  const { busy, error, run } = useAction();
  return (
    <>
      <div className="tt-actions">
        {(["accept", "decline"] as const).map((decision) => (
          <Button
            key={decision}
            className={`tt-button ${decision === "decline" ? "tt-outline" : ""}`}
            disabled={busy}
            onClick={() => run({ kind: "request", id, revision, decision })}
          >
            {decision === "accept" ? "Accept" : "Decline"}
          </Button>
        ))}
      </div>
      <ActionForm
        label="Suggest time"
        mode="counter"
        id={id}
        revision={revision}
      />
      {error && <p role="alert">{error}</p>}
    </>
  );
}
export function Visibility({ enabled }: { enabled: boolean }) {
  const { busy, error, run } = useAction();
  return (
    <>
      <label className="tt-visibility">
        <input
          type="checkbox"
          checked={enabled}
          disabled={busy}
          onChange={(event) =>
            run({ kind: "visibility", publicProgress: event.target.checked })
          }
        />{" "}
        Show skill progress on my profile
      </label>
      {error && <p role="alert">{error}</p>}
    </>
  );
}
