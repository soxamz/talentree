import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Share } from "@/components/dashboard/share";
import { hours } from "@/lib/dashboard";
import { getDemo } from "@/server/demo/store";

async function Certificate({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const certificate = getDemo().state.certificates.find(
    (item) => item.id === id,
  );
  if (!certificate) notFound();
  const person = getDemo().state.users.find(
    (item) => item.id === certificate.user,
  );
  return (
    <main className="tt-app tt-container tt-document">
      <Link href="/dashboard#achievements">← Talentree</Link>
      <article className="tt-panel">
        <p className="tt-kicker">Demo certificate · Talentree</p>
        <h1>{certificate.skill}</h1>
        <p>
          Completed by {person?.name} · {hours(certificate.minutes)} hours
        </p>
        <Share />
      </article>
    </main>
  );
}
export default function CertificatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p>Loading certificate…</p>}>
      <Certificate params={params} />
    </Suspense>
  );
}
