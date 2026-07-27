"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Filter, Search, X } from "lucide-react";
import { Card, StatusBadge } from "@/components/ui";
import type { Run, Verdict } from "@/lib/domain";
import { evaluateAttempt, verdictLabel } from "@/lib/policy";
import { getPolicyPack } from "@/lib/seed";
import { formatDuration, formatRecordedAt } from "./presentation";

type VerdictFilter = "all" | Verdict;

export function RunsExplorer({ runs }: { runs: Run[] }) {
  const [query, setQuery] = useState("");
  const [verdict, setVerdict] = useState<VerdictFilter>("all");
  const normalizedQuery = query.trim().toLocaleLowerCase();

  const records = useMemo(
    () =>
      runs.map((run) => {
        const attempt = run.attempts.at(-1)!;
        const evaluation = evaluateAttempt(attempt, getPolicyPack(run.policyPackId, run.policyVersion));
        return { run, attempt, evaluation };
      }),
    [runs],
  );

  const filtered = records.filter(({ run, evaluation }) => {
    const haystack = [run.task, run.repository, run.branch, run.agent, run.model, evaluation.verdict, verdictLabel[evaluation.verdict]]
      .join(" ")
      .toLocaleLowerCase();
    return (!normalizedQuery || haystack.includes(normalizedQuery)) && (verdict === "all" || evaluation.verdict === verdict);
  });

  return (
    <section aria-labelledby="runs-list-heading" className="mt-8">
      <h2 id="runs-list-heading" className="sr-only">Recorded runs</h2>
      <Card className="p-4 md:p-5">
        <div className="grid gap-3 md:grid-cols-[minmax(260px,1fr)_240px_auto]">
          <label className="relative block">
            <span className="sr-only">Search recorded runs</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--ink-muted)]" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search task, repository, branch, or agent"
              className="min-h-11 w-full rounded-xl border border-[var(--border)] bg-white py-2 pl-10 pr-10 text-sm"
              type="search"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"
                aria-label="Clear search"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </label>
          <label className="relative block">
            <span className="sr-only">Filter by latest verdict</span>
            <Filter className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--ink-muted)]" aria-hidden="true" />
            <select
              value={verdict}
              onChange={(event) => setVerdict(event.target.value as VerdictFilter)}
              className="min-h-11 w-full appearance-none rounded-xl border border-[var(--border)] bg-white py-2 pl-10 pr-4 text-sm font-bold"
            >
              <option value="all">All latest verdicts</option>
              <option value="blocked">Blocked</option>
              <option value="changes_requested">Changes requested</option>
              <option value="review_recommended">Review recommended</option>
              <option value="verified">Verified</option>
            </select>
          </label>
          <div className="flex min-h-11 items-center justify-end px-2 text-sm font-bold text-[var(--ink-muted)]" aria-live="polite">
            {filtered.length} of {records.length} runs
          </div>
        </div>
      </Card>

      {filtered.length ? (
        <>
          <Card className="mt-4 hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] border-collapse text-left">
                <caption className="sr-only">Recorded agent runs with latest deterministic policy verdict</caption>
                <thead>
                  <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">
                    <th scope="col" className="px-5 py-3">Run</th>
                    <th scope="col" className="px-4 py-3">Agent</th>
                    <th scope="col" className="px-4 py-3">Latest verdict</th>
                    <th scope="col" className="px-4 py-3">Attempts</th>
                    <th scope="col" className="px-4 py-3">Recorded</th>
                    <th scope="col" className="px-4 py-3"><span className="sr-only">Open</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {filtered.map(({ run, attempt, evaluation }) => (
                    <tr key={run.id} className="group hover:bg-[var(--surface-muted)]">
                      <th scope="row" className="max-w-[370px] px-5 py-4 align-top">
                        <Link href={`/runs/${run.id}/attempts/${attempt.number}`} className="block rounded-lg">
                          <span className="block font-black tracking-[-0.02em] group-hover:text-[var(--accent)]">{run.task}</span>
                          <span className="mt-1 block truncate text-xs font-medium text-[var(--ink-muted)]">{run.repository} · {run.branch}</span>
                        </Link>
                      </th>
                      <td className="px-4 py-4 align-top">
                        <span className="block text-sm font-bold">{run.agent}</span>
                        <span className="mt-1 block text-xs text-[var(--ink-muted)]">{run.model}</span>
                      </td>
                      <td className="px-4 py-4 align-top">
                        <StatusBadge verdict={evaluation.verdict} compact />
                        <span className="mt-2 block text-xs text-[var(--ink-muted)]">{run.policyPackId} v{run.policyVersion}</span>
                      </td>
                      <td className="px-4 py-4 align-top text-sm">
                        <span className="font-black">{run.attempts.length}</span>
                        <span className="mt-1 block text-xs text-[var(--ink-muted)]">Latest {formatDuration(attempt.durationMs)}</span>
                      </td>
                      <td className="px-4 py-4 align-top text-sm">{formatRecordedAt(attempt.startedAt, true)}</td>
                      <td className="px-4 py-4 align-middle">
                        <Link
                          href={`/runs/${run.id}/attempts/${attempt.number}`}
                          className="grid size-10 place-items-center rounded-xl text-[var(--interactive)] hover:bg-white"
                          aria-label={`Open ${run.task}, attempt ${attempt.number}`}
                        >
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="mt-4 grid gap-3 md:hidden">
            {filtered.map(({ run, attempt, evaluation }) => (
              <Link key={run.id} href={`/runs/${run.id}/attempts/${attempt.number}`} className="group">
                <Card className="p-5 transition group-hover:border-[var(--accent)]">
                  <div className="flex items-start justify-between gap-3">
                    <StatusBadge verdict={evaluation.verdict} compact />
                    <ArrowRight className="mt-1 size-4 text-[var(--interactive)]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-black tracking-[-0.02em]">{run.task}</h3>
                  <p className="mt-1 text-sm text-[var(--ink-muted)]">{run.repository}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-4 text-xs">
                    <div>
                      <dt className="text-[var(--ink-muted)]">Agent</dt>
                      <dd className="mt-1 font-bold">{run.agent}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--ink-muted)]">Attempts</dt>
                      <dd className="mt-1 font-bold">{run.attempts.length} · latest {formatDuration(attempt.durationMs)}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--ink-muted)]">Policy</dt>
                      <dd className="mt-1 font-bold">{run.policyPackId} v{run.policyVersion}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--ink-muted)]">Recorded</dt>
                      <dd className="mt-1 font-bold">{formatRecordedAt(attempt.startedAt, true)}</dd>
                    </div>
                  </dl>
                </Card>
              </Link>
            ))}
          </div>
        </>
      ) : (
        <Card className="mt-4 p-10 text-center">
          <Search className="mx-auto size-7 text-[var(--ink-muted)]" aria-hidden="true" />
          <h3 className="mt-3 font-black">No recorded runs match</h3>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">Try a broader search or reset the verdict filter.</p>
          <button
            type="button"
            className="mt-5 min-h-11 rounded-xl border border-[var(--border)] bg-white px-4 text-sm font-bold"
            onClick={() => {
              setQuery("");
              setVerdict("all");
            }}
          >
            Reset filters
          </button>
        </Card>
      )}
    </section>
  );
}
