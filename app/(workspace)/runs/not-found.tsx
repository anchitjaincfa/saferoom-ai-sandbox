import Link from "next/link";
import { SearchX } from "lucide-react";
import { Card } from "@/components/ui";

export default function RunNotFound() {
  return (
    <main className="workspace-page">
      <Card className="mx-auto max-w-xl p-10 text-center">
        <SearchX className="mx-auto size-8 text-[var(--ink-muted)]" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-black">Recorded run not found</h1>
        <p className="mt-2 leading-7 text-[var(--ink-muted)]">
          This demo workspace does not contain that run or attempt. Return to the evidence index to choose a recorded item.
        </p>
        <Link href="/runs" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[var(--ink)] px-4 text-sm font-black text-white">
          Browse recorded runs
        </Link>
      </Card>
    </main>
  );
}
