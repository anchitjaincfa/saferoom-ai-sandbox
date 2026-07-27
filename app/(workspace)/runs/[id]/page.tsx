import { notFound, redirect } from "next/navigation";
import { getRun, runs } from "@/lib/seed";

export function generateStaticParams() {
  return runs.map((run) => ({ id: run.id }));
}

export default async function RunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = getRun(id);
  if (!run) notFound();
  redirect(`/runs/${run.id}/attempts/${run.attempts.at(-1)!.number}`);
}
