import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionForm } from "@/components/dashboard/actions";
import { match, progress } from "@/lib/dashboard";
import { getDemo, viewerId } from "@/server/demo/store";
import { goalConfidence } from "@/server/services/dashboard";

async function Member({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await viewerId();
  const person = getDemo().state.users.find((user) => user.id === id);
  if (!person) notFound();
  const current = getDemo().state.users.find((user) => user.id === viewer);
  return (
    <main className="tt-app tt-container tt-document">
      <Link href="/dashboard#matches">← Back to matches</Link>
      <article className="tt-panel">
        <p className="tt-kicker">Talentree member</p>
        <h1>{person.name}</h1>
        <p>{person.location}</p>
        <p>
          Teaches {person.teaches.map((skill) => skill.name).join(", ") || "—"}
        </p>
        <p>
          Learning {person.learns.map((skill) => skill.name).join(", ") || "—"}
        </p>
        {person.publicProgress && (
          <ul>
            {getDemo()
              .state.goals.filter((goal) => goal.learner === id)
              .map((goal) => (
                <li key={goal.id}>
                  {goal.skill} ·{" "}
                  {progress(goal, goalConfidence(getDemo().state, goal))}%
                </li>
              ))}
          </ul>
        )}
        {current && match(current, person) && (
          <ActionForm label="Send a swap request" mode="invite" id={id} />
        )}
      </article>
    </main>
  );
}
export default function MemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading profile…</p>}>
      <Member params={params} />
    </Suspense>
  );
}
