import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import {
  ActionForm,
  Live,
  Reminder,
  Theme,
} from "@/components/dashboard/actions";
import { SectionBoundary } from "@/components/dashboard/section-boundary";
import {
  Achievements,
  Activity,
  Balance,
  Chat,
  Goals,
  History,
  Impact,
  Matches,
  Overview,
  Panel,
  Profile,
  Requests,
  Sessions,
  Stats,
} from "@/components/dashboard/sections";
import { getDemo, viewerId } from "@/server/demo/store";
import { dashboard } from "@/server/services/dashboard";

export const metadata: Metadata = { title: "Dashboard | Talentree" };
const links = [
  ["Home", "/"],
  ["Matches", "#matches"],
  ["Requests", "#requests"],
  ["Chat", "#chat"],
  ["Sessions", "#sessions"],
  ["Progress", "#progress"],
  ["Profile", "#profile"],
];
function Skeleton({ label }: { label: string }) {
  return (
    <output
      className="tt-panel tt-skeleton"
      aria-busy="true"
      aria-label={`Loading ${label}`}
    >
      <span />
      <span />
      <span />
    </output>
  );
}
async function SectionContent({
  render,
  id,
  title,
}: {
  render: () => ReactNode;
  id: string;
  title: string;
}) {
  try {
    return render();
  } catch {
    return (
      <Panel id={id} title={title}>
        <p role="alert">This section couldn’t load.</p>
        <a href={`/dashboard#${id}`}>Retry {title.toLowerCase()}</a>
      </Panel>
    );
  }
}
function Section({
  render,
  id,
  title,
  wide,
}: {
  render: () => ReactNode;
  id: string;
  title: string;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "tt-wide" : undefined}>
      <Suspense fallback={<Skeleton label={title} />}>
        <SectionBoundary id={id} title={title}>
          <SectionContent render={render} id={id} title={title} />
        </SectionBoundary>
      </Suspense>
    </div>
  );
}
async function Workspace() {
  const user = await viewerId();
  if (!user) redirect("/sign-in");
  const now = Date.now();
  const data = dashboard(getDemo().state, user, now);
  const today = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: data.user.zone,
  }).format(now);
  return (
    <div className="tt-app">
      <Live />
      <a className="tt-skip" href="#dashboard-main">
        Skip to dashboard
      </a>
      <header className="tt-header">
        <div className="tt-header-inner">
          <Link className="tt-brand" href="/" aria-label="Talentree home">
            Talentree<span>.</span>
          </Link>
          <nav aria-label="Main navigation">
            {links.map(([label, href]) => (
              <Link key={label} href={href}>
                {label}
              </Link>
            ))}
          </nav>
          <Theme />
        </div>
      </header>
      <main className="tt-container" id="dashboard-main">
        <section className="tt-hero" aria-labelledby="greeting">
          <div>
            <p className="tt-kicker">{today}</p>
            <h1 id="greeting">
              Welcome back,
              <br />
              {data.user.name}
              <span>.</span>
            </h1>
            <p>Teach what you know. Learn what you love.</p>
            <a className="tt-button" href="#matches">
              Explore matches <span aria-hidden="true">↗</span>
            </a>
          </div>
          <figure>
            <Image
              src="/landing/guitar-lesson.webp"
              alt="Two friends practising acoustic guitar together"
              fill
              sizes="(max-width: 700px) 100vw, 52vw"
              priority
            />
            <figcaption>Learn together</figcaption>
          </figure>
        </section>
        <Stats stats={data.stats} />
        <div className="tt-grid">
          <Section
            id="progress"
            title="Progress over time"
            wide
            render={() => <History data={data} now={now} />}
          />
          <Section
            id="sessions"
            title="Upcoming sessions"
            render={() => <Sessions data={data} now={now} />}
          />
          <Section
            id="overview"
            title="Skills in progress"
            wide
            render={() => <Overview goals={data.goals} />}
          />
          <Section
            id="goals"
            title="Goals & milestones"
            render={() => <Goals goals={data.goals} />}
          />
          <Section
            id="balance"
            title="Time balance"
            render={() => <Balance data={data} />}
          />
          <Section
            id="requests"
            title="Swap requests"
            render={() => (
              <Requests
                requests={data.requests}
                now={now}
                zone={data.user.zone}
              />
            )}
          />
          <Section
            id="matches"
            title="Top matches"
            render={() => <Matches matches={data.matches} />}
          />
          <Section
            id="achievements"
            title="Achievements"
            render={() => <Achievements data={data} />}
          />
          <Section
            id="activity"
            title="Recent activity"
            render={() => (
              <Activity activity={data.activity} zone={data.user.zone} />
            )}
          />
          {data.impact && (
            <Section
              id="impact"
              title="Teaching impact"
              render={() => data.impact && <Impact impact={data.impact} />}
            />
          )}
          <Section
            id="chat"
            title="Chat"
            render={() => <Chat chats={data.chats} />}
          />
          <Section
            id="profile"
            title="Your profile"
            render={() => <Profile user={data.user} />}
          />
        </div>
        <Reminder />
        <footer className="tt-footer">
          <div id="guidelines">
            <h2>Community guidelines</h2>
            <p>
              Trade time and knowledge. Keep contact details private, respect
              your partner’s boundaries, and report requests for payment.
            </p>
          </div>
          <div id="report">
            <ActionForm label="Report a concern" mode="report" />
          </div>
        </footer>
      </main>
    </div>
  );
}
export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="tt-app tt-container">
          <h1>Your dashboard</h1>
          <div className="tt-grid">
            {["progress", "sessions", "goals"].map((title) => (
              <Skeleton key={title} label={title} />
            ))}
          </div>
        </main>
      }
    >
      <Workspace />
    </Suspense>
  );
}
