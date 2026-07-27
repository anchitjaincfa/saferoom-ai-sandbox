import { Construction } from "lucide-react";
import { Card, SectionHeading } from "./ui";

export function Placeholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <main id="main-content" className="workspace-page">
      <SectionHeading title={title} description={description} />
      <Card className="mt-8 grid min-h-72 place-items-center p-8 text-center">
        <div>
          <Construction className="mx-auto size-8 text-[var(--accent)]" aria-hidden="true" />
          <p className="mt-4 font-bold">Frozen route slot</p>
          <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--ink-muted)]">
            This route is reserved for its remote feature branch and already participates in navigation and build verification.
          </p>
        </div>
      </Card>
    </main>
  );
}
