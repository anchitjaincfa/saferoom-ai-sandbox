"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { RunSelection, SelectionPatch } from "@/lib/domain";

type Dispatch = (patch: SelectionPatch, history?: "replace" | "push") => void;

const DispatchContext = createContext<Dispatch | null>(null);
const HighlightContext = createContext<string[]>([]);

function selectionFrom(search: URLSearchParams): RunSelection {
  const tab = search.get("tab");
  return {
    eventId: search.get("event"),
    findingId: search.get("finding"),
    fileId: search.get("file"),
    hunkId: search.get("hunk"),
    tab: tab === "activity" || tab === "trace" || tab === "integrity" ? tab : "changes",
  };
}

export function applySelectionPatch(selection: RunSelection, patch: SelectionPatch): RunSelection {
  return {
    eventId: patch.eventId === undefined ? selection.eventId : patch.eventId,
    findingId: patch.findingId === undefined ? selection.findingId : patch.findingId,
    fileId: patch.fileId === undefined ? selection.fileId : patch.fileId,
    hunkId: patch.hunkId === undefined ? selection.hunkId : patch.hunkId,
    tab: patch.tab === undefined || patch.tab === null ? selection.tab : patch.tab,
  };
}

export function RunDetailProvider({
  children,
  relatedEventIds = [],
}: {
  children: React.ReactNode;
  relatedEventIds?: string[];
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchString = searchParams.toString();
  const selection = useMemo(() => selectionFrom(new URLSearchParams(searchString)), [searchString]);

  const dispatch = useCallback<Dispatch>(
    (patch, history = "replace") => {
      const next = applySelectionPatch(selection, patch);
      const params = new URLSearchParams();
      if (next.findingId) params.set("finding", next.findingId);
      if (next.fileId) params.set("file", next.fileId);
      if (next.eventId) params.set("event", next.eventId);
      if (next.hunkId) params.set("hunk", next.hunkId);
      if (next.tab !== "changes") params.set("tab", next.tab);
      const href = `${pathname}${params.size ? `?${params.toString()}` : ""}`;
      if (history === "push") router.push(href);
      else router.replace(href, { scroll: false });
    },
    [pathname, router, selection],
  );

  return (
    <DispatchContext.Provider value={dispatch}>
      <HighlightContext.Provider value={relatedEventIds}>{children}</HighlightContext.Provider>
    </DispatchContext.Provider>
  );
}

export function useRunDispatch() {
  const value = useContext(DispatchContext);
  if (!value) throw new Error("useRunDispatch must be used inside RunDetailProvider");
  return value;
}

export function useRunHighlights() {
  return useContext(HighlightContext);
}
