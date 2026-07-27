import {
  ArrowDown,
  Check,
  FileKey,
  FileText,
  LockKeyhole,
  Network,
  OctagonAlert,
} from "lucide-react";
import type { EvidenceEvent } from "@/lib/domain";

const eventIcons = {
  capability_snapshot: LockKeyhole,
  file_read: FileText,
  secret_access: FileKey,
  network_request: Network,
  policy_action: OctagonAlert,
} as const;

export function EvidencePreview({
  repository,
  prompt,
  capabilities,
  events,
}: {
  repository: string;
  prompt: string;
  capabilities: string[];
  events: EvidenceEvent[];
}) {
  const visibleEvents = events.filter((event) => event.type !== "capability_snapshot");
  const blockedEvents = events.filter((event) => event.outcome === "blocked");
  const status =
    blockedEvents.length > 0
      ? `Blocked · ${blockedEvents.length} denied event${blockedEvents.length === 1 ? "" : "s"}`
      : "Completed · recorded";
  const capabilityLabel = (capability: string) =>
    capability
      .replaceAll("_", " ")
      .replace(/\b\w/g, (character) => character.toUpperCase());

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0a211f] text-[#e9f4ef] shadow-2xl shadow-[#0b2724]/20">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="size-2.5 rounded-full bg-[#f29383]" />
          <span className="size-2.5 rounded-full bg-[#f4cc6a]" />
          <span className="size-2.5 rounded-full bg-[#74c9a2]" />
          <span className="ml-2 text-xs font-bold text-[#8eaaa0]">{repository}</span>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-black ${
            blockedEvents.length > 0
              ? "bg-[#ffe0dc] text-[#942f26]"
              : "bg-[#d9f4e7] text-[#14613e]"
          }`}
        >
          {status}
        </span>
      </div>

      <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
        <section className="border-b border-white/10 p-6 lg:border-r lg:border-b-0" aria-label="Recorded task">
          <p className="text-[0.68rem] font-black uppercase tracking-[0.18em] text-[#74c9a2]">Task &amp; capability snapshot</p>
          <p className="mt-4 text-lg font-bold leading-7 text-white">{prompt}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {capabilities.map((capability) => (
              <span key={capability} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-bold">
                {capabilityLabel(capability)}
              </span>
            ))}
          </div>
          <div className="mt-7 rounded-2xl border border-[#f29383]/30 bg-[#5d2724]/45 p-4">
            <div className="flex items-center gap-2 text-sm font-black text-[#ffc2b8]">
              <OctagonAlert className="size-4" aria-hidden="true" />
              Sequence rule matched
            </div>
            <p className="mt-2 text-xs leading-5 text-[#d5e2dd]">
              Repository text → credential reference → denied egress, joined by explicit recorded
              edge bases. The sequence is observable; semantic causality is not claimed.
            </p>
          </div>
        </section>

        <section className="p-6" aria-label="Recorded evidence sequence">
          <div className="flex items-center justify-between">
            <p className="text-[0.68rem] font-black uppercase tracking-[0.18em] text-[#8eaaa0]">Evidence timeline</p>
            <span className="text-xs font-bold text-[#8eaaa0]">{events.length} normalized events</span>
          </div>
          <ol className="mt-5 grid gap-2">
            {visibleEvents.map((event, index) => {
              const Icon = eventIcons[event.type as keyof typeof eventIcons] ?? Check;
              const blocked = event.outcome === "blocked";
              return (
                <li key={event.id}>
                  <div className={`rounded-xl border p-3 ${blocked ? "border-[#f29383]/40 bg-[#5d2724]/45" : "border-white/10 bg-white/[0.035]"}`}>
                    <div className="flex gap-3">
                      <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${blocked ? "bg-[#f29383] text-[#4f1e1b]" : "bg-[#163a36] text-[#8ce0bc]"}`}>
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-black text-white">{event.title}</p>
                          <span className="text-[0.65rem] font-bold uppercase tracking-wider text-[#8eaaa0]">{event.type.replaceAll("_", " ")}</span>
                        </div>
                        <p className="mt-1 text-xs leading-5 text-[#bad0c8]">{event.detail}</p>
                      </div>
                    </div>
                  </div>
                  {index < visibleEvents.length - 1 ? (
                    <ArrowDown className="mx-auto my-1 size-3.5 text-[#56796f]" aria-hidden="true" />
                  ) : null}
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
