import { CredentialsPanel } from "@/components/control/configuration-panels";
import { SectionHeading } from "@/components/ui";

export default function CredentialsPage() {
  return (
    <main id="main-content" className="workspace-page">
      <SectionHeading
        eyebrow="Configuration"
        title="Credential references"
        description="Review reference-only vault metadata and the intended substitution path without displaying, resolving, or storing a secret."
        action={
          <span className="rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-xs font-black">
            0 secret values
          </span>
        }
      />
      <div className="mt-8">
        <CredentialsPanel />
      </div>
    </main>
  );
}
