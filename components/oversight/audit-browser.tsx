"use client";

import { useMemo, useState } from "react";
import { FileClock, Filter, Search, ShieldCheck, UserRoundCheck } from "lucide-react";
import { Card, cx } from "@/components/ui";
import { useDemoState } from "@/lib/demo-store";
import { decisionsForRun, runs } from "@/lib/seed";

type AuditOrigin = "evidence" | "decision" | "annotation";

interface AuditEntry {
  id: string;
  timestamp: string;
  origin: AuditOrigin;
  title: string;
  detail: string;
  runId: string;
  attemptId: string;
  source: string;
  outcome: string;
}

function formatUtc(timestamp: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(new Date(timestamp));
}

function titleCase(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}

export function AuditBrowser() {
  const state = useDemoState();
  const [origin, setOrigin] = useState<"all" | AuditOrigin>("all");
  const [query, setQuery] = useState("");

  const entries = useMemo(() => {
    const evidence: AuditEntry[] = runs.flatMap((run) =>
      run.attempts.flatMap((attempt) =>
        attempt.events.map((event) => ({
          id: event.id,
          timestamp: event.timestamp,
          origin: "evidence" as const,
          title: event.title,
          detail: event.detail,
          runId: run.id,
          attemptId: attempt.id,
          source: `${event.source.adapter} ${event.source.adapterVersion} · ${event.actor.name}`,
          outcome: event.outcome ? titleCase(event.outcome) : "Observed",
        })),
      ),
    );
    const decisions: AuditEntry[] = runs.flatMap((run) =>
      decisionsForRun(run.id, state.decisions).map((decision) => ({
        id: decision.id,
        timestamp: decision.createdAt,
        origin: "decision" as const,
        title: titleCase(decision.kind),
        detail: decision.reason,
        runId: run.id,
        attemptId: decision.attemptId,
        source: `${decision.actor.name} · browser-only decision`,
        outcome: decision.supersededById ? "Superseded" : "Recorded",
      })),
    );
    const annotations: AuditEntry[] = state.annotations.map((annotation) => ({
      id: annotation.id,
      timestamp: annotation.createdAt,
      origin: "annotation" as const,
      title: "Evidence annotation",
      detail: annotation.text,
      runId: runs.find((run) => run.attempts.some((attempt) => attempt.id === annotation.attemptId))?.id ?? "unknown-run",
      attemptId: annotation.attemptId,
      source: `browser-only annotation · evidence ${annotation.evidenceId}`,
      outcome: "Recorded",
    }));
    return [...evidence, ...decisions, ...annotations].sort((left, right) => right.timestamp.localeCompare(left.timestamp));
  }, [state.annotations, state.decisions]);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = entries.filter(
    (entry) =>
      (origin === "all" || entry.origin === origin) &&
      (!normalizedQuery ||
        [entry.title, entry.detail, entry.runId, entry.attemptId, entry.source, entry.outcome]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery)),
  );

  const evidenceCount = entries.filter((entry) => entry.origin === "evidence").length;
  const decisionCount = entries.filter((entry) => entry.origin === "decision").length;

  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-2xl border border-[#b9d7ce] bg-[#eaf7f2] p-4 text-sm leading-6 text-[#234d44]">
        <strong className="font-black">Distinct origins, one chronology.</strong> Recorded evidence comes from immutable
        demo fixtures. Decisions and annotations include seeded examples plus records saved in this browser; reset clears
        only browser overlays. Re-evaluation markers have no timestamp in the frozen demo contract, so they are
        intentionally excluded from this chronological view.
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">All entries</p>
          <p className="mt-2 text-3xl font-black">{entries.length}</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">Across {runs.length} recorded runs</p>
        </Card>
        <Card className="p-5">
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">
            <ShieldCheck className="size-3.5 text-[var(--accent)]" aria-hidden="true" />
            Raw evidence
          </p>
          <p className="mt-2 text-3xl font-black">{evidenceCount}</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">Recorded adapter observations</p>
        </Card>
        <Card className="p-5">
          <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">
            <UserRoundCheck className="size-3.5 text-[var(--interactive)]" aria-hidden="true" />
            Decisions
          </p>
          <p className="mt-2 text-3xl font-black">{decisionCount}</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">Seeded and browser-only records</p>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="grid gap-4 border-b border-[var(--border)] p-5 md:grid-cols-[1fr_15rem]">
          <div>
            <label htmlFor="audit-search" className="text-sm font-black">Search the audit trail</label>
            <div className="relative mt-2">
              <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-[var(--ink-muted)]" aria-hidden="true" />
              <input
                id="audit-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-white py-2 pl-10 pr-3 text-sm"
                placeholder="Search event, run, attempt, or source"
              />
            </div>
          </div>
          <div>
            <label htmlFor="audit-origin" className="text-sm font-black">Origin</label>
            <div className="relative mt-2">
              <Filter className="pointer-events-none absolute left-3 top-3.5 size-4 text-[var(--ink-muted)]" aria-hidden="true" />
              <select
                id="audit-origin"
                value={origin}
                onChange={(event) => setOrigin(event.target.value as "all" | AuditOrigin)}
                className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-white py-2 pl-10 pr-3 text-sm font-bold"
              >
                <option value="all">All origins</option>
                <option value="evidence">Recorded evidence</option>
                <option value="decision">Human decisions</option>
                <option value="annotation">Browser annotations</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-b border-[var(--border)] bg-[var(--surface-muted)]/45 px-5 py-3 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p aria-live="polite">{filtered.length} of {entries.length} entries</p>
          <p>Newest first · timestamps shown in UTC</p>
        </div>

        {filtered.length ? (
          <ol className="divide-y divide-[var(--border)]">
            {filtered.map((entry) => (
              <li key={`${entry.origin}:${entry.id}`} className="grid gap-4 p-5 md:grid-cols-[9.5rem_1fr_auto] md:items-start">
                <time dateTime={entry.timestamp} className="text-xs font-bold leading-5 text-[var(--ink-muted)]">
                  {formatUtc(entry.timestamp)} UTC
                </time>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cx(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-black uppercase tracking-wider",
                        entry.origin === "evidence"
                          ? "bg-[#e6f1ee] text-[var(--accent-strong)]"
                          : entry.origin === "decision"
                            ? "bg-[#e7edff] text-[#214991]"
                            : "bg-[var(--review-fill)] text-[var(--review-ink)]",
                      )}
                    >
                      {entry.origin === "evidence" ? (
                        <ShieldCheck className="size-3" aria-hidden="true" />
                      ) : (
                        <UserRoundCheck className="size-3" aria-hidden="true" />
                      )}
                      {entry.origin === "evidence"
                        ? "Recorded evidence"
                        : entry.origin === "decision"
                          ? "Human decision"
                          : "Browser annotation"}
                    </span>
                    <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-bold">
                      {entry.outcome}
                    </span>
                  </div>
                  <h2 className="mt-2 font-black">{entry.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">{entry.detail}</p>
                  <p className="mt-2 break-words font-mono text-[0.68rem] leading-5 text-[var(--ink-muted)]">
                    {entry.source}
                  </p>
                </div>
                <div className="text-xs leading-5 text-[var(--ink-muted)] md:text-right">
                  <p className="font-black text-[var(--ink)]">{entry.runId}</p>
                  <p>{entry.attemptId}</p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="grid min-h-56 place-items-center p-6 text-center">
            <div>
              <FileClock className="mx-auto size-7 text-[var(--accent)]" aria-hidden="true" />
              <p className="mt-3 font-black">No audit entries match</p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Clear the search or select another origin.</p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
