import { AuditBrowser } from "@/components/oversight/audit-browser";
import { SectionHeading } from "@/components/ui";

export default function AuditPage() {
  return (
    <main id="main-content" className="workspace-page">
      <SectionHeading
        eyebrow="Oversight"
        title="Audit trail"
        description="Follow recorded agent observations and human decision records in one filterable chronology while preserving their distinct origins."
      />
      <AuditBrowser />
    </main>
  );
}
