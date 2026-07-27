import { IntegrationsPanel } from "@/components/control/configuration-panels";
import { SectionHeading } from "@/components/ui";

export default function IntegrationsPage() {
  return (
    <main id="main-content" className="workspace-page">
      <SectionHeading
        eyebrow="Configuration"
        title="Recording integrations"
        description="See how agent and source adapters normalize recorded observations, with explicit separation between fixture health and live service status."
      />
      <div className="mt-8">
        <IntegrationsPanel />
      </div>
    </main>
  );
}
