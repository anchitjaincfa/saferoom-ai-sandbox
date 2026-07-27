import { EnvironmentsPanel } from "@/components/control/configuration-panels";
import { SectionHeading } from "@/components/ui";

export default function EnvironmentsPage() {
  return (
    <main id="main-content" className="workspace-page">
      <SectionHeading
        eyebrow="Configuration"
        title="Environment profiles"
        description="Inspect the runtime, data, network, file, and capability boundaries represented by the recorded demonstration."
        action={
          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-black">
            3 simulated profiles
          </span>
        }
      />
      <div className="mt-8">
        <EnvironmentsPanel />
      </div>
    </main>
  );
}
