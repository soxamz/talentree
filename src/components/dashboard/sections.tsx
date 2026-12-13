import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Clock3,
  Flame,
  GraduationCap,
  Handshake,
  Sprout,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { hours, levels } from "@/lib/dashboard";
import type { Dashboard } from "@/server/services/dashboard";
import {
  ActionForm,
  Countdown,
  Join,
  MilestoneList,
  RequestButtons,
  SignOut,
  Visibility,
} from "./actions";
import { ProgressChart } from "./chart";

export function Panel({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="tt-panel" id={id} aria-labelledby={`${id}-heading`}>
      <div className="tt-panel-head">
        <h2 id={`${id}-heading`}>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {children}
    </section>
  );
}
function Empty({
  text,
  to = "#matches",
  label = "Find a match",
}: {
  text: string;
  to?: string;
  label?: string;
}) {
  return (
    <div className="tt-empty">
      <Sprout size={22} aria-hidden="true" />
      <p>{text}</p>
      <a href={to}>
        {label} <ArrowUpRight size={14} />
      </a>
    </div>
  );
}
export function Stats({ stats }: { stats: Dashboard["stats"] }) {
  const cards = [
    { label: "Hours learned", value: hours(stats.learned), Icon: BookOpen },
    { label: "Hours taught", value: hours(stats.taught), Icon: GraduationCap },
    {
      label: "Current streak",
      value: `${stats.streak} ${stats.streak === 1 ? "day" : "days"}`,
      Icon: Flame,
    },
    { label: "Active swaps", value: stats.active, Icon: Handshake },
  ];
  return (
    <dl className="tt-stats">
      {cards.map(({ label, value, Icon }) => (
        <div key={label}>
          <dt>
            {label}
            <Icon size={17} aria-hidden="true" />
          </dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
export function History({ data, now }: { data: Dashboard; now: number }) {
  return (
    <Panel
      id="progress"
      title="Progress over time"
      description="A record of what you’ve learned."
    >
      {data.goals.length ? (
        <ProgressChart series={data.goals} now={now} zone={data.user.zone} />
      ) : (
        <Empty text="Your progress will appear after you start a goal." />
      )}
    </Panel>
  );
}
export function Overview({ goals }: { goals: Dashboard["goals"] }) {
  return (
    <Panel id="overview" title="Skills in progress">
      {goals.length ? (
        <div className="tt-skill-grid">
          {goals.map((goal) => (
            <article className="tt-skill" key={goal.id}>
              <div className="tt-skill-top">
                <div>
                  <h3>{goal.skill}</h3>
                  <p>
                    {goal.baseline} → {goal.level}
                  </p>
                </div>
                <span
                  className="tt-ring"
                  style={{
                    background: `conic-gradient(var(--tt-green) ${goal.score}%, var(--tt-rule) 0)`,
                  }}
                  role="img"
                  aria-label={`${goal.score}% progress`}
                >
                  <span>{goal.score}%</span>
                </span>
              </div>
              <ol className="tt-levels" aria-label="Skill level">
                {levels.map((level, index) => (
                  <li
                    key={level}
                    className={
                      index <= levels.indexOf(goal.level) ? "tt-level-done" : ""
                    }
                    aria-current={level === goal.level ? "step" : undefined}
                  >
                    {level}
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      ) : (
        <Empty text="You haven’t started learning a skill yet." />
      )}
    </Panel>
  );
}
export function Goals({ goals }: { goals: Dashboard["goals"] }) {
  return (
    <Panel id="goals" title="Goals & milestones">
      {goals.length ? (
        goals.map((goal, index) => (
          <details
            className="tt-goal"
            key={goal.id}
            open={index === 0 || goal.stalled}
          >
            <summary>
              <span>{goal.skill}</span>
              <small>
                {goal.milestones.filter((m) => m.done).length}/
                {goal.milestones.length} done
              </small>
            </summary>
            <h3>{goal.title}</h3>
            <MilestoneList goal={goal.id} items={goal.milestones} />
            {goal.stalled && (
              <p className="tt-note">
                It’s been two weeks since this goal moved. Try a smaller
                milestone or ask your partner to practise together.
              </p>
            )}
          </details>
        ))
      ) : (
        <Empty text="Make your first goal with a swap partner." />
      )}
    </Panel>
  );
}
export function Sessions({ data, now }: { data: Dashboard; now: number }) {
  const date = new Intl.DateTimeFormat("en", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: data.user.zone,
  });
  return (
    <Panel
      id="sessions"
      title="Upcoming sessions"
      description={data.user.zone.replaceAll("_", " ").replace("/", " · ")}
    >
      {data.upcoming.length ? (
        <ul className="tt-list">
          {data.upcoming.map((session) => (
            <li key={session.id}>
              <div className="tt-row">
                <span className="tt-icon">
                  <CalendarDays size={18} />
                </span>
                <div>
                  <h3>
                    {session.skill} with {session.partner}
                  </h3>
                  <time dateTime={new Date(session.start).toISOString()}>
                    {date.format(session.start)}
                  </time>
                </div>
              </div>
              <div className="tt-session-actions">
                <Join {...session} now={now} />
                <a href={`/api/dashboard/session?id=${session.id}&view=ics`}>
                  .ics
                </a>
                <a
                  href={`/api/dashboard/session?id=${session.id}&view=calendar`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Google Calendar
                </a>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty text="No sessions yet." />
      )}
      {data.past.map((session) => (
        <div key={session.id} className="tt-note">
          <strong>
            {session.skill} with {session.partner}
          </strong>
          <ActionForm
            label="Complete check-in"
            mode="checkin"
            id={session.id}
          />
        </div>
      ))}
    </Panel>
  );
}
export function Requests({
  requests,
  now,
  zone,
}: {
  requests: Dashboard["requests"];
  now: number;
  zone: string;
}) {
  const date = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: zone,
  });
  return (
    <Panel id="requests" title="Swap requests">
      {requests.length ? (
        <ul className="tt-list">
          {requests.map((request) => (
            <li key={request.id}>
              <div className="tt-split">
                <h3>{request.partner}</h3>
                <span className="tt-pill" data-status={request.status}>
                  {request.status}
                </span>
              </div>
              <p>
                {request.direction} ·{" "}
                {[request.teach, request.learn].filter(Boolean).join(" ↔ ")}
              </p>
              {request.status === "pending" && (
                <small>
                  <time dateTime={new Date(request.start).toISOString()}>
                    {date.format(request.start)}
                  </time>{" "}
                  · <Countdown expires={request.expires} now={now} />
                </small>
              )}
              {request.canRespond && (
                <RequestButtons id={request.id} revision={request.revision} />
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Empty text="No incoming or outgoing requests yet." />
      )}
    </Panel>
  );
}
export function Balance({ data }: { data: Dashboard }) {
  return (
    <Panel id="balance" title="Time balance">
      <p className="tt-note">
        Reciprocity{" "}
        <strong>
          {data.stats.reciprocity === null ? "—" : `${data.stats.reciprocity}%`}
        </strong>{" "}
        <span title="Twice the smaller time total divided by total time shared.">
          ⓘ
        </span>
      </p>
      {data.pairs.length ? (
        <ul className="tt-list">
          {data.pairs.map((pair) => (
            <li key={pair.id}>
              <h3>{pair.name}</h3>
              <div
                className="tt-balance"
                style={{
                  background: `linear-gradient(to right,var(--tt-green) ${pair.share}%,var(--tt-peach) ${pair.share}%)`,
                }}
                aria-hidden="true"
              />
              <p>
                {hours(pair.taught)}h taught · {hours(pair.learned)}h learned
              </p>
              {pair.nudge && <small>{pair.nudge}</small>}
            </li>
          ))}
        </ul>
      ) : (
        <Empty text="Time shared with a partner will appear here." />
      )}
    </Panel>
  );
}
export function Matches({ matches }: { matches: Dashboard["matches"] }) {
  return (
    <Panel id="matches" title="Top matches">
      {matches.length ? (
        <ul className="tt-list">
          {matches.map((match) => (
            <li key={match.id}>
              <div className="tt-split">
                <h3>{match.name}</h3>
                <span className="tt-pill tt-match">{match.score}% match</span>
              </div>
              <p>{match.location}</p>
              <small>{match.why}</small>
              <div className="tt-actions">
                <Link href={`/members/${match.id}`}>
                  View profile <ArrowUpRight size={13} />
                </Link>
              </div>
              <ActionForm mode="invite" id={match.id} label="Send request" />
            </li>
          ))}
        </ul>
      ) : (
        <Empty
          text="No compatible partners in your demo feed yet."
          to="#profile"
          label="Review your profile"
        />
      )}
    </Panel>
  );
}
export function Achievements({ data }: { data: Dashboard }) {
  return (
    <Panel id="achievements" title="Achievements">
      {data.badges.length || data.certificates.length ? (
        <>
          <div className="tt-badges">
            {data.badges.map((badge) => (
              <span key={badge} className="tt-pill">
                <Sprout size={14} />
                {badge}
              </span>
            ))}
          </div>
          <ul className="tt-list">
            {data.certificates.map((certificate) => (
              <li key={certificate.id}>
                <h3>{certificate.skill}</h3>
                <p>{hours(certificate.minutes)} hours · Demo certificate</p>
                <Link href={`/certificates/${certificate.id}`}>
                  View and share <ArrowUpRight size={13} />
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Empty
          text="Your badges and certificates will appear as you learn."
          to="#progress"
          label="View progress"
        />
      )}
    </Panel>
  );
}
export function Activity({
  activity,
  zone,
}: {
  activity: Dashboard["activity"];
  zone: string;
}) {
  const format = new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    timeZone: zone,
  });
  return (
    <Panel id="activity" title="Recent activity">
      {activity.length ? (
        <ul className="tt-list">
          {activity.map((item) => (
            <li key={item.id} className="tt-row">
              <span className="tt-icon">
                <Clock3 size={16} />
              </span>
              <div>
                <h3>{item.title}</h3>
                <time dateTime={new Date(item.date).toISOString()}>
                  {format.format(item.date)}
                </time>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty text="You’re all caught up." />
      )}
    </Panel>
  );
}
export function Impact({
  impact,
}: {
  impact: NonNullable<Dashboard["impact"]>;
}) {
  return (
    <Panel id="impact" title="Teaching impact">
      {impact.average === null ? (
        <Empty
          text="An average appears when at least three learners have assessments."
          to="#balance"
          label="View time shared"
        />
      ) : (
        <>
          <p className="tt-impact">+{impact.average.toFixed(1)}</p>
          <p className="tt-muted">
            Average levels gained across your learners’ assessments.
          </p>
        </>
      )}
    </Panel>
  );
}
export function Chat({ chats }: { chats: Dashboard["chats"] }) {
  return (
    <Panel id="chat" title="Chat">
      {chats.length ? (
        chats.map((chat) => (
          <details className="tt-goal" key={chat.id}>
            <summary>{chat.partner}</summary>
            <ul className="tt-list">
              {chat.messages.map((message) => (
                <li key={message.id}>
                  <strong>{message.author}</strong>
                  <p>{message.text}</p>
                </li>
              ))}
            </ul>
            <ActionForm label="Write a message" mode="chat" id={chat.id} />
          </details>
        ))
      ) : (
        <Empty
          text="Chat opens once a swap is accepted."
          to="#requests"
          label="View requests"
        />
      )}
    </Panel>
  );
}
export function Profile({ user }: { user: Dashboard["user"] }) {
  return (
    <Panel id="profile" title="Your profile">
      <dl className="tt-profile">
        <div>
          <dt>Teaches</dt>
          <dd>
            {user.teaches.map((skill) => skill.name).join(", ") ||
              "No skills added"}
          </dd>
        </div>
        <div>
          <dt>Learning</dt>
          <dd>
            {user.learns.map((skill) => skill.name).join(", ") ||
              "No skills added"}
          </dd>
        </div>
      </dl>
      <Visibility enabled={user.publicProgress} />
      <SignOut />
    </Panel>
  );
}
