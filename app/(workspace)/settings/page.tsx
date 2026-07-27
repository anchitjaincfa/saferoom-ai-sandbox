import { SettingsPanel } from "@/components/control/settings-panel";
import { SectionHeading } from "@/components/ui";

export default function SettingsPage() {
  return (
    <main id="main-content" className="workspace-page">
      <SectionHeading
        eyebrow="Workspace"
        title="Preferences & trust"
        description="Understand the active demo persona, fixed presentation defaults, browser-only overlays, and the reset boundary."
      />
      <SettingsPanel />
    </main>
  );
}
