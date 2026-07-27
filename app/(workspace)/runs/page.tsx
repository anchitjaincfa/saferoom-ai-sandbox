import { RunsExplorer } from "@/components/run/runs-explorer";
import { SectionHeading } from "@/components/ui";
import { runs } from "@/lib/seed";

export default function RunsPage() {
  return (
    <main className="workspace-page">
      <SectionHeading
        eyebrow="Evidence index"
        title="Recorded agent runs"
        description="Search by task, codebase, branch, or agent. Each status is the latest attempt evaluated against the policy version assigned to that run."
      />
      <RunsExplorer runs={runs} />
    </main>
  );
}
