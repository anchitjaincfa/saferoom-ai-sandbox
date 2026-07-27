"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  Download,
  FileCode2,
  FileText,
  Fingerprint,
  GitCompareArrows,
  GitFork,
  MessageSquareText,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { RunDetailProvider, useRunDispatch } from "@/components/run-detail-context";
import { Card, SeverityBadge, StatusBadge, cx } from "@/components/ui";
import type {
  EvaluationRecord,
  EvidenceRef,
  Run,
  RunAttempt,
  RunSelection,
} from "@/lib/domain";
import { addAnnotation, useDemoState } from "@/lib/demo-store";
import { compareAttempts } from "@/lib/compare";
import { evaluateAttempt } from "@/lib/policy";
import { generateEvidenceReport } from "@/lib/report";
import { decisionsForRun, getPolicyPack } from "@/lib/seed";
import { ActivityPanel, ChangesPanel, IntegrityPanel, TracePanel } from "./evidence-tabs";
import { formatDuration, formatRecordedAt, verdictSummary } from "./presentation";

const tabs: Array<{ value: RunSelection["tab"]; label: string; icon: typeof FileCode2 }> = [
  { value: "changes", label: "Changes", icon: FileCode2 },
  { value: "activity", label: "Activity", icon: Activity },
  { value: "trace", label: "Trace", icon: GitFork },
  { value: "integrity", label: "Integrity", icon: Fingerprint },
];

function refLabel(ref: EvidenceRef): string {
  return `${ref.scope} · ${ref.id.split(":").at(-1)}`;
}

function ReviewLoading() {
  return (
    <main className="workspace-page">
      <div className="h-8 w-64 animate-pulse rounded-lg bg-[var(--surface-muted)]" />
      <div className="mt-6 h-64 animate-pulse rounded-2xl bg-[var(--surface-muted)]" />
      <p className="sr-only">Loading recorded attempt review</p>
    </main>
  );
}

export function RunReview({
  run,
  attempt,
  evaluation,
  expectedRoot,
}: {
  run: Run;
  attempt: RunAttempt;
  evaluation: EvaluationRecord;
  expectedRoot: string;
}) {
  return (
    <Suspense fallback={<ReviewLoading />}>
      <RunDetailProvider>
        <ReviewCockpit run={run} attempt={attempt} evaluation={evaluation} expectedRoot={expectedRoot} />
      </RunDetailProvider>
    </Suspense>
  );
}

function ReviewCockpit({
  run,
  attempt,
  evaluation,
  expectedRoot,
}: {
  run: Run;
  attempt: RunAttempt;
  evaluation: EvaluationRecord;
  expectedRoot: string;
}) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useRunDispatch();
  const state = useDemoState();
  const [annotationText, setAnnotationText] = useState("");
  const [annotationError, setAnnotationError] = useState("");
  const [reportStatus, setReportStatus] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const tabParam = searchParams.get("tab");
  const tab: RunSelection["tab"] =
    tabParam === "activity" || tabParam === "trace" || tabParam === "integrity" ? tabParam : "changes";
  const selection: RunSelection = {
    tab,
    eventId: searchParams.get("event"),
    fileId: searchParams.get("file"),
    findingId: searchParams.get("finding"),
    hunkId: searchParams.get("hunk"),
  };
  const requestedTestId = searchParams.get("test");
  const selectedTestId = attempt.tests.some((test) => test.id === requestedTestId) ? requestedTestId : null;
  const explicitlySelectedFileId = attempt.files.find((file) => file.id === selection.fileId)?.id ?? null;
  const selectedFileId = explicitlySelectedFileId ?? attempt.files[0]?.id ?? null;
  const selectedEventId = attempt.events.find((event) => event.id === selection.eventId)?.id ?? null;
  const selectedEvidenceId =
    tab === "changes"
      ? selectedFileId
      : tab === "activity"
        ? selectedEventId ?? selectedTestId
        : tab === "trace"
          ? selectedEventId
          : null;
  const hasExplicitEvidenceSelection =
    tab === "changes"
      ? Boolean(explicitlySelectedFileId || selection.hunkId)
      : tab === "activity"
        ? Boolean(selectedEventId || selectedTestId)
        : tab === "trace"
          ? Boolean(selectedEventId)
          : false;
  const selectedAnnotations = state.annotations.filter(
    (annotation) => annotation.attemptId === attempt.id && annotation.evidenceId === selectedEvidenceId,
  );
  const activeDecision = decisionsForRun(run.id, state.decisions)
    .filter((decision) => decision.attemptId === attempt.id && !decision.supersededById)
    .at(-1);
  const evidenceReport = useMemo(
    () => generateEvidenceReport(run, attempt, evaluation, activeDecision),
    [activeDecision, attempt, evaluation, run],
  );

  const pack = getPolicyPack(run.policyPackId, run.policyVersion);
  const comparisonAttempt =
    run.attempts.find((candidate) => candidate.number === attempt.number - 1) ??
    run.attempts.find((candidate) => candidate.number === attempt.number + 1);
  const comparison = useMemo(() => {
    if (!comparisonAttempt) return null;
    const comparisonEvaluation = evaluateAttempt(comparisonAttempt, pack);
    if (comparisonAttempt.number < attempt.number) {
      return {
        from: comparisonAttempt,
        to: attempt,
        result: compareAttempts(comparisonAttempt, comparisonEvaluation, attempt, evaluation),
      };
    }
    return {
      from: attempt,
      to: comparisonAttempt,
      result: compareAttempts(attempt, evaluation, comparisonAttempt, comparisonEvaluation),
    };
  }, [attempt, comparisonAttempt, evaluation, pack]);

  useEffect(() => {
    if (!selectedEvidenceId || !hasExplicitEvidenceSelection) return;
    document
      .getElementById(`evidence-${selectedEvidenceId}`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [hasExplicitEvidenceSelection, selectedEvidenceId, tab]);

  function selectEvidence(ref: EvidenceRef, findingId?: string) {
    if (ref.scope === "event") {
      dispatch({ tab: "activity", eventId: ref.id, fileId: null, findingId: findingId ?? null }, "push");
      return;
    }
    if (ref.scope === "file") {
      dispatch({ tab: "changes", fileId: ref.id, eventId: null, findingId: findingId ?? null }, "push");
      return;
    }
    const params = new URLSearchParams();
    params.set("tab", "activity");
    params.set("test", ref.id);
    if (findingId) params.set("finding", findingId);
    router.push(`${pathname}?${params.toString()}#evidence-${encodeURIComponent(ref.id)}`, { scroll: false });
  }

  function saveAnnotation() {
    const text = annotationText.trim();
    if (!text || !selectedEvidenceId) return;
    const saved = addAnnotation({
      id: `annotation:${attempt.id}:${selectedEvidenceId}:${Date.now()}`,
      attemptId: attempt.id,
      evidenceId: selectedEvidenceId,
      text,
      createdAt: new Date().toISOString(),
    });
    if (!saved) {
      setAnnotationError("This browser blocked local storage. The annotation was not saved, and your text is still here.");
      return;
    }
    setAnnotationError("");
    setAnnotationText("");
  }

  async function copyEvidenceReport() {
    try {
      await navigator.clipboard.writeText(evidenceReport);
      setReportStatus({ tone: "success", text: "Markdown evidence report copied." });
    } catch {
      setReportStatus({
        tone: "error",
        text: "Clipboard access was blocked. Open the report preview and copy the Markdown manually.",
      });
    }
  }

  function downloadEvidenceReport() {
    try {
      const blob = new Blob([evidenceReport], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${run.id}-attempt-${attempt.number}-evidence.md`;
      anchor.click();
      URL.revokeObjectURL(url);
      setReportStatus({ tone: "success", text: "Markdown evidence report download started." });
    } catch {
      setReportStatus({ tone: "error", text: "This browser could not prepare the Markdown download." });
    }
  }

  return (
    <main className="workspace-page">
      <Link href="/runs" className="inline-flex min-h-11 items-center gap-2 rounded-xl text-sm font-bold text-[var(--interactive)] hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" /> All recorded runs
      </Link>

      <section className="mt-2">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--ink-muted)]">
              <span>{run.repository}</span>
              <ChevronRight className="size-3" aria-hidden="true" />
              <span>{run.branch}</span>
              <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-1">Recorded demo data</span>
            </div>
            <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] md:text-4xl">{run.task}</h1>
            <p className="mt-3 max-w-3xl leading-7 text-[var(--ink-muted)]">{attempt.prompt}</p>
          </div>
          <Card className="shrink-0 p-4">
            <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Policy verdict</p>
            <div className="mt-2"><StatusBadge verdict={evaluation.verdict} /></div>
            <p className="mt-2 max-w-64 text-xs leading-5 text-[var(--ink-muted)]">{verdictSummary[evaluation.verdict]}</p>
          </Card>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2" aria-label="Choose attempt">
          <span className="mr-2 text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Attempt</span>
          {run.attempts.map((candidate) => (
            <Link
              key={candidate.id}
              href={`/runs/${run.id}/attempts/${candidate.number}`}
              aria-current={candidate.id === attempt.id ? "page" : undefined}
              className={cx(
                "grid min-h-11 min-w-11 place-items-center rounded-xl border px-3 text-sm font-black",
                candidate.id === attempt.id
                  ? "border-[var(--ink)] bg-[var(--ink)] text-white"
                  : "border-[var(--border)] bg-white hover:border-[var(--accent)]",
              )}
            >
              {candidate.number}
            </Link>
          ))}
          <span className="ml-2 text-sm text-[var(--ink-muted)]">{attempt.number} of {run.attempts.length}</span>
        </div>
      </section>

      <section aria-label="Attempt metadata" className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Agent &amp; model</p>
          <p className="mt-2 font-black">{run.agent}</p>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">{run.model}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Recorded timing</p>
          <p className="mt-2 font-black">{formatRecordedAt(attempt.startedAt, true)}</p>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">{formatDuration(attempt.durationMs)} duration</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Policy snapshot</p>
          <p className="mt-2 font-black">{pack.name} v{pack.version}</p>
          <p className="mt-1 text-sm capitalize text-[var(--ink-muted)]">{pack.mode} mode · {evaluation.ruleEvaluations.length} rules</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Recorded capabilities</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {attempt.capabilities.map((capability) => (
              <span key={capability} className="rounded-md bg-[var(--surface-muted)] px-2 py-1 text-xs font-bold">{capability}</span>
            ))}
          </div>
        </Card>
      </section>

      {attempt.recordedFeedback ? (
        <Card className="mt-5 border-l-4 border-l-[var(--interactive)] p-4">
          <div className="flex items-start gap-3">
            <MessageSquareText className="mt-0.5 size-5 shrink-0 text-[var(--interactive)]" aria-hidden="true" />
            <div>
              <p className="font-black">Recorded timeline context</p>
              <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">{attempt.recordedFeedback}</p>
              <p className="mt-2 text-xs font-bold text-[var(--ink-muted)]">
                This note is shown in sequence only; the evidence does not establish that it caused this attempt’s actions.
              </p>
            </div>
          </div>
        </Card>
      ) : null}

      <div className="mt-6 grid gap-6 2xl:grid-cols-[minmax(0,1.65fr)_390px]">
        <section aria-labelledby="evidence-workbench-heading" className="min-w-0">
          <h2 id="evidence-workbench-heading" className="sr-only">Evidence workbench</h2>
          <div className="overflow-x-auto">
            <nav className="inline-flex min-w-full gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5" aria-label="Evidence views">
              {tabs.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={tab === value}
                  onClick={() => dispatch({ tab: value }, "push")}
                  className={cx(
                    "inline-flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-black",
                    tab === value ? "bg-[var(--ink)] text-white" : "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" /> {label}
                </button>
              ))}
            </nav>
          </div>
          <div className="mt-4">
            {tab === "changes" ? <ChangesPanel attempt={attempt} selection={selection} /> : null}
            {tab === "activity" ? <ActivityPanel attempt={attempt} selection={selection} selectedTestId={selectedTestId} /> : null}
            {tab === "trace" ? <TracePanel attempt={attempt} selection={selection} /> : null}
            {tab === "integrity" ? <IntegrityPanel attempt={attempt} expectedRoot={expectedRoot} /> : null}
          </div>
        </section>

        <aside aria-label="Policy findings and annotations" className="grid h-fit gap-5">
          <Card className="overflow-hidden">
            <div className="border-b border-[var(--border)] p-5">
              <div className="flex items-center gap-2">
                {evaluation.findings.length ? (
                  <ShieldAlert className="size-5 text-[var(--blocked-ink)]" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="size-5 text-[var(--verified-ink)]" aria-hidden="true" />
                )}
                <h2 className="text-lg font-black">Policy judgment</h2>
              </div>
              <p className="mt-1 text-xs leading-5 text-[var(--ink-muted)]">
                Point-in-time evaluation · {evaluation.policyPackId} v{evaluation.policyVersion} · {evaluation.createdAt}
              </p>
            </div>
            {evaluation.findings.length ? (
              <ol className="divide-y divide-[var(--border)]">
                {evaluation.findings.map((finding) => (
                  <li
                    key={finding.id}
                    className={cx("p-5", selection.findingId === finding.id && "bg-[var(--review-fill)]/45")}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <SeverityBadge severity={finding.severity} />
                      <span className="text-xs font-bold text-[var(--ink-muted)]">{finding.ruleId} v{finding.ruleVersion}</span>
                    </div>
                    <h3 className="mt-3 font-black">{finding.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">{finding.detail}</p>
                    <div className="mt-4 flex flex-wrap gap-2" aria-label={`Evidence for ${finding.title}`}>
                      {finding.evidenceRefs.map((ref) => (
                        <button
                          key={`${ref.scope}:${ref.id}`}
                          type="button"
                          onClick={() => selectEvidence(ref, finding.id)}
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-white px-3 text-xs font-black text-[var(--interactive)] hover:border-[var(--interactive)]"
                        >
                          <Fingerprint className="size-3" aria-hidden="true" /> {refLabel(ref)}
                        </button>
                      ))}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="p-6 text-center">
                <Check className="mx-auto size-6 text-[var(--verified-ink)]" aria-hidden="true" />
                <p className="mt-3 font-black">No configured rule matched</p>
                <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">
                  This verified verdict describes the recorded evidence under this policy version; it is not a guarantee of correctness.
                </p>
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <MessageSquareText className="size-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="font-black">Evidence annotation</h2>
            </div>
            {selectedEvidenceId ? (
              <>
                <p className="mt-2 break-all text-xs font-bold text-[var(--ink-muted)]">Selected: {selectedEvidenceId}</p>
                <label className="mt-4 block">
                  <span className="sr-only">Annotation text</span>
                  <textarea
                    value={annotationText}
                    onChange={(event) => {
                      setAnnotationText(event.target.value);
                      if (annotationError) setAnnotationError("");
                    }}
                    rows={3}
                    placeholder="Add reviewer context…"
                    aria-describedby={annotationError ? `annotation-error-${attempt.id}` : undefined}
                    className="w-full resize-y rounded-xl border border-[var(--border)] bg-white p-3 text-sm"
                  />
                </label>
                <button
                  type="button"
                  disabled={!annotationText.trim()}
                  onClick={saveAnnotation}
                  className="mt-2 min-h-11 w-full rounded-xl bg-[var(--ink)] px-4 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Save browser-only annotation
                </button>
                {annotationError ? (
                  <p
                    id={`annotation-error-${attempt.id}`}
                    className="mt-2 text-sm font-bold text-[var(--blocked-ink)]"
                    role="alert"
                  >
                    {annotationError}
                  </p>
                ) : null}
                {selectedAnnotations.length ? (
                  <ol className="mt-4 grid gap-2 border-t border-[var(--border)] pt-4">
                    {selectedAnnotations.map((annotation) => (
                      <li key={annotation.id} className="rounded-xl bg-[var(--surface-muted)] p-3 text-sm leading-6">
                        {annotation.text}
                        <span className="mt-1 block text-xs text-[var(--ink-muted)]">{formatRecordedAt(annotation.createdAt, true)}</span>
                      </li>
                    ))}
                  </ol>
                ) : null}
              </>
            ) : (
              <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
                Select a file, event, or test evidence reference to attach reviewer context. Annotations stay in this browser.
              </p>
            )}
          </Card>
        </aside>
      </div>

      {comparison ? (
        <section aria-labelledby="attempt-comparison-heading" className="mt-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <GitCompareArrows className="size-5 text-[var(--accent)]" aria-hidden="true" />
                <h2 id="attempt-comparison-heading" className="text-xl font-black">Attempt comparison</h2>
              </div>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">
                Deterministic finding keys from attempt {comparison.from.number} → attempt {comparison.to.number}. Timeline context is not treated as causal evidence.
              </p>
            </div>
            <div className="flex gap-2">
              <Link href={`/runs/${run.id}/attempts/${comparison.from.number}`} className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] bg-white px-3 text-sm font-black">
                Attempt {comparison.from.number}
              </Link>
              <Link href={`/runs/${run.id}/attempts/${comparison.to.number}`} className="inline-flex min-h-11 items-center rounded-xl border border-[var(--border)] bg-white px-3 text-sm font-black">
                Attempt {comparison.to.number}
              </Link>
            </div>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <Card className="p-5">
              <p className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">Only in attempt {comparison.from.number}</p>
              <p className="mt-2 text-3xl font-black">{comparison.result.resolved.length}</p>
              <ul className="mt-3 grid gap-1 text-sm text-[var(--ink-muted)]">
                {comparison.result.resolved.map((finding) => <li key={finding.id}>{finding.title}</li>)}
                {!comparison.result.resolved.length ? <li>None</li> : null}
              </ul>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">Only in attempt {comparison.to.number}</p>
              <p className="mt-2 text-3xl font-black">{comparison.result.added.length}</p>
              <ul className="mt-3 grid gap-1 text-sm text-[var(--ink-muted)]">
                {comparison.result.added.map((finding) => <li key={finding.id}>{finding.title}</li>)}
                {!comparison.result.added.length ? <li>None</li> : null}
              </ul>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">In both</p>
              <p className="mt-2 text-3xl font-black">{comparison.result.shared.length}</p>
              <p className="mt-3 text-sm text-[var(--ink-muted)]">
                Tests passed delta: {comparison.result.passedTestDelta >= 0 ? "+" : ""}{comparison.result.passedTestDelta} · File count delta: {comparison.result.fileDelta >= 0 ? "+" : ""}{comparison.result.fileDelta}
              </p>
            </Card>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="evidence-report-heading" className="mt-8">
        <Card className="overflow-hidden">
          <div className="grid gap-5 p-5 lg:grid-cols-[auto_1fr_auto] lg:items-center">
            <div className="grid size-10 place-items-center rounded-xl bg-[#e7edff] text-[#214991]">
              <FileText className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="evidence-report-heading" className="font-black">PR-ready Markdown evidence report</h2>
              <p className="mt-1 max-w-3xl text-sm leading-6 text-[var(--ink-muted)]">
                Generated locally from this exact run, attempt, policy evaluation, and active browser-only decision.
                It is a review artifact, not proof of complete capture or runtime isolation.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyEvidenceReport}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-4 text-sm font-black hover:bg-[var(--surface-muted)]"
              >
                <Copy className="size-4" aria-hidden="true" />
                Copy Markdown
              </button>
              <button
                type="button"
                onClick={downloadEvidenceReport}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--ink)] px-4 text-sm font-black text-white hover:bg-[var(--accent-strong)]"
              >
                <Download className="size-4" aria-hidden="true" />
                Download .md
              </button>
            </div>
          </div>
          {reportStatus ? (
            <p
              className={cx(
                "border-t border-[var(--border)] px-5 py-3 text-sm font-bold",
                reportStatus.tone === "success"
                  ? "bg-[var(--verified-fill)] text-[var(--verified-ink)]"
                  : "bg-[var(--blocked-fill)] text-[var(--blocked-ink)]",
              )}
              role={reportStatus.tone === "error" ? "alert" : "status"}
            >
              {reportStatus.text}
            </p>
          ) : null}
          <details className="border-t border-[var(--border)] bg-[var(--surface-muted)]">
            <summary className="min-h-11 cursor-pointer px-5 py-3 text-sm font-black text-[var(--interactive)]">
              Preview generated Markdown
            </summary>
            <pre className="max-h-96 overflow-auto border-t border-[var(--border)] bg-[#10211f] p-5 text-xs leading-6 text-[#e9f4ef]">
              <code>{evidenceReport}</code>
            </pre>
          </details>
        </Card>
      </section>

      <Card className="mt-8 grid gap-4 p-5 md:grid-cols-[auto_1fr_auto] md:items-center">
        <div className="grid size-10 place-items-center rounded-xl bg-[var(--surface-muted)]">
          <Sparkles className="size-5 text-[var(--accent)]" aria-hidden="true" />
        </div>
        <div>
          <p className="font-black">Review boundary</p>
          <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">
            Triage, evidence browsing, integrity checks, and annotations work here. Approval and other consequential decision authoring belong to the Oversight workspace.
          </p>
        </div>
        <Link href="/oversight/approvals" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-4 text-sm font-black">
          Open oversight <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </Card>
    </main>
  );
}
