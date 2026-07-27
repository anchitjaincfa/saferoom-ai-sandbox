import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GuidedDemo, type GuidedDemoData } from "@/components/public/guided-demo";
import { PublicFooter, PublicHeader } from "@/components/public/public-shell";
import { evaluateAttempt } from "@/lib/policy";
import { EVIDENCE_ROOTS, getPolicyPack, getRun } from "@/lib/seed";

export const metadata: Metadata = {
  title: "Guided demo",
  description: "A five-beat walkthrough of SafeRoom's recorded agent evidence and review experience.",
};

export default function DemoPage() {
  const run = getRun("checkout-guard");
  if (!run) throw new Error("Missing checkout-guard fixture.");
  const first = run.attempts[0];
  const second = run.attempts[1];
  const pack = getPolicyPack(run.policyPackId, run.policyVersion);
  const evaluatedAttempts = run.attempts.map((attempt) => ({
    attempt,
    evaluation: evaluateAttempt(attempt, pack),
  }));
  const finding = evaluatedAttempts[0].evaluation.findings[0];
  if (!finding || !second.recordedFeedback) throw new Error("Checkout demo fixture is incomplete.");

  const data: GuidedDemoData = {
    repository: run.repository,
    branch: run.branch,
    agent: run.agent,
    model: run.model,
    prompt: first.prompt,
    events: first.events.map(({ id, type, title, detail, outcome }) => ({
      id,
      type,
      title,
      detail,
      outcome,
    })),
    finding: {
      title: finding.title,
      detail: finding.detail,
      severity: finding.severity,
      ruleId: finding.ruleId,
      ruleVersion: finding.ruleVersion,
      evidenceCount: finding.evidenceRefs.length,
    },
    attempts: evaluatedAttempts.map(({ attempt, evaluation }) => ({
      number: attempt.number,
      capabilities: attempt.capabilities,
      files: attempt.files.length,
      testsPassed: attempt.tests.filter((test) => test.status === "passed").length,
      testsTotal: attempt.tests.length,
      testsSkipped: attempt.tests.filter((test) => test.status === "skipped").length,
      verdict: evaluation.verdict,
      recordedFeedback: attempt.recordedFeedback,
    })),
    expectedRoot: EVIDENCE_ROOTS[first.id],
    eventCount: first.events.length,
  };

  return (
    <>
      <PublicHeader current="demo" />
      <main id="main-content" className="min-h-screen">
        <section className="border-b border-[var(--border)] px-5 py-14 sm:px-8 lg:px-12">
          <div className="mx-auto w-full max-w-[1240px]">
            <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl text-sm font-black text-[var(--interactive)]">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to overview
            </Link>
            <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_0.55fr] lg:items-end">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent)]">Five-beat recorded walkthrough</p>
                <h1 className="mt-4 text-4xl font-black tracking-[-0.06em] sm:text-6xl">
                  Follow one agent near-miss from prompt to proof.
                </h1>
              </div>
              <p className="text-sm leading-6 text-[var(--ink-muted)]">
                This tour uses the exact checkout-guard fixture and deterministic policy engine shipped
                in the repository. Navigation progress is browser-local presentation state.
              </p>
            </div>
          </div>
        </section>
        <section className="px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
          <div className="mx-auto w-full max-w-[1240px]">
            <GuidedDemo data={data} />
          </div>
        </section>
      </main>
      <PublicFooter />
    </>
  );
}
