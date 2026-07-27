"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock3,
  FileClock,
  Laptop,
  LockKeyhole,
  MessageSquareText,
} from "lucide-react";
import { Card, SeverityBadge, StatusBadge, cx } from "@/components/ui";
import { addDecision, useDemoState } from "@/lib/demo-store";
import type { DecisionKind, DecisionRecord, Persona } from "@/lib/domain";
import { evaluateAttempt } from "@/lib/policy";
import { decisionsForRun, getPolicyPack, runs, seededDecisions } from "@/lib/seed";

const personaLabels: Record<Persona, string> = {
  owner: "Owner",
  admin: "Admin",
  reviewer: "Reviewer",
  developer: "Developer",
  viewer: "Viewer",
};

const decisionLabels: Record<DecisionKind, string> = {
  approved: "Approve",
  approved_with_condition: "Approve with conditions",
  changes_requested: "Request changes",
  rejected: "Reject",
};

const decisionedAttemptIds = new Set(seededDecisions.map((decision) => decision.attemptId));

const reviewQueue = runs
  .flatMap((run) =>
    run.attempts.map((attempt) => {
      const policyPack = getPolicyPack(run.policyPackId, run.policyVersion);
      const evaluation = evaluateAttempt(
        attempt,
        policyPack,
        new Date(new Date(attempt.startedAt).getTime() + attempt.durationMs).toISOString(),
      );
      return { run, attempt, evaluation, policyPack };
    }),
  )
  .filter((item) => item.evaluation.verdict !== "verified" || decisionedAttemptIds.has(item.attempt.id))
  .sort((left, right) => right.evaluation.createdAt.localeCompare(left.evaluation.createdAt));

function formatUtc(timestamp: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(new Date(timestamp));
}

function activeDecision(decisions: DecisionRecord[]) {
  return [...decisions]
    .filter((decision) => !decision.supersededById)
    .sort((left, right) => left.createdAt.localeCompare(right.createdAt))
    .at(-1);
}

function DecisionFields({
  idPrefix,
  kind,
  reason,
  conditions,
  error,
  disabled,
  onKind,
  onReason,
  onConditions,
}: {
  idPrefix: string;
  kind: DecisionKind;
  reason: string;
  conditions: string;
  error: string;
  disabled: boolean;
  onKind: (value: DecisionKind) => void;
  onReason: (value: string) => void;
  onConditions: (value: string) => void;
}) {
  const helpId = `${idPrefix}-reason-help`;
  const errorId = `${idPrefix}-reason-error`;
  return (
    <fieldset disabled={disabled} className="grid gap-4">
      <div>
        <label htmlFor={`${idPrefix}-kind`} className="text-sm font-black">Decision</label>
        <select
          id={`${idPrefix}-kind`}
          value={kind}
          onChange={(event) => onKind(event.target.value as DecisionKind)}
          className="mt-2 min-h-11 w-full rounded-xl border border-[var(--border)] bg-white px-3 text-sm font-bold disabled:cursor-not-allowed"
        >
          {(Object.entries(decisionLabels) as Array<[DecisionKind, string]>).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-reason`} className="text-sm font-black">Reason <span aria-hidden="true">*</span></label>
        <textarea
          id={`${idPrefix}-reason`}
          value={reason}
          onChange={(event) => onReason(event.target.value)}
          rows={4}
          required
          aria-required="true"
          aria-invalid={!!error}
          aria-describedby={error ? `${helpId} ${errorId}` : helpId}
          className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm leading-6 disabled:cursor-not-allowed"
          placeholder="Tie the decision to recorded evidence and the next action."
        />
        <p id={helpId} className="mt-1 text-xs leading-5 text-[var(--ink-muted)]">
          Required. This explanation is stored with the browser-only decision record.
        </p>
        {error ? <p id={errorId} className="mt-1 text-xs font-bold text-[var(--blocked-ink)]" role="alert">{error}</p> : null}
      </div>

      <div>
        <label htmlFor={`${idPrefix}-conditions`} className="text-sm font-black">Conditions</label>
        <textarea
          id={`${idPrefix}-conditions`}
          value={conditions}
          onChange={(event) => onConditions(event.target.value)}
          rows={3}
          className="mt-2 w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm leading-6 disabled:cursor-not-allowed"
          placeholder={"One condition per line\nExample: Attach mobile screenshot evidence"}
        />
        <p className="mt-1 text-xs leading-5 text-[var(--ink-muted)]">
          “Approve with conditions” requires at least one non-empty line.
        </p>
      </div>
    </fieldset>
  );
}

export function DecisionWorkbench() {
  const state = useDemoState();
  const [selectedId, setSelectedId] = useState(reviewQueue[0]?.attempt.id ?? "");
  const [kind, setKind] = useState<DecisionKind>("changes_requested");
  const [reason, setReason] = useState("");
  const [conditions, setConditions] = useState("");
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const selected = reviewQueue.find((item) => item.attempt.id === selectedId) ?? reviewQueue[0];
  if (!selected) return null;

  const canRecord = ["owner", "admin", "reviewer"].includes(state.persona);
  const decisions = decisionsForRun(selected.run.id, state.decisions).filter(
    (decision) => decision.attemptId === selected.attempt.id,
  );
  const currentDecision = activeDecision(decisions);

  function submitDecision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setConfirmation("");
    const cleanReason = reason.trim();
    const cleanConditions = conditions
      .split("\n")
      .map((condition) => condition.trim())
      .filter(Boolean);

    if (!cleanReason) {
      setError("Explain why this decision follows from the recorded evidence.");
      return;
    }
    if (kind === "approved_with_condition" && cleanConditions.length === 0) {
      setError("Add at least one condition for a conditional approval.");
      return;
    }

    const createdAt = new Date().toISOString();
    const decision: DecisionRecord = {
      id: `decision:${selected.attempt.id}:${createdAt}`,
      runId: selected.run.id,
      attemptId: selected.attempt.id,
      evaluationId: selected.evaluation.id,
      kind,
      reason: cleanReason,
      conditions: cleanConditions,
      actor: {
        type: "human",
        id: `demo-${state.persona}`,
        name: `${personaLabels[state.persona]} persona`,
      },
      createdAt,
      supersedesId: currentDecision?.id,
      browserOnly: true,
    };

    if (addDecision(decision, currentDecision)) {
      setError("");
      setReason("");
      setConditions("");
      setConfirmation(`${decisionLabels[kind]} recorded in this browser.`);
    } else {
      setError("This browser blocked local storage. No decision was recorded.");
    }
  }

  return (
    <div className="mt-8 grid gap-6 xl:grid-cols-[22rem_minmax(0,1fr)]">
      <aside aria-labelledby="queue-heading">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 id="queue-heading" className="text-lg font-black">Review queue</h2>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">Derived from recorded evaluations</p>
          </div>
          <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-black">
            {reviewQueue.length} items
          </span>
        </div>
        <div className="mt-3 grid gap-2">
          {reviewQueue.map((item) => {
            const itemDecisions = decisionsForRun(item.run.id, state.decisions).filter(
              (decision) => decision.attemptId === item.attempt.id,
            );
            const itemActiveDecision = activeDecision(itemDecisions);
            const selectedItem = item.attempt.id === selected.attempt.id;
            return (
              <button
                type="button"
                key={item.attempt.id}
                onClick={() => {
                  setSelectedId(item.attempt.id);
                  setError("");
                  setConfirmation("");
                }}
                aria-pressed={selectedItem}
                className={cx(
                  "rounded-2xl border p-4 text-left transition",
                  selectedItem
                    ? "border-[var(--accent)] bg-[#eaf7f2]"
                    : "border-[var(--border)] bg-[var(--surface)] hover:border-[#9cbeb5]",
                )}
              >
                <span className="flex items-start justify-between gap-3">
                  <StatusBadge verdict={item.evaluation.verdict} compact />
                  <ChevronRight className="mt-1 size-4 text-[var(--ink-muted)]" aria-hidden="true" />
                </span>
                <span className="mt-3 block text-sm font-black leading-5">{item.run.task}</span>
                <span className="mt-1 block text-xs text-[var(--ink-muted)]">
                  Attempt {item.attempt.number} · {item.run.repository}
                </span>
                <span className="mt-3 block text-xs font-bold text-[var(--ink-muted)]">
                  {itemActiveDecision ? `Active: ${decisionLabels[itemActiveDecision.kind]}` : "No decision recorded"}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      <div className="min-w-0 space-y-6">
        <Card className="overflow-hidden">
          <div className="border-b border-[var(--border)] bg-[var(--surface-muted)]/45 p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">
                  {selected.run.repository} · attempt {selected.attempt.number}
                </p>
                <h2 className="mt-2 text-2xl font-black tracking-[-0.035em]">{selected.run.task}</h2>
                <p className="mt-2 text-sm text-[var(--ink-muted)]">
                  {selected.run.agent} · {selected.run.model} · {selected.policyPack.name} v{selected.policyPack.version}
                </p>
              </div>
              <StatusBadge verdict={selected.evaluation.verdict} />
            </div>
          </div>
          <div className="grid gap-px bg-[var(--border)] sm:grid-cols-3">
            <div className="bg-[var(--surface)] p-4">
              <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Findings</p>
              <p className="mt-2 text-2xl font-black">{selected.evaluation.findings.length}</p>
            </div>
            <div className="bg-[var(--surface)] p-4">
              <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Recorded events</p>
              <p className="mt-2 text-2xl font-black">{selected.attempt.events.length}</p>
            </div>
            <div className="bg-[var(--surface)] p-4">
              <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Recorded tests</p>
              <p className="mt-2 text-2xl font-black">{selected.attempt.tests.length}</p>
            </div>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {selected.evaluation.findings.map((finding) => (
              <article key={finding.id} className="p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <SeverityBadge severity={finding.severity} />
                  <span className="font-mono text-xs font-bold">{finding.ruleId} · v{finding.ruleVersion}</span>
                </div>
                <h3 className="mt-2 font-black">{finding.title}</h3>
                <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">{finding.detail}</p>
                <p className="mt-2 text-xs font-bold text-[var(--ink-muted)]">
                  Evidence: {finding.evidenceRefs.map((reference) => `${reference.scope}:${reference.id}`).join(", ")}
                </p>
              </article>
            ))}
          </div>
          <div className="border-t border-[var(--border)] p-4 text-right">
            <Link
              href={`/runs/${selected.run.id}/attempts/${selected.attempt.number}`}
              className="inline-flex min-h-11 items-center text-sm font-black text-[var(--interactive)] underline decoration-2 underline-offset-4"
            >
              Open full evidence review
            </Link>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-[var(--border)] p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <MessageSquareText className="size-5 text-[var(--accent)]" aria-hidden="true" />
                  <h2 className="text-xl font-black">Record a decision</h2>
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
                  Demo personas control visible actions only. They are not authentication or authorization.
                </p>
              </div>
              <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-black">
                Viewing as {personaLabels[state.persona]}
              </span>
            </div>
          </div>

          <div className="p-5">
            <div className="mb-5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]/50 p-3 text-xs leading-5 text-[var(--ink-muted)]">
              Decisions are saved only to this browser’s local storage. They are not sent to a server and can be cleared
              with the reset control in the top bar.
            </div>

            <form onSubmit={submitDecision} className="hidden min-[901px]:block">
              {!canRecord ? (
                <div className="mb-4 flex gap-3 rounded-xl bg-[var(--review-fill)] p-3 text-sm text-[var(--review-ink)]">
                  <LockKeyhole className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <p>
                    The {personaLabels[state.persona]} persona can inspect decisions but cannot record one. Choose owner,
                    admin, or reviewer in the top bar to exercise the demo control.
                  </p>
                </div>
              ) : null}
              <DecisionFields
                idPrefix="desktop-decision"
                kind={kind}
                reason={reason}
                conditions={conditions}
                error={error}
                disabled={!canRecord}
                onKind={setKind}
                onReason={setReason}
                onConditions={setConditions}
              />
              <button
                type="submit"
                disabled={!canRecord}
                className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2 text-sm font-black text-white hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Record browser-only decision
              </button>
            </form>

            <div className="min-[901px]:hidden">
              <div className="mb-4 flex gap-3 rounded-xl bg-[var(--review-fill)] p-3 text-sm leading-6 text-[var(--review-ink)]">
                <Laptop className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p>
                  Mobile is review-only. Open this decision workspace at 901px or wider to author a decision.
                </p>
              </div>
              <DecisionFields
                idPrefix="mobile-decision"
                kind={kind}
                reason={reason}
                conditions={conditions}
                error=""
                disabled
                onKind={setKind}
                onReason={setReason}
                onConditions={setConditions}
              />
              <button
                type="button"
                disabled
                className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2 text-sm font-black text-white opacity-45"
              >
                <LockKeyhole className="size-4" aria-hidden="true" />
                Desktop required to record
              </button>
            </div>

            <p
              className={confirmation ? "mt-4 flex items-center gap-2 rounded-xl bg-[var(--verified-fill)] p-3 text-sm font-bold text-[var(--verified-ink)]" : "sr-only"}
              role="status"
              aria-live="polite"
            >
              {confirmation ? <CheckCircle2 className="size-4" aria-hidden="true" /> : null}
              {confirmation}
            </p>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] p-5">
            <div>
              <h2 className="text-lg font-black">Decision history</h2>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">Recorded order and supersession chain for this attempt</p>
            </div>
            <FileClock className="size-5 text-[var(--accent)]" aria-hidden="true" />
          </div>
          {decisions.length ? (
            <ol className="divide-y divide-[var(--border)]">
              {[...decisions].reverse().map((decision) => (
                <li key={decision.id} className="p-5">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-black">
                          {decisionLabels[decision.kind]}
                        </span>
                        {decision.supersededById ? (
                          <span className="rounded-full bg-[var(--review-fill)] px-2.5 py-1 text-xs font-black text-[var(--review-ink)]">
                            Superseded
                          </span>
                        ) : (
                          <span className="rounded-full bg-[var(--verified-fill)] px-2.5 py-1 text-xs font-black text-[var(--verified-ink)]">
                            Active record
                          </span>
                        )}
                      </div>
                      <p className="mt-3 text-sm font-bold leading-6">{decision.reason}</p>
                      {decision.conditions.length ? (
                        <ul className="mt-2 list-disc pl-5 text-sm text-[var(--ink-muted)]">
                          {decision.conditions.map((condition) => <li key={condition}>{condition}</li>)}
                        </ul>
                      ) : null}
                    </div>
                    <div className="shrink-0 text-xs leading-5 text-[var(--ink-muted)] sm:text-right">
                      <p className="font-bold">{decision.actor.name}</p>
                      <p className="flex items-center gap-1 sm:justify-end">
                        <Clock3 className="size-3" aria-hidden="true" />
                        {formatUtc(decision.createdAt)} UTC
                      </p>
                    </div>
                  </div>
                  <dl className="mt-3 grid gap-1 font-mono text-[0.68rem] leading-5 text-[var(--ink-muted)]">
                    {decision.supersedesId ? (
                      <div><dt className="inline font-sans font-black">Supersedes: </dt><dd className="inline break-all">{decision.supersedesId}</dd></div>
                    ) : null}
                    {decision.supersededById ? (
                      <div><dt className="inline font-sans font-black">Superseded by: </dt><dd className="inline break-all">{decision.supersededById}</dd></div>
                    ) : null}
                  </dl>
                </li>
              ))}
            </ol>
          ) : (
            <div className="grid min-h-40 place-items-center p-6 text-center">
              <div>
                <CircleAlert className="mx-auto size-6 text-[var(--accent)]" aria-hidden="true" />
                <p className="mt-3 font-black">No decision for this attempt</p>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">Record one above to add a browser-only audit entry.</p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
