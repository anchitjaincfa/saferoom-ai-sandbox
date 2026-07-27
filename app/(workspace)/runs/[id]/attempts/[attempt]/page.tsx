import { notFound } from "next/navigation";
import { RunReview } from "@/components/run/run-review";
import { evaluateAttempt } from "@/lib/policy";
import { EVIDENCE_ROOTS, getAttempt, getPolicyPack, getRun, runs } from "@/lib/seed";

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
  const { id, attempt: attemptParam } = await params;
  const run = getRun(id);
  const attemptNumber = /^[1-9]\d*$/.test(attemptParam) ? Number(attemptParam) : Number.NaN;
  const attempt = run && Number.isInteger(attemptNumber) ? getAttempt(run, attemptNumber) : undefined;
  if (!run || !attempt) notFound();

  const evaluation = evaluateAttempt(attempt, getPolicyPack(run.policyPackId, run.policyVersion));
  return (
    <RunReview
      run={run}
      attempt={attempt}
      evaluation={evaluation}
      expectedRoot={EVIDENCE_ROOTS[attempt.id] ?? ""}
    />
  );
}
