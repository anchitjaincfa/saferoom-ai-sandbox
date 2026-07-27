import { PolicyLab } from "@/components/control/policy-lab";
import { SectionHeading } from "@/components/ui";

export default function PoliciesPage() {
  return (
    <main id="main-content" className="workspace-page">
      <SectionHeading
        eyebrow="Configuration"
        title="Policy versions"
        description="Read deterministic rule predicates, compare immutable packs, and re-evaluate historical evidence without rewriting its original record."
      />
      <PolicyLab />
    </main>
  );
}
