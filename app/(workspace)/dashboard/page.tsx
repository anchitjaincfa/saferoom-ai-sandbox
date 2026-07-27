import Link from "next/link";
import {
  Activity,
  ArrowRight,
  FileCheck2,
  ListFilter,
  Radar,
  ShieldCheck,
} from "lucide-react";
import { Card, Metric, SectionHeading, StatusBadge } from "@/components/ui";
import { formatDuration, formatRecordedAt, verdictSummary } from "@/components/run/presentation";
import { evaluateAttempt, verdictOrder } from "@/lib/policy";
import { EVIDENCE_ROOTS, getPolicyPack, runs } from "@/lib/seed";

const attempts = runs.flatMap((run) =>
  run.attempts.map((attempt) => {
    const evaluation = evaluateAttempt(attempt, getPolicyPack(run.policyPackId, run.policyVersion));
    return { run, attempt, evaluation };
  }),
);

const latestAttempts = runs.map((run) => {
  const attempt = run.attempts.at(-1)!;
  return {
    run,
    attempt,
    evaluation: evaluateAttempt(attempt, getPolicyPack(run.policyPackId, run.policyVersion)),
  };
});

const needsAttention = [...attempts]
  .filter(({ evaluation }) => evaluation.verdict !== "verified")
  .sort(
    (left, right) =>
      verdictOrder[right.evaluation.verdict] - verdictOrder[left.evaluation.verdict] ||
      right.attempt.startedAt.localeCompare(left.attempt.startedAt),
  );

const reviewQueue = needsAttention.slice(0, 4);

export default function DashboardPage() {
  const eventCount = attempts.reduce((total, item) => total + item.attempt.events.length, 0);
  const expectedRoots = attempts.filter(({ attempt }) => Boolean(EVIDENCE_ROOTS[attempt.id])).length;
  const latestVerified = latestAttempts.filter(({ evaluation }) => evaluation.verdict === "verified").length;

  return (
    <main className="workspace-page">
      <SectionHeading
        eyebrow="Operations overview"
        title="Evidence before confidence."
        description="A point-in-time view of recorded agent work. Verdicts below are deterministic outputs of each run’s assigned policy pack—not probability scores."
        action={
          <Link
            href="/runs"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--accent-strong)]"
          >
            Review all runs <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      />

      <section aria-label="Workspace metrics" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Recorded runs" value={String(runs.length)} detail={`${attempts.length} attempts in this demo dataset`} />
        <Metric label="Needs attention" value={String(needsAttention.length)} detail="Attempts with a non-verified policy verdict" />
        <Metric label="Evidence events" value={String(eventCount)} detail="Raw recorder facts available for inspection" />
        <Metric
          label="Expected roots"
          value={`${expectedRoots}/${attempts.length}`}
          detail="Attempts with a pinned SHA-256 root to verify"
        />
      </section>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.75fr)]">
        <Card className="overflow-hidden">
          <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] p-5 md:p-6">
            <div>
              <div className="flex items-center gap-2">
                <ListFilter className="size-4 text-[var(--accent)]" aria-hidden="true" />
                <h2 className="text-lg font-black">Prioritized review queue</h2>
              </div>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Ordered by verdict severity, then recorded time.
              </p>
            </div>
            <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1 text-xs font-black">
              {reviewQueue.length} of {needsAttention.length} shown
            </span>
          </div>
          {reviewQueue.length ? (
            <ol className="divide-y divide-[var(--border)]">
              {reviewQueue.map(({ run, attempt, evaluation }) => (
                <li key={attempt.id}>
                  <Link
                    href={`/runs/${run.id}/attempts/${attempt.number}?finding=${encodeURIComponent(evaluation.findings[0]?.id ?? "")}`}
                    className="group grid gap-4 p-5 hover:bg-[var(--surface-muted)] md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-6"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge verdict={evaluation.verdict} compact />
                        <span className="text-xs font-bold text-[var(--ink-muted)]">
                          Attempt {attempt.number} of {run.attempts.length}
                        </span>
                      </div>
                      <h3 className="mt-3 font-black tracking-[-0.02em] group-hover:text-[var(--accent)]">{run.task}</h3>
                      <p className="mt-1 truncate text-sm text-[var(--ink-muted)]">
                        {run.repository} · {evaluation.findings[0]?.title ?? verdictSummary[evaluation.verdict]}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-[var(--ink-muted)] md:text-right">
                      <span>{formatDuration(attempt.durationMs)}</span>
                      <ArrowRight className="size-4 text-[var(--interactive)]" aria-hidden="true" />
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <div className="p-8 text-center">
              <ShieldCheck className="mx-auto size-7 text-[var(--verified-ink)]" aria-hidden="true" />
              <p className="mt-3 font-bold">No recorded attempt currently matches a review rule.</p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">New evidence would appear here after evaluation.</p>
            </div>
          )}
        </Card>

        <div className="grid content-start gap-6">
          <Card className="p-5 md:p-6">
            <div className="flex items-center gap-2">
              <Radar className="size-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="text-lg font-black">Policy &amp; evidence health</h2>
            </div>
            <dl className="mt-5 grid gap-4">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                <dt className="text-sm text-[var(--ink-muted)]">Latest attempts verified</dt>
                <dd className="font-black">{latestVerified}/{latestAttempts.length}</dd>
              </div>
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                <dt className="text-sm text-[var(--ink-muted)]">Policy versions represented</dt>
                <dd className="font-black">
                  {new Set(runs.map((run) => `${run.policyPackId}:v${run.policyVersion}`)).size}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-sm text-[var(--ink-muted)]">Pinned manifests</dt>
                <dd className="font-black">{expectedRoots}/{attempts.length}</dd>
              </div>
            </dl>
            <p className="mt-5 rounded-xl bg-[var(--surface-muted)] p-3 text-xs leading-5 text-[var(--ink-muted)]">
              “Pinned” means an expected root is registered. Open an attempt’s Integrity tab to recompute and compare it.
            </p>
          </Card>
        </div>
      </div>

      <section className="mt-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="text-lg font-black">Recent recorded activity</h2>
            </div>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">Latest attempt in each run, newest first.</p>
          </div>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[...latestAttempts]
            .sort((left, right) => right.attempt.startedAt.localeCompare(left.attempt.startedAt))
            .map(({ run, attempt, evaluation }) => (
              <Link key={run.id} href={`/runs/${run.id}/attempts/${attempt.number}`} className="group">
                <Card className="h-full p-5 transition group-hover:-translate-y-0.5 group-hover:border-[var(--accent)] group-hover:shadow-[var(--shadow)]">
                  <div className="flex items-center justify-between gap-3">
                    <StatusBadge verdict={evaluation.verdict} compact />
                    <span className="text-xs font-bold text-[var(--ink-muted)]">{formatRecordedAt(attempt.startedAt)}</span>
                  </div>
                  <h3 className="mt-4 font-black tracking-[-0.02em] group-hover:text-[var(--accent)]">{run.task}</h3>
                  <p className="mt-1 text-sm text-[var(--ink-muted)]">{run.repository}</p>
                  <div className="mt-5 flex items-center gap-4 text-xs font-bold text-[var(--ink-muted)]">
                    <span className="inline-flex items-center gap-1">
                      <FileCheck2 className="size-3.5" aria-hidden="true" /> {attempt.files.length} files
                    </span>
                    <span>{attempt.events.length} events</span>
                    <span>{attempt.tests.length} tests</span>
                  </div>
                </Card>
              </Link>
            ))}
        </div>
      </section>
    </main>
  );
}
