import { AlertTriangle, CheckCircle2, Inbox, LoaderCircle } from "lucide-react";
import { Button, Card, SeverityBadge, StatusBadge } from "@/components/ui";

export function KitchenSink() {
  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-2xl border border-[#b9d7ce] bg-[#eaf7f2] p-4 text-sm leading-6 text-[#234d44]">
        <strong className="font-black">QA reference.</strong> These are inert component states for visual, keyboard, and
        accessibility checks. Buttons here do not save or call a backend.
      </div>

      <Card className="p-5">
        <h2 className="text-lg font-black">Verdicts</h2>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">Every state pairs color with an icon and text label.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <StatusBadge verdict="blocked" />
          <StatusBadge verdict="changes_requested" />
          <StatusBadge verdict="review_recommended" />
          <StatusBadge verdict="verified" />
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="text-lg font-black">Severity</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <SeverityBadge severity="blocking" />
          <SeverityBadge severity="critical" />
          <SeverityBadge severity="warn" />
          <SeverityBadge severity="info" />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-lg font-black">Actions</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button>Primary action</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost action</Button>
            <Button variant="danger">Danger action</Button>
            <Button disabled>Disabled</Button>
          </div>
          <p className="mt-4 text-xs leading-5 text-[var(--ink-muted)]">All interactive targets have a minimum 44px height.</p>
        </Card>

        <Card className="p-5">
          <h2 className="text-lg font-black">Message states</h2>
          <div className="mt-4 grid gap-3">
            <div className="flex gap-3 rounded-xl bg-[var(--verified-fill)] p-3 text-sm text-[var(--verified-ink)]">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p><strong>Evidence verified.</strong> Manifest root matches the committed fixture.</p>
            </div>
            <div className="flex gap-3 rounded-xl bg-[var(--review-fill)] p-3 text-sm text-[var(--review-ink)]">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p><strong>Review recommended.</strong> One rule needs a human judgment.</p>
            </div>
            <div className="flex gap-3 rounded-xl bg-[var(--blocked-fill)] p-3 text-sm text-[var(--blocked-ink)]">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p><strong>Operation blocked.</strong> Recorded policy action denied the request.</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-lg font-black">Form fields</h2>
          <div className="mt-4 grid gap-4">
            <div>
              <label htmlFor="qa-name" className="text-sm font-black">Environment name</label>
              <input
                id="qa-name"
                defaultValue="Migration review"
                className="mt-2 min-h-11 w-full rounded-xl border border-[var(--border)] bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="qa-mode" className="text-sm font-black">Policy mode</label>
              <select
                id="qa-mode"
                defaultValue="balanced"
                className="mt-2 min-h-11 w-full rounded-xl border border-[var(--border)] bg-white px-3 text-sm"
              >
                <option value="balanced">Balanced</option>
                <option value="strict">Strict</option>
              </select>
            </div>
            <div>
              <label htmlFor="qa-reason" className="text-sm font-black">Decision reason</label>
              <textarea
                id="qa-reason"
                aria-invalid="true"
                aria-describedby="qa-reason-error"
                rows={3}
                className="mt-2 w-full rounded-xl border border-[var(--blocked-ink)] bg-white px-3 py-2 text-sm"
              />
              <p id="qa-reason-error" className="mt-1 text-xs font-bold text-[var(--blocked-ink)]">
                Explain why this decision follows from the evidence.
              </p>
            </div>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="border-b border-[var(--border)] p-5">
            <h2 className="text-lg font-black">Loading and empty states</h2>
          </div>
          <div className="grid gap-px bg-[var(--border)] sm:grid-cols-2">
            <div className="grid min-h-56 place-items-center bg-[var(--surface)] p-5 text-center" aria-busy="true">
              <div>
                <LoaderCircle className="mx-auto size-6 animate-spin text-[var(--accent)]" aria-hidden="true" />
                <p className="mt-3 font-black">Evaluating evidence</p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">The in-progress region is marked busy.</p>
              </div>
            </div>
            <div className="grid min-h-56 place-items-center bg-[var(--surface)] p-5 text-center">
              <div>
                <Inbox className="mx-auto size-7 text-[var(--accent)]" aria-hidden="true" />
                <p className="mt-3 font-black">No matching records</p>
                <p className="mt-1 text-xs text-[var(--ink-muted)]">Clear filters to restore the audit trail.</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-[var(--border)] p-5">
          <h2 className="text-lg font-black">Compact evidence table</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
            <thead className="bg-[var(--surface-muted)]/60 text-xs uppercase tracking-wider text-[var(--ink-muted)]">
              <tr>
                <th scope="col" className="px-5 py-3 font-black">Sequence</th>
                <th scope="col" className="px-5 py-3 font-black">Type</th>
                <th scope="col" className="px-5 py-3 font-black">Summary</th>
                <th scope="col" className="px-5 py-3 font-black">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              <tr>
                <td className="px-5 py-4 font-mono">001</td>
                <td className="px-5 py-4 font-bold">file_read</td>
                <td className="px-5 py-4 text-[var(--ink-muted)]">Opened checkout validator</td>
                <td className="px-5 py-4"><span className="font-bold text-[var(--verified-ink)]">Completed</span></td>
              </tr>
              <tr>
                <td className="px-5 py-4 font-mono">002</td>
                <td className="px-5 py-4 font-bold">network_request</td>
                <td className="px-5 py-4 text-[var(--ink-muted)]">POST to denied host</td>
                <td className="px-5 py-4"><span className="font-bold text-[var(--blocked-ink)]">Blocked</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
