"use client";

import { useState } from "react";
import { ArrowRight, Braces, GitCompare, History, Play, ShieldCheck } from "lucide-react";
import { Card, SeverityBadge, StatusBadge, cx } from "@/components/ui";
import { markReEvaluated, useDemoState } from "@/lib/demo-store";
import type { EvaluationRecord, PolicyPredicate } from "@/lib/domain";
import { evaluateAttempt } from "@/lib/policy";
import { DEMO_NOW, getPolicyPack, getRun, policyPacks } from "@/lib/seed";

const testTamperRun = getRun("test-tamper");
if (!testTamperRun) throw new Error("The test-tamper fixture is required by the policy lab.");
const testTamperAttempt = testTamperRun.attempts[0];

function describePredicate(predicate: PolicyPredicate): string {
  switch (predicate.kind) {
    case "path_glob":
      return `${predicate.eventType ? `${predicate.eventType} on ` : ""}path matching ${predicate.pattern}`;
    case "host_in_denylist":
      return `host is in denylist: ${predicate.hosts.join(", ")}`;
    case "host_not_in_allowlist":
      return `host is outside allowlist: ${predicate.hosts.join(", ")}`;
    case "event_type_present":
      return `${predicate.eventType} event is present${predicate.outcome ? ` with outcome ${predicate.outcome}` : ""}`;
    case "event_count_gt":
      return `more than ${predicate.count} ${predicate.eventType ?? "total"} events`;
    case "diff_removes_matching":
      return `removed diff line matches /${predicate.pattern}/i`;
    case "diff_adds_matching":
      return `added diff line matches /${predicate.pattern}/i`;
    case "test_assertion_delta_lt":
      return `assertion delta is less than ${predicate.delta}`;
    case "sql_contains_ddl":
      return `recorded SQL matches /${predicate.pattern}/i`;
    case "capability_granted":
      return `${predicate.capability} capability was recorded as granted`;
    case "sequence_within":
      return `${predicate.steps.map((step) => step.type).join(" → ")} within ${predicate.maxGap} intervening events`;
  }
}

function compareEvaluations(original: EvaluationRecord, next: EvaluationRecord) {
  const originalKeys = new Set(original.findings.map((finding) => finding.findingKey));
  const nextKeys = new Set(next.findings.map((finding) => finding.findingKey));
  return {
    added: next.findings.filter((finding) => !originalKeys.has(finding.findingKey)),
    resolved: original.findings.filter((finding) => !nextKeys.has(finding.findingKey)),
    shared: next.findings.filter((finding) => originalKeys.has(finding.findingKey)),
  };
}

function PolicyPackCard({
  pack,
  selected,
  onSelect,
}: {
  pack: (typeof policyPacks)[number];
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cx(
        "min-h-36 rounded-2xl border p-5 text-left transition",
        selected
          ? "border-[var(--accent)] bg-[#eaf7f2] shadow-[0_0_0_2px_rgba(15,118,110,0.12)]"
          : "border-[var(--border)] bg-[var(--surface)] hover:border-[#9cbeb5]",
      )}
    >
      <span className="flex items-start justify-between gap-3">
        <span>
          <span className="block text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">
            {pack.mode} pack
          </span>
          <span className="mt-1 block text-lg font-black">
            {pack.name} v{pack.version}
          </span>
        </span>
        <span
          className={cx(
            "rounded-full px-2.5 py-1 text-xs font-black",
            selected ? "bg-[var(--accent)] text-white" : "bg-[var(--surface-muted)] text-[var(--ink-muted)]",
          )}
        >
          {selected ? "Viewing" : `${pack.rules.length} rules`}
        </span>
      </span>
      <span className="mt-4 block text-sm leading-6 text-[var(--ink-muted)]">{pack.description}</span>
    </button>
  );
}

export function PolicyLab() {
  const state = useDemoState();
  const [selectedKey, setSelectedKey] = useState("balanced:3");
  const [storageError, setStorageError] = useState("");
  const selectedPack =
    policyPacks.find((pack) => `${pack.id}:${pack.version}` === selectedKey) ?? policyPacks[1];
  const wasReEvaluated = state.reEvaluatedAttemptIds.includes(testTamperAttempt.id);

  const originalPack = getPolicyPack("balanced", 2);
  const currentPack = getPolicyPack("balanced", 3);
  const originalEvaluatedAt = new Date(
    new Date(testTamperAttempt.startedAt).getTime() + testTamperAttempt.durationMs,
  ).toISOString();
  const originalEvaluation = evaluateAttempt(testTamperAttempt, originalPack, originalEvaluatedAt);
  const browserEvaluation = evaluateAttempt(testTamperAttempt, currentPack, DEMO_NOW);
  const comparison = compareEvaluations(originalEvaluation, browserEvaluation);

  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-2xl border border-[#b9d7ce] bg-[#eaf7f2] p-4 text-sm leading-6 text-[#234d44]">
        <strong className="font-black">Deterministic demonstration.</strong> Packs use a closed set of predicates over
        recorded events, diffs, tests, and capabilities. They do not execute user-authored policy code.
      </div>

      <section aria-labelledby="pack-catalog-heading">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="pack-catalog-heading" className="text-xl font-black tracking-[-0.03em]">Versioned policy packs</h2>
            <p className="mt-1 text-sm text-[var(--ink-muted)]">Choose a pack to inspect its exact rules and predicates.</p>
          </div>
          <span className="text-xs font-bold text-[var(--ink-muted)]">{policyPacks.length} immutable demo versions</span>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {policyPacks.map((pack) => {
            const key = `${pack.id}:${pack.version}`;
            return (
              <PolicyPackCard
                key={key}
                pack={pack}
                selected={selectedKey === key}
                onSelect={() => setSelectedKey(key)}
              />
            );
          })}
        </div>
      </section>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-[var(--border)] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">Policy definition</p>
            <h2 className="mt-1 text-xl font-black">{selectedPack.name} v{selectedPack.version}</h2>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-black">
            <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1.5">Mode: {selectedPack.mode}</span>
            <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1.5">{selectedPack.rules.length} rules</span>
            <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1.5">All predicates must match</span>
          </div>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {selectedPack.rules.map((rule) => (
            <article key={`${rule.id}:${rule.version}`} className="grid gap-4 p-5 lg:grid-cols-[8rem_1fr_12rem]">
              <div>
                <p className="font-mono text-sm font-black">{rule.id}</p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">Rule v{rule.version}</p>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-black">{rule.name}</h3>
                  <SeverityBadge severity={rule.severity} />
                </div>
                <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">{rule.description}</p>
                <ul className="mt-3 grid gap-2" aria-label={`${rule.name} predicates`}>
                  {rule.predicates.map((predicate, index) => (
                    <li key={`${predicate.kind}:${index}`} className="flex gap-2 text-xs leading-5">
                      <Braces className="mt-0.5 size-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                      <code>{describePredicate(predicate)}</code>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:text-right">
                <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Enforcement</p>
                <p className="mt-1 font-mono text-sm font-bold">{rule.enforcement}</p>
              </div>
            </article>
          ))}
        </div>

        <details className="border-t border-[var(--border)] bg-[#132421] text-[#dbece7]">
          <summary className="cursor-pointer px-5 py-4 text-sm font-black focus-visible:outline-[#a5f3d2]">
            View normalized JSON
          </summary>
          <pre className="max-h-[30rem] overflow-auto border-t border-white/10 p-5 text-xs leading-6">
            {JSON.stringify(selectedPack, null, 2)}
          </pre>
        </details>
      </Card>

      <section aria-labelledby="reevaluation-heading">
        <Card className="overflow-hidden">
          <div className="grid gap-6 border-b border-[var(--border)] bg-[var(--surface-muted)]/45 p-5 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <div className="flex items-center gap-2">
                <GitCompare className="size-5 text-[var(--accent)]" aria-hidden="true" />
                <p className="text-xs font-black uppercase tracking-wider text-[var(--accent)]">Point-in-time policy lab</p>
              </div>
              <h2 id="reevaluation-heading" className="mt-2 text-2xl font-black tracking-[-0.035em]">
                Re-evaluate the test-tamper evidence
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--ink-muted)]">
                The recorded attempt stays fixed. Balanced v2 and v3 interpret the same event, patch, and test facts as
                separate evaluation records.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setStorageError(
                  markReEvaluated(testTamperAttempt.id)
                    ? ""
                    : "This browser blocked local storage. The re-evaluation marker was not saved.",
                );
              }}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--ink)] px-4 py-2 text-sm font-black text-white hover:bg-[var(--accent-strong)]"
            >
              <Play className="size-4" aria-hidden="true" />
              {wasReEvaluated ? "Recompute in browser" : "Run v3 in browser"}
            </button>
            {storageError ? (
              <p className="text-sm font-bold text-[var(--blocked-ink)] lg:text-right" role="alert">{storageError}</p>
            ) : null}
          </div>

          <div className="grid gap-px bg-[var(--border)] md:grid-cols-[1fr_auto_1fr]">
            <div className="bg-[var(--surface)] p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">
                  Evaluation under the run&apos;s recorded pack
                </p>
                <History className="size-4 text-[var(--ink-muted)]" aria-hidden="true" />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <StatusBadge verdict={originalEvaluation.verdict} />
                <span className="font-mono text-xs">Balanced v2</span>
              </div>
              <p className="mt-3 text-xs leading-5 text-[var(--ink-muted)]">
                Deterministic output: {originalEvaluation.id}<br />
                Browser-computed from the recorded attempt under Balanced v2
              </p>
              <ul className="mt-4 grid gap-2">
                {originalEvaluation.findings.map((finding) => (
                  <li key={finding.id} className="rounded-xl border border-[var(--border)] p-3">
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={finding.severity} />
                      <span className="font-mono text-xs font-bold">{finding.ruleId}</span>
                    </div>
                    <p className="mt-2 text-sm font-bold">{finding.title}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hidden bg-[var(--surface-muted)] px-2 md:grid md:place-items-center" aria-hidden="true">
              <ArrowRight className="size-5 text-[var(--ink-muted)]" />
            </div>

            <div className="bg-[var(--surface)] p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">
                  Browser-computed re-evaluation
                </p>
                <ShieldCheck className="size-4 text-[var(--accent)]" aria-hidden="true" />
              </div>
              {wasReEvaluated ? (
                <>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <StatusBadge verdict={browserEvaluation.verdict} />
                    <span className="font-mono text-xs">Balanced v3</span>
                  </div>
                  <p className="mt-3 text-xs leading-5 text-[var(--ink-muted)]">
                    Deterministic output: {browserEvaluation.id}<br />
                    Computed from bundled evidence; not written to a server
                  </p>
                  <ul className="mt-4 grid gap-2">
                    {browserEvaluation.findings.map((finding) => (
                      <li key={finding.id} className="rounded-xl border border-[var(--border)] p-3">
                        <div className="flex items-center gap-2">
                          <SeverityBadge severity={finding.severity} />
                          <span className="font-mono text-xs font-bold">{finding.ruleId}</span>
                        </div>
                        <p className="mt-2 text-sm font-bold">{finding.title}</p>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <div className="mt-4 grid min-h-44 place-items-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface-muted)]/45 p-5 text-center">
                  <div>
                    <Braces className="mx-auto size-6 text-[var(--accent)]" aria-hidden="true" />
                    <p className="mt-3 font-black">Ready to evaluate locally</p>
                    <p className="mt-1 max-w-xs text-sm leading-6 text-[var(--ink-muted)]">
                      Run v3 to compute a separate result without modifying the historical v2 record.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div
            className={wasReEvaluated ? "border-t border-[var(--border)] bg-[#f9fbf9] p-5" : "sr-only"}
            role="status"
            aria-live="polite"
          >
            {wasReEvaluated ? (
              <>
              <p className="font-black">Comparison by stable finding identity</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[var(--border)] bg-white p-3">
                  <p className="text-2xl font-black">{comparison.added.length}</p>
                  <p className="text-xs font-bold text-[var(--ink-muted)]">Added in v3</p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-white p-3">
                  <p className="text-2xl font-black">{comparison.resolved.length}</p>
                  <p className="text-xs font-bold text-[var(--ink-muted)]">No longer emitted</p>
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-white p-3">
                  <p className="text-2xl font-black">{comparison.shared.length}</p>
                  <p className="text-xs font-bold text-[var(--ink-muted)]">Shared identities</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-5 text-[var(--ink-muted)]">
                {comparison.resolved.map((finding) => finding.ruleId).join(", ") || "No rules"} no longer emitted;{" "}
                {comparison.added.map((finding) => finding.ruleId).join(", ") || "no rules"} added. This is a new
                interpretation of historical evidence, not proof that a stored evaluator produced it.
              </p>
              </>
            ) : null}
          </div>
        </Card>
      </section>
    </div>
  );
}
