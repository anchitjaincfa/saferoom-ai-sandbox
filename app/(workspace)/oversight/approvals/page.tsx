import { DecisionWorkbench } from "@/components/oversight/decision-workbench";
import { SectionHeading } from "@/components/ui";

export default function ApprovalsPage() {
  return (
    <main id="main-content" className="workspace-page">
      <SectionHeading
        eyebrow="Oversight"
        title="Decision records"
        description="Review evaluations that need judgment, record an evidence-backed outcome, and inspect explicit supersession history."
      />
      <DecisionWorkbench />
    </main>
  );
}
