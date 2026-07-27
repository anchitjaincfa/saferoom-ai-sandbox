"use client";

import Link from "next/link";
import { Database, ExternalLink, Info, MonitorCog, RotateCcw, ShieldCheck, UserRoundCog } from "lucide-react";
import { Card } from "@/components/ui";
import { useDemoState } from "@/lib/demo-store";
import type { Persona } from "@/lib/domain";

const personaDetails: Record<Persona, { label: string; review: string; author: string }> = {
  owner: { label: "Owner", review: "All recorded evidence", author: "May record decisions" },
  admin: { label: "Admin", review: "All recorded evidence", author: "May record decisions" },
  reviewer: { label: "Reviewer", review: "All recorded evidence", author: "May record decisions" },
  developer: { label: "Developer", review: "May inspect and re-evaluate", author: "Decision controls disabled" },
  viewer: { label: "Viewer", review: "May inspect and re-evaluate", author: "Decision controls disabled" },
};

export function SettingsPanel() {
  const state = useDemoState();
  const persona = personaDetails[state.persona];

  return (
    <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-6">
        <Card className="overflow-hidden">
          <div className="border-b border-[var(--border)] p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-[#e6f1ee] text-[var(--accent)]">
                <UserRoundCog className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-black">Demo persona</h2>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">Presentation state, not an identity system</p>
              </div>
            </div>
          </div>
          <div className="p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-[var(--surface-muted)]/60 p-4">
                <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Current persona</p>
                <p className="mt-2 text-xl font-black">{persona.label}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-muted)]/60 p-4">
                <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Review access</p>
                <p className="mt-2 text-sm font-bold leading-5">{persona.review}</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-muted)]/60 p-4">
                <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Decision authoring</p>
                <p className="mt-2 text-sm font-bold leading-5">{persona.author}</p>
              </div>
            </div>
            <div className="mt-4 flex gap-3 rounded-xl border border-[var(--border)] p-4 text-sm leading-6 text-[var(--ink-muted)]">
              <Info className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <p>
                Change persona with the persistent “Viewing as” control in the top bar. SafeRoom does not simulate
                sign-in, organizations, invitations, or server-enforced roles.
              </p>
            </div>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-[var(--border)] p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-[#e6f1ee] text-[var(--accent)]">
                <MonitorCog className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-black">Presentation preferences</h2>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">Deliberately fixed for a consistent product walkthrough</p>
              </div>
            </div>
          </div>
          <dl className="divide-y divide-[var(--border)]">
            {[
              ["Time display", "UTC with explicit labels", "Avoids local-time ambiguity in the evidence chronology."],
              ["Evidence density", "Comfortable", "Prioritizes scanability over maximum table density."],
              ["Motion", "System preference", "Reduced-motion settings are respected globally."],
              ["Status language", "Icon + label", "Verdicts and severity never rely on color alone."],
            ].map(([term, value, detail]) => (
              <div key={term} className="grid gap-2 p-5 sm:grid-cols-[11rem_12rem_1fr]">
                <dt className="font-black">{term}</dt>
                <dd className="text-sm font-bold">{value}</dd>
                <dd className="text-sm leading-6 text-[var(--ink-muted)]">{detail}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t border-[var(--border)] bg-[var(--surface-muted)]/45 px-5 py-3 text-xs leading-5 text-[var(--ink-muted)]">
            These are product defaults, not editable or persisted preferences in this prototype.
          </p>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-[var(--border)] p-5">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-[#e6f1ee] text-[var(--accent)]">
                <Database className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-black">Browser-only workspace data</h2>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">Current overlay inventory on this device</p>
              </div>
            </div>
          </div>
          <div className="grid gap-px bg-[var(--border)] sm:grid-cols-4">
            <div className="bg-[var(--surface)] p-5">
              <p className="text-2xl font-black">{state.decisions.length}</p>
              <p className="mt-1 text-xs font-bold text-[var(--ink-muted)]">Decision overlays</p>
            </div>
            <div className="bg-[var(--surface)] p-5">
              <p className="text-2xl font-black">{state.annotations.length}</p>
              <p className="mt-1 text-xs font-bold text-[var(--ink-muted)]">Annotations</p>
            </div>
            <div className="bg-[var(--surface)] p-5">
              <p className="text-2xl font-black">{state.reEvaluatedAttemptIds.length}</p>
              <p className="mt-1 text-xs font-bold text-[var(--ink-muted)]">Re-evaluation markers</p>
            </div>
            <div className="bg-[var(--surface)] p-5">
              <p className="text-2xl font-black">{state.guidedStep}</p>
              <p className="mt-1 text-xs font-bold text-[var(--ink-muted)]">Guided demo step</p>
            </div>
          </div>
          <div className="flex gap-3 border-t border-[var(--border)] p-5 text-sm leading-6 text-[var(--ink-muted)]">
            <RotateCcw className="mt-0.5 size-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <p>
              The reset icon in the top bar clears this browser overlay, including the selected persona. It does not
              delete, edit, or regenerate the bundled evidence fixtures.
            </p>
          </div>
        </Card>
      </div>

      <aside className="space-y-5">
        <Card className="p-5">
          <ShieldCheck className="size-6 text-[var(--accent)]" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-black">Trust boundary</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
            This product walkthrough demonstrates an evidence and judgment layer. It does not claim to operate a live
            sandbox, enforce credentials, or persist reviewer records.
          </p>
          <Link
            href="/trust"
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-black text-[var(--interactive)] underline decoration-2 underline-offset-4"
          >
            Read trust &amp; architecture
            <ExternalLink className="size-4" aria-hidden="true" />
          </Link>
        </Card>

        <Card className="p-5">
          <h2 className="font-black">What persists here</h2>
          <ul className="mt-3 grid gap-3 text-sm leading-6 text-[var(--ink-muted)]">
            <li><strong className="text-[var(--ink)]">Bundled:</strong> runs, events, patches, tests, policy versions, seeded decisions.</li>
            <li><strong className="text-[var(--ink)]">Browser-only:</strong> persona, new decisions, annotations, demo progress.</li>
            <li><strong className="text-[var(--ink)]">Not present:</strong> accounts, live secrets, API tokens, production data.</li>
          </ul>
        </Card>
      </aside>
    </div>
  );
}
