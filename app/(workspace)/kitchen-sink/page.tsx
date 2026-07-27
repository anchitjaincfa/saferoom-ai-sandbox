import { KitchenSink } from "@/components/control/kitchen-sink";
import { SectionHeading } from "@/components/ui";

export default function KitchenSinkPage() {
  return (
    <main id="main-content" className="workspace-page">
      <SectionHeading
        eyebrow="Quality assurance"
        title="Component states"
        description="An unlinked, accessible reference for verdicts, severity, actions, forms, messages, loading, empty, and compact evidence states."
      />
      <KitchenSink />
    </main>
  );
}
