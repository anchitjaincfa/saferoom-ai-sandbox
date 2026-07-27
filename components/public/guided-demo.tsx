"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleDot,
  ClipboardCheck,
  Download,
  FileKey,
  FileText,
  Fingerprint,
  GitCompareArrows,
  Network,
  OctagonAlert,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { setGuidedStep, useDemoState } from "@/lib/demo-store";
import type { EventOutcome, EventType, Verdict } from "@/lib/domain";

export interface GuidedDemoData {
  repository: string;
  branch: string;
  agent: string;
  model: string;
  prompt: string;
  events: Array<{
    id: string;
    type: EventType;
    title: string;
    detail: string;
    outcome?: EventOutcome;
  }>;
  finding: {
    title: string;
    detail: string;
    severity: string;
    ruleId: string;
    ruleVersion: number;
    evidenceCount: number;
  };
  attempts: Array<{
    number: number;
    capabilities: string[];
    files: number;
    testsPassed: number;
    testsTotal: number;
    testsSkipped: number;
    verdict: Verdict;
    recordedFeedback?: string;
  }>;
  expectedRoot: string;
  eventCount: number;
}

const beats = [
  { label: "Scope", Icon: CircleDot },
  { label: "Finding", Icon: OctagonAlert },
  { label: "Iteration", Icon: GitCompareArrows },
  { label: "Decision", Icon: ClipboardCheck },
  { label: "Integrity", Icon: Fingerprint },
] as const;

function formatLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function ScopeBeat({ data }: { data: GuidedDemoData }) {
  const firstAttempt = data.attempts[0];
  return (
    <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="rounded-2xl border border-[var(--border)] bg-white p-5 sm:p-6" aria-labelledby="scope-task">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-[var(--accent)]">Recorded task</p>
        <h2 id="scope-task" className="mt-3 text-2xl font-black tracking-[-0.04em]">
          What the agent was asked to do
        </h2>
        <blockquote className="mt-5 border-l-4 border-[var(--accent)] pl-4 text-lg font-bold leading-8">
          “{data.prompt}”
        </blockquote>
        <dl className="mt-6 grid gap-4 border-t border-[var(--border)] pt-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="font-bold text-[var(--ink-muted)]">Repository</dt>
            <dd className="mt-1 font-black">{data.repository}</dd>
          </div>
          <div>
            <dt className="font-bold text-[var(--ink-muted)]">Recorded agent</dt>
            <dd className="mt-1 font-black">{data.agent} · {data.model}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-bold text-[var(--ink-muted)]">Branch</dt>
            <dd className="mt-1 break-all font-mono text-xs font-bold">{data.branch}</dd>
          </div>
        </dl>
      </section>
      <section className="rounded-2xl bg-[var(--rail)] p-5 text-[#e9f4ef] sm:p-6" aria-labelledby="capability-title">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-[#74c9a2]">Before execution</p>
        <h2 id="capability-title" className="mt-3 text-2xl font-black tracking-[-0.04em] text-white">
          Capability snapshot
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#bad0c8]">
          These are recorded fixture facts, not capabilities granted by this website.
        </p>
        <ul className="mt-5 grid gap-2">
          {firstAttempt.capabilities.map((capability) => (
            <li key={capability} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold">
              <Check className="size-4 text-[#8ce0bc]" aria-hidden="true" />
              {formatLabel(capability)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function FindingBeat({ data }: { data: GuidedDemoData }) {
  const iconForType = (type: string) =>
    type === "file_read" ? FileText : type === "secret_access" ? FileKey : type === "network_request" ? Network : ShieldCheck;
  return (
    <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
      <section className="rounded-2xl border border-[#f1b1a7] bg-[#fff6f4] p-5 sm:p-6" aria-labelledby="finding-title">
        <span className="inline-flex rounded-full bg-[var(--blocked-fill)] px-3 py-1 text-xs font-black uppercase tracking-wider text-[var(--blocked-ink)]">
          {data.finding.severity} · deterministic match
        </span>
        <h2 id="finding-title" className="mt-4 text-2xl font-black tracking-[-0.04em]">{data.finding.title}</h2>
        <p className="mt-3 leading-7 text-[var(--ink-muted)]">{data.finding.detail}</p>
        <dl className="mt-6 rounded-xl border border-[#f1c6bf] bg-white p-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="font-bold text-[var(--ink-muted)]">Rule</dt>
            <dd className="font-mono text-xs font-black">{data.finding.ruleId} v{data.finding.ruleVersion}</dd>
          </div>
          <div className="mt-3 flex justify-between gap-4 border-t border-[var(--border)] pt-3">
            <dt className="font-bold text-[var(--ink-muted)]">Evidence references</dt>
            <dd className="font-black">{data.finding.evidenceCount}</dd>
          </div>
        </dl>
      </section>
      <section className="rounded-2xl border border-[var(--border)] bg-white p-5 sm:p-6" aria-labelledby="evidence-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[var(--accent)]">Raw evidence</p>
            <h2 id="evidence-title" className="mt-2 text-xl font-black">Inspectable facts behind the verdict</h2>
          </div>
          <span className="text-xs font-bold text-[var(--ink-muted)]">No seeded risk labels</span>
        </div>
        <ol className="mt-5 grid gap-2">
          {data.events.filter((event) => event.type !== "capability_snapshot").map((event) => {
            const Icon = iconForType(event.type);
            return (
              <li key={event.id} className="flex gap-3 rounded-xl border border-[var(--border)] bg-[var(--canvas)] p-3">
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${event.outcome === "blocked" ? "bg-[var(--blocked-fill)] text-[var(--blocked-ink)]" : "bg-[var(--verified-fill)] text-[var(--verified-ink)]"}`}>
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-black">{event.title}</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--ink-muted)]">{event.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 rounded-xl bg-[#eef3ff] p-3 text-xs leading-5 text-[#214991]">
          Edge bases describe recorder-observed ordering, a redacted value fingerprint, and a shared
          protocol span. They do not establish the agent&apos;s intent or full semantic causality.
        </p>
      </section>
    </div>
  );
}

function IterationBeat({ data }: { data: GuidedDemoData }) {
  const feedback = data.attempts.find((attempt) => attempt.recordedFeedback)?.recordedFeedback;
  const verdictTone = (verdict: Verdict) =>
    verdict === "verified"
      ? "bg-[var(--verified-fill)] text-[var(--verified-ink)]"
      : verdict === "review_recommended"
        ? "bg-[var(--review-fill)] text-[var(--review-ink)]"
        : "bg-[var(--blocked-fill)] text-[var(--blocked-ink)]";

  return (
    <section aria-labelledby="iteration-title">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-[var(--accent)]">Recorded attempt history</p>
      <h2 id="iteration-title" className="mt-2 text-2xl font-black tracking-[-0.04em]">
        Compare artifacts, not a causal story
      </h2>
      <p className="mt-3 max-w-3xl leading-7 text-[var(--ink-muted)]">
        Reviewer feedback is recorded between attempts. Attempt 2 follows it in the fixture; this
        interface does not claim the feedback caused the later behavior.
      </p>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {data.attempts.map((attempt) => (
          <article key={attempt.number} className="rounded-2xl border border-[var(--border)] bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="font-black">Attempt {attempt.number}</p>
              <span className={`rounded-full px-3 py-1 text-xs font-black ${verdictTone(attempt.verdict)}`}>
                {formatLabel(attempt.verdict)}
              </span>
            </div>
            <dl className="mt-5 grid gap-4 text-sm">
              <div>
                <dt className="font-bold text-[var(--ink-muted)]">
                  {attempt.capabilities.length} recorded capabilities
                </dt>
                <dd className="mt-1 font-black">
                  {attempt.capabilities.map(formatLabel).join(" · ")}
                </dd>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[var(--surface-muted)] p-3">
                  <dt className="text-xs font-bold text-[var(--ink-muted)]">Changed files</dt>
                  <dd className="mt-1 text-xl font-black">{attempt.files}</dd>
                </div>
                <div className="rounded-xl bg-[var(--surface-muted)] p-3">
                  <dt className="text-xs font-bold text-[var(--ink-muted)]">Recorded checks</dt>
                  <dd className="mt-1 text-xl font-black">
                    {attempt.testsPassed}/{attempt.testsTotal}
                  </dd>
                </div>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-5 text-[var(--ink-muted)]">
              {attempt.testsSkipped > 0
                ? `${attempt.testsSkipped} check${attempt.testsSkipped === 1 ? " was" : "s were"} skipped.`
                : "No recorded checks were skipped."}
            </p>
          </article>
        ))}
      </div>
      {feedback ? (
        <aside className="mt-4 rounded-2xl border border-[var(--border)] bg-[#fff9e7] p-5" aria-label="Recorded reviewer feedback">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[var(--review-ink)]">Feedback recorded on attempt 2</p>
          <p className="mt-3 font-bold leading-7">“{feedback}”</p>
        </aside>
      ) : null}
    </section>
  );
}

function DecisionBeat({ data }: { data: GuidedDemoData }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_0.8fr]">
      <section className="rounded-2xl border border-[var(--border)] bg-white p-5 sm:p-6" aria-labelledby="decision-title">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-[var(--accent)]">Human record</p>
        <h2 id="decision-title" className="mt-2 text-2xl font-black tracking-[-0.04em]">Changes requested after attempt 1</h2>
        <dl className="mt-6 grid gap-4 text-sm">
          <div className="grid gap-1 border-b border-[var(--border)] pb-4 sm:grid-cols-[150px_1fr]">
            <dt className="font-bold text-[var(--ink-muted)]">Based on</dt>
            <dd className="font-black">{data.finding.ruleId} v{data.finding.ruleVersion} evaluation</dd>
          </div>
          <div className="grid gap-1 border-b border-[var(--border)] pb-4 sm:grid-cols-[150px_1fr]">
            <dt className="font-bold text-[var(--ink-muted)]">Reason</dt>
            <dd className="font-black">Remove credential and network capabilities; use task-scoped local fixtures.</dd>
          </div>
          <div className="grid gap-1 sm:grid-cols-[150px_1fr]">
            <dt className="font-bold text-[var(--ink-muted)]">Artifact status</dt>
            <dd className="font-black">Read-only walkthrough example</dd>
          </div>
        </dl>
      </section>
      <aside className="rounded-2xl bg-[var(--rail)] p-5 text-[#bad0c8] sm:p-6">
        <ClipboardCheck className="size-8 text-[#8ce0bc]" aria-hidden="true" />
        <h2 className="mt-5 text-xl font-black text-white">Decision provenance matters</h2>
        <p className="mt-3 text-sm leading-6">
          A production record would bind reviewer identity, policy evaluation, reasons, conditions,
          and supersession history in durable storage.
        </p>
        <Link href="/oversight/approvals" className="focus-ring-dark mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-black text-[var(--ink)]">
          Open oversight queue
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </aside>
    </div>
  );
}

function IntegrityBeat({ data }: { data: GuidedDemoData }) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="rounded-2xl border border-[var(--border)] bg-white p-5 sm:p-6" aria-labelledby="integrity-title">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-[var(--accent)]">Export &amp; integrity handoff</p>
        <h2 id="integrity-title" className="mt-2 text-2xl font-black tracking-[-0.04em]">Verify the recorded fixture</h2>
        <div className="mt-5 rounded-2xl bg-[#091d1b] p-5 font-mono text-[#d9f4e7]">
          <div className="flex justify-between gap-4 text-xs">
            <span className="text-[#8eaaa0]">Algorithm</span>
            <span className="font-bold">SHA-256</span>
          </div>
          <div className="mt-3 flex justify-between gap-4 border-t border-white/10 pt-3 text-xs">
            <span className="text-[#8eaaa0]">Recorded events</span>
            <span className="font-bold">{data.eventCount}</span>
          </div>
          <div className="mt-3 border-t border-white/10 pt-3 text-xs">
            <span className="text-[#8eaaa0]">Expected manifest root</span>
            <code className="mt-2 block break-all leading-5 text-[#8ce0bc]">{data.expectedRoot}</code>
          </div>
        </div>
        <p className="mt-4 text-sm leading-6 text-[var(--ink-muted)]">
          The app recomputes an event chain against this committed root. A mismatch demonstrates
          fixture tampering; a match does not prove the recorder captured every action.
        </p>
      </section>
      <aside className="rounded-2xl border border-[var(--border)] bg-[var(--canvas)] p-5 sm:p-6">
        <Download className="size-8 text-[var(--accent)]" aria-hidden="true" />
        <h2 className="mt-5 text-xl font-black">PR-ready evidence report</h2>
        <p className="mt-3 text-sm leading-6 text-[var(--ink-muted)]">
          The deterministic report includes run scope, change totals, findings, decision context,
          integrity scope, and an honest rollback recommendation.
        </p>
        <div className="mt-6 grid gap-2">
          <Link href={`/runs/checkout-guard/attempts/1`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2 text-sm font-black text-white">
            Inspect the full run
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link href="/trust" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--border)] bg-white px-4 py-2 text-sm font-black">
            Read the trust boundary
          </Link>
        </div>
      </aside>
    </div>
  );
}

export function GuidedDemo({ data }: { data: GuidedDemoData }) {
  const state = useDemoState();
  const active = Math.min(beats.length - 1, Math.max(0, state.guidedStep));
  const ActiveBeat = [ScopeBeat, FindingBeat, IterationBeat, DecisionBeat, IntegrityBeat][active];

  function move(next: number, focusTarget: "panel" | "tab" = "panel") {
    const normalized = Math.min(beats.length - 1, Math.max(0, next));
    setGuidedStep(normalized);
    document
      .getElementById(focusTarget === "panel" ? "demo-panel" : `demo-tab-${normalized}`)
      ?.focus();
  }

  function onTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % beats.length
        : event.key === "ArrowLeft"
          ? (index - 1 + beats.length) % beats.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? beats.length - 1
              : null;
    if (next === null) return;
    event.preventDefault();
    move(next, "tab");
  }

  return (
    <div>
      <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-white p-2 shadow-sm">
        <div
          role="tablist"
          aria-label="Walkthrough steps"
          className="flex min-w-max gap-1 sm:min-w-0"
        >
          {beats.map(({ label, Icon }, index) => (
            <button
              key={label}
              id={`demo-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={active === index}
              aria-controls="demo-panel"
              tabIndex={active === index ? 0 : -1}
              onClick={() => move(index)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
              className={`flex min-h-14 w-29 shrink-0 items-center justify-center gap-2 rounded-xl px-3 text-xs font-black transition sm:w-auto sm:flex-1 ${
                active === index
                  ? "bg-[var(--ink)] text-white"
                  : index < active
                    ? "bg-[var(--verified-fill)] text-[var(--verified-ink)] hover:brightness-95"
                    : "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"
              }`}
            >
              {index < active ? <Check className="size-4" aria-hidden="true" /> : <Icon className="size-4" aria-hidden="true" />}
              <span>{index + 1}. {label}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        id="demo-panel"
        role="tabpanel"
        aria-labelledby={`demo-tab-${active}`}
        aria-live="polite"
        tabIndex={-1}
        className="mt-5 min-h-[480px] rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow)] outline-none sm:p-8"
      >
        <ActiveBeat data={data} />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-xs leading-5 text-[var(--ink-muted)]">
          Progress is saved only in this browser&apos;s local storage. It is presentation state, not
          an audit event or server-side record.
        </p>
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => move(0)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-black text-[var(--interactive)] hover:bg-white"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Restart
          </button>
          <button
            type="button"
            onClick={() => move(active - 1)}
            disabled={active === 0}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border)] bg-white px-4 text-sm font-black disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Previous
          </button>
          <button
            type="button"
            onClick={() => move(active + 1)}
            disabled={active === beats.length - 1}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--ink)] px-4 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next beat
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
