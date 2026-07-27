"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  FileCode2,
  Fingerprint,
  GitBranch,
  ImageIcon,
  Link2,
  ShieldCheck,
} from "lucide-react";
import { Card, cx } from "@/components/ui";
import type {
  EvidenceManifest,
  RunAttempt,
  RunSelection,
} from "@/lib/domain";
import { parseUnifiedDiff } from "@/lib/diff";
import { buildManifest } from "@/lib/integrity";
import { useRunDispatch } from "@/components/run-detail-context";
import { formatEventType, formatRecordedAt, outcomeLabel } from "./presentation";

function EvidenceLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dfe8ff] px-2.5 py-1 text-[0.68rem] font-black uppercase tracking-wider text-[#214991]">
      <Fingerprint className="size-3" aria-hidden="true" /> {children}
    </span>
  );
}

export function ChangesPanel({
  attempt,
  selection,
}: {
  attempt: RunAttempt;
  selection: RunSelection;
}) {
  const dispatch = useRunDispatch();
  const selectedFile = attempt.files.find((file) => file.id === selection.fileId) ?? attempt.files[0];

  if (!selectedFile) {
    return (
      <Card className="p-8 text-center">
        <FileCode2 className="mx-auto size-7 text-[var(--ink-muted)]" aria-hidden="true" />
        <h3 className="mt-3 font-black">No file changes recorded</h3>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">This attempt’s evidence contains no unified diff.</p>
      </Card>
    );
  }

  const lines = parseUnifiedDiff(selectedFile.patch);

  return (
    <div className="grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)]">
      <Card className="h-fit overflow-hidden">
        <div className="border-b border-[var(--border)] p-4">
          <h3 className="font-black">Changed files</h3>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">{attempt.files.length} recorded file{attempt.files.length === 1 ? "" : "s"}</p>
        </div>
        <div className="grid p-2">
          {attempt.files.map((file) => (
            <button
              key={file.id}
              type="button"
              onClick={() => dispatch({ tab: "changes", fileId: file.id, eventId: null }, "push")}
              className={cx(
                "min-h-11 rounded-xl px-3 py-2 text-left text-sm transition",
                selectedFile.id === file.id ? "bg-[var(--ink)] text-white" : "hover:bg-[var(--surface-muted)]",
              )}
              aria-pressed={selectedFile.id === file.id}
            >
              <span className="block truncate font-bold">{file.path}</span>
              <span className={cx("mt-1 block text-xs", selectedFile.id === file.id ? "text-white/70" : "text-[var(--ink-muted)]")}>
                <span className={selectedFile.id === file.id ? "text-[#b7f4d2]" : "text-[var(--verified-ink)]"}>+{file.additions}</span>
                {" · "}
                <span className={selectedFile.id === file.id ? "text-[#ffc0b8]" : "text-[var(--blocked-ink)]"}>−{file.deletions}</span>
                {" · "}{file.kind}
              </span>
            </button>
          ))}
        </div>
      </Card>

      <Card
        id={`evidence-${selectedFile.id}`}
        tabIndex={-1}
        className={cx("min-w-0 overflow-hidden", selection.fileId === selectedFile.id && "ring-2 ring-[var(--interactive)]")}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] p-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <EvidenceLabel>Recorded file evidence</EvidenceLabel>
            </div>
            <h3 className="mt-2 truncate font-mono text-sm font-bold">{selectedFile.path}</h3>
          </div>
          <p className="text-xs font-bold text-[var(--ink-muted)]">
            {selectedFile.additions} additions · {selectedFile.deletions} deletions
          </p>
        </div>
        <div className="overflow-x-auto bg-[#13201f] text-[#e8efec]">
          <table className="w-full min-w-[620px] border-collapse font-mono text-xs leading-6">
            <caption className="sr-only">Unified diff for {selectedFile.path}</caption>
            <tbody>
              {lines.map((line) => (
                <tr
                  key={line.id}
                  id={`${selectedFile.id}-${line.id}`}
                  className={cx(
                    line.kind === "addition" && "bg-[#163a2c]",
                    line.kind === "deletion" && "bg-[#442520]",
                    line.kind === "hunk" && "bg-[#243b50] text-[#b9d9ff]",
                    line.kind === "meta" && "text-[#9fb3ad]",
                    selection.hunkId === `${selectedFile.id}:${line.id}` && "ring-2 ring-inset ring-[#8abfff]",
                  )}
                >
                  <td className="w-12 select-none border-r border-white/10 px-2 text-right text-[#80918d]">{line.oldLine ?? ""}</td>
                  <td className="w-12 select-none border-r border-white/10 px-2 text-right text-[#80918d]">{line.newLine ?? ""}</td>
                  <td className="whitespace-pre px-3">
                    {line.kind === "hunk" ? (
                      <button
                        type="button"
                        className="min-h-8 w-full text-left hover:text-white"
                        aria-pressed={selection.hunkId === `${selectedFile.id}:${line.id}`}
                        onClick={() =>
                          dispatch(
                            {
                              tab: "changes",
                              fileId: selectedFile.id,
                              hunkId: `${selectedFile.id}:${line.id}`,
                              eventId: null,
                            },
                            "push",
                          )
                        }
                      >
                        {line.content}
                      </button>
                    ) : line.content || " "}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[var(--border)] p-4 text-xs leading-5 text-[var(--ink-muted)]">
          <p>Line numbers are parsed from the stored unified diff.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-black">Linked recorder events:</span>
            {selectedFile.relatedEventIds.length ? selectedFile.relatedEventIds.map((eventId) => (
              <button
                key={eventId}
                type="button"
                onClick={() =>
                  dispatch(
                    { tab: "activity", eventId, fileId: null, hunkId: null },
                    "push",
                  )
                }
                className="inline-flex min-h-9 items-center rounded-lg border border-[var(--border)] bg-white px-2.5 font-mono text-[0.68rem] font-bold text-[var(--interactive)] hover:border-[var(--interactive)]"
              >
                {eventId}
              </button>
            )) : <span>none recorded</span>}
          </div>
        </div>
      </Card>
    </div>
  );
}

export function ActivityPanel({
  attempt,
  selection,
  selectedTestId,
}: {
  attempt: RunAttempt;
  selection: RunSelection;
  selectedTestId: string | null;
}) {
  const dispatch = useRunDispatch();

  return (
    <div className="grid gap-5">
      <div className="rounded-xl border border-[#c6d6f5] bg-[#edf3ff] p-4 text-sm leading-6 text-[#214991]">
        <strong>Raw recorder facts.</strong> Titles, outcomes, paths, commands, and metadata below are observations. Policy findings are displayed separately.
      </div>
      <ol className="relative grid gap-3 before:absolute before:bottom-6 before:left-[25px] before:top-6 before:w-px before:bg-[var(--border)]">
        {attempt.events.map((event) => {
          const selected = selection.eventId === event.id;
          return (
            <li key={event.id} className="relative">
              <button
                id={`evidence-${event.id}`}
                type="button"
                onClick={() => dispatch({ tab: "activity", eventId: event.id, fileId: null }, "push")}
                className={cx(
                  "relative grid w-full grid-cols-[34px_minmax(0,1fr)] gap-3 rounded-2xl border bg-[var(--surface)] p-4 text-left transition",
                  selected ? "border-[var(--interactive)] ring-2 ring-[var(--interactive)]" : "border-[var(--border)] hover:border-[var(--accent)]",
                )}
                aria-pressed={selected}
              >
                <span className="relative z-10 grid size-8 place-items-center rounded-full bg-[var(--ink)] text-xs font-black text-white">
                  {event.sequence}
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <EvidenceLabel>{formatEventType(event.type)}</EvidenceLabel>
                    <span className="text-xs font-black">{outcomeLabel(event.outcome)}</span>
                    <span className="text-xs text-[var(--ink-muted)]">{formatRecordedAt(event.timestamp)}</span>
                  </span>
                  <span className="mt-3 block font-black">{event.title}</span>
                  <span className="mt-1 block text-sm leading-6 text-[var(--ink-muted)]">{event.detail}</span>
                  {event.path || event.host || event.command || event.sql ? (
                    <span className="mt-3 grid gap-1 rounded-lg bg-[var(--surface-muted)] p-3 font-mono text-xs">
                      {event.path ? <span>path: {event.path}</span> : null}
                      {event.host ? <span>host: {event.host}{event.method ? ` · ${event.method}` : ""}</span> : null}
                      {event.command ? <span className="break-all">command: {event.command}</span> : null}
                      {event.sql ? <span className="break-all">sql: {event.sql}</span> : null}
                    </span>
                  ) : null}
                  <span className="mt-3 block text-xs text-[var(--ink-muted)]">
                    Actor: {event.actor.name} · Source: {event.source.adapter} {event.source.adapterVersion} · {event.id}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <section aria-labelledby="test-evidence-heading">
        <h3 id="test-evidence-heading" className="font-black">Test evidence</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {attempt.tests.map((test) => (
            <Card
              key={test.id}
              id={`evidence-${test.id}`}
              tabIndex={-1}
              className={cx("p-4", selectedTestId === test.id && "ring-2 ring-[var(--interactive)]")}
            >
              <div className="flex items-center justify-between gap-3">
                <EvidenceLabel>Recorded test</EvidenceLabel>
                <span className="text-xs font-black">{test.status.toUpperCase()}</span>
              </div>
              <p className="mt-3 font-black">{test.name}</p>
              <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">{test.detail}</p>
              <p className="mt-3 text-xs text-[var(--ink-muted)]">{test.durationMs} ms · {test.id}</p>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="screenshot-evidence-heading">
        <h3 id="screenshot-evidence-heading" className="font-black">Screenshot evidence</h3>
        {attempt.screenshots.length ? (
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {attempt.screenshots.map((screenshot) => (
              <Card key={screenshot.id} className="overflow-hidden">
                <div className="grid h-28 grid-cols-2" aria-label={`Recorded before and after tones: ${screenshot.beforeTone}, ${screenshot.afterTone}`}>
                  <div className="grid place-items-center" style={{ backgroundColor: screenshot.beforeTone }}>
                    <span className="rounded bg-white/85 px-2 py-1 text-xs font-black text-[var(--ink)]">Before</span>
                  </div>
                  <div className="grid place-items-center" style={{ backgroundColor: screenshot.afterTone }}>
                    <span className="rounded bg-white/85 px-2 py-1 text-xs font-black text-[var(--ink)]">After</span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="size-4 text-[var(--accent)]" aria-hidden="true" />
                    <p className="font-black">{screenshot.label}</p>
                  </div>
                  <p className="mt-1 text-sm text-[var(--ink-muted)]">{screenshot.description}</p>
                  <p className="mt-3 text-xs font-bold text-[var(--ink-muted)]">{screenshot.viewport} viewport · visual metadata preview</p>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="mt-3 p-5 text-sm text-[var(--ink-muted)]">No screenshot evidence was recorded for this attempt.</Card>
        )}
      </section>
    </div>
  );
}

export function TracePanel({ attempt, selection }: { attempt: RunAttempt; selection: RunSelection }) {
  const eventById = new Map(attempt.events.map((event) => [event.id, event]));
  return attempt.traceEdges.length ? (
    <div className="grid gap-3">
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 text-sm leading-6 text-[var(--ink-muted)]">
        Trace edges state their basis explicitly. Sequence matches indicate ordering, not causation.
      </div>
      {attempt.traceEdges.map((edge) => (
        <Card
          key={edge.id}
          className={cx(
            "grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center",
            (selection.eventId === edge.from || selection.eventId === edge.to) && "ring-2 ring-[var(--interactive)]",
          )}
        >
          <div>
            <EvidenceLabel>From · event {eventById.get(edge.from)?.sequence ?? "?"}</EvidenceLabel>
            <p className="mt-2 font-black">{eventById.get(edge.from)?.title ?? edge.from}</p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">{edge.from}</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[var(--accent)] md:flex-col">
            <Link2 className="size-4" aria-hidden="true" />
            <span>{edge.kind.replaceAll("_", " ")}</span>
          </div>
          <div>
            <EvidenceLabel>To · event {eventById.get(edge.to)?.sequence ?? "?"}</EvidenceLabel>
            <p className="mt-2 font-black">{eventById.get(edge.to)?.title ?? edge.to}</p>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">{edge.to}</p>
          </div>
          <div className="border-t border-[var(--border)] pt-4 md:col-span-3">
            <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Basis: {edge.basis.replaceAll("_", " ")}</p>
            <p className="mt-2 text-sm leading-6">{edge.rationale}</p>
          </div>
        </Card>
      ))}
    </div>
  ) : (
    <Card className="p-8 text-center">
      <GitBranch className="mx-auto size-7 text-[var(--ink-muted)]" aria-hidden="true" />
      <h3 className="mt-3 font-black">No trace edges recorded</h3>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">Events remain available in Activity without inferred relationships.</p>
    </Card>
  );
}

export function IntegrityPanel({ attempt, expectedRoot }: { attempt: RunAttempt; expectedRoot: string }) {
  const [manifest, setManifest] = useState<EvidenceManifest | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    buildManifest(attempt.events, expectedRoot)
      .then((value) => {
        if (active) setManifest(value);
      })
      .catch((error: unknown) => {
        if (active) setFailure(error instanceof Error ? error.message : "Integrity verification failed.");
      });
    return () => {
      active = false;
    };
  }, [attempt, expectedRoot]);

  const hasExpectedRoot = expectedRoot.length > 0;
  const verified = hasExpectedRoot && manifest?.root === expectedRoot;

  return (
    <div className="grid gap-4">
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <EvidenceLabel>SHA-256 manifest</EvidenceLabel>
            <h3 className="mt-3 text-xl font-black">Evidence chain verification</h3>
            <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">
              Each canonical event includes the previous entry hash. The computed root is compared with the pinned expected root.
            </p>
          </div>
          {failure ? (
            <span className="rounded-full bg-[var(--blocked-fill)] px-3 py-1.5 text-sm font-black text-[var(--blocked-ink)]">Unavailable</span>
          ) : !hasExpectedRoot ? (
            <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1.5 text-sm font-black text-[var(--ink-muted)]">
              No pinned root
            </span>
          ) : manifest ? (
            <span className={cx("inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-black", verified ? "bg-[var(--verified-fill)] text-[var(--verified-ink)]" : "bg-[var(--blocked-fill)] text-[var(--blocked-ink)]")}>
              {verified ? <ShieldCheck className="size-4" aria-hidden="true" /> : <Fingerprint className="size-4" aria-hidden="true" />}
              {verified ? "Root matches" : "Root mismatch"}
            </span>
          ) : (
            <span className="rounded-full bg-[var(--surface-muted)] px-3 py-1.5 text-sm font-black">Computing…</span>
          )}
        </div>
        {failure ? <p className="mt-4 text-sm text-[var(--blocked-ink)]">{failure}</p> : null}
        <dl className="mt-5 grid gap-4 text-sm">
          <div>
            <dt className="font-black text-[var(--ink-muted)]">Expected root</dt>
            <dd className="mt-1 break-all rounded-lg bg-[var(--surface-muted)] p-3 font-mono text-xs">{hasExpectedRoot ? expectedRoot : "No expected root registered"}</dd>
          </div>
          <div>
            <dt className="font-black text-[var(--ink-muted)]">Computed root</dt>
            <dd className="mt-1 break-all rounded-lg bg-[var(--surface-muted)] p-3 font-mono text-xs">{manifest?.root ?? "Pending secure-context computation"}</dd>
          </div>
        </dl>
      </Card>

      {manifest ? (
        <Card className="overflow-hidden">
          <div className="border-b border-[var(--border)] p-4">
            <h3 className="font-black">Manifest entries</h3>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">{manifest.eventCount} events · {manifest.algorithm}</p>
          </div>
          <ol className="divide-y divide-[var(--border)]">
            {manifest.entries.map((entry) => (
              <li key={entry.eventId} className="grid gap-2 p-4 md:grid-cols-[70px_1fr]">
                <span className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Entry {entry.index}</span>
                <div className="min-w-0">
                  <p className="font-mono text-xs font-bold">{entry.eventId}</p>
                  <p className="mt-1 truncate font-mono text-[0.68rem] text-[var(--ink-muted)]" title={entry.hash}>hash {entry.hash}</p>
                  <p className="mt-1 truncate font-mono text-[0.68rem] text-[var(--ink-muted)]" title={entry.previousHash}>previous {entry.previousHash}</p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      ) : null}

      <div className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 text-sm leading-6 text-[var(--ink-muted)]">
        <CheckCircle2 className="mt-1 size-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        {hasExpectedRoot
          ? "A matching root supports integrity of this recorded sequence. It does not establish that unrecorded actions did not occur."
          : "The chain can still be computed, but no expected root is registered for comparison."}
      </div>
    </div>
  );
}
