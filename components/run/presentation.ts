import type { EventType, Verdict } from "@/lib/domain";

export function formatDuration(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.round(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
}

export function formatRecordedAt(value: string, includeDate = false): string {
  return new Intl.DateTimeFormat("en-US", {
    month: includeDate ? "short" : undefined,
    day: includeDate ? "numeric" : undefined,
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(new Date(value));
}

export function formatEventType(type: EventType): string {
  return type.replaceAll("_", " ");
}

export const verdictSummary: Record<Verdict, string> = {
  blocked: "Recorded policy controls stopped the attempt.",
  changes_requested: "Recorded evidence matched a change-request rule.",
  review_recommended: "Recorded evidence merits human review.",
  verified: "No configured rule matched the recorded evidence.",
};

export function outcomeLabel(outcome: string | undefined): string {
  if (!outcome) return "Observed";
  return outcome.charAt(0).toUpperCase() + outcome.slice(1);
}
