import { notFound } from "next/navigation";
import { Placeholder } from "@/components/placeholder";
import { runs } from "@/lib/seed";

export function generateStaticParams() {
  return runs.flatMap((run) =>
    run.attempts.map((attempt) => ({ id: run.id, attempt: String(attempt.number) })),
  );
}

export default async function RunAttemptPage({
  params,
}: {
  params: Promise<{ id: string; attempt: string }>;
}) {
  const { id, attempt } = await params;
  const run = runs.find((candidate) => candidate.id === id);
  const selected = run?.attempts.find((candidate) => candidate.number === Number(attempt));
  if (!run || !selected) notFound();
  return <Placeholder title={run.task} description={`Recorded attempt ${selected.number} of ${run.attempts.length}.`} />;
}
