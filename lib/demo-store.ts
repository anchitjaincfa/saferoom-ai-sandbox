"use client";

import { useSyncExternalStore } from "react";
import type { DemoState, Persona } from "./domain";

const STORAGE_KEY = "saferoom:v1:workspace";
const listeners = new Set<() => void>();
const personas: Persona[] = ["owner", "admin", "reviewer", "developer", "viewer"];

export const defaultDemoState: DemoState = {
  version: 1,
  persona: "reviewer",
  decisions: [],
  annotations: [],
  reEvaluatedAttemptIds: [],
  guidedStep: 0,
};

let clientSnapshot = defaultDemoState;
let hasReadStorage = false;
let storageListenerAttached = false;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDemoState(value: unknown): value is DemoState {
  if (!isRecord(value) || value.version !== 1 || !personas.includes(value.persona as Persona)) return false;
  if (!Array.isArray(value.decisions) || !Array.isArray(value.annotations) || !Array.isArray(value.reEvaluatedAttemptIds)) {
    return false;
  }
  if (!Number.isInteger(value.guidedStep) || (value.guidedStep as number) < 0) return false;
  const decisionsValid = value.decisions.every(
    (decision) =>
      isRecord(decision) &&
      typeof decision.id === "string" &&
      typeof decision.runId === "string" &&
      typeof decision.attemptId === "string" &&
      typeof decision.evaluationId === "string" &&
      typeof decision.reason === "string" &&
      Array.isArray(decision.conditions) &&
      decision.browserOnly === true,
  );
  const annotationsValid = value.annotations.every(
    (annotation) =>
      isRecord(annotation) &&
      typeof annotation.id === "string" &&
      typeof annotation.attemptId === "string" &&
      typeof annotation.evidenceId === "string" &&
      typeof annotation.text === "string" &&
      typeof annotation.createdAt === "string",
  );
  return decisionsValid && annotationsValid && value.reEvaluatedAttemptIds.every((id) => typeof id === "string");
}

function readStorage(): DemoState {
  if (typeof window === "undefined") return defaultDemoState;
  if (hasReadStorage) return clientSnapshot;
  hasReadStorage = true;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return clientSnapshot;
    const parsed: unknown = JSON.parse(stored);
    if (!isDemoState(parsed)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return clientSnapshot;
    }
    clientSnapshot = parsed;
  } catch {
    clientSnapshot = defaultDemoState;
  }
  return clientSnapshot;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  hasReadStorage = false;
  readStorage();
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!storageListenerAttached) {
    window.addEventListener("storage", onStorage);
    storageListenerAttached = true;
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && storageListenerAttached) {
      window.removeEventListener("storage", onStorage);
      storageListenerAttached = false;
    }
  };
}

export function useDemoState(): DemoState {
  return useSyncExternalStore(subscribe, readStorage, () => defaultDemoState);
}

export function updateDemoState(updater: (state: DemoState) => DemoState): boolean {
  if (typeof window === "undefined") return false;
  try {
    const next = updater(readStorage());
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    clientSnapshot = next;
    hasReadStorage = true;
    emit();
    return true;
  } catch {
    return false;
  }
}

export function setPersona(persona: Persona): boolean {
  return updateDemoState((state) => ({ ...state, persona }));
}

export function addDecision(
  decision: DemoState["decisions"][number],
  supersededDecision?: DemoState["decisions"][number],
): boolean {
  return updateDemoState((state) => {
    const byId = new Map(state.decisions.map((existing) => [existing.id, existing]));
    if (supersededDecision && decision.supersedesId === supersededDecision.id) {
      byId.set(supersededDecision.id, { ...supersededDecision, supersededById: decision.id });
    } else if (decision.supersedesId && byId.has(decision.supersedesId)) {
      const previous = byId.get(decision.supersedesId)!;
      byId.set(previous.id, { ...previous, supersededById: decision.id });
    }
    byId.set(decision.id, decision);
    return { ...state, decisions: Array.from(byId.values()) };
  });
}

export function addAnnotation(annotation: DemoState["annotations"][number]): boolean {
  return updateDemoState((state) => ({
    ...state,
    annotations: [...state.annotations.filter((existing) => existing.id !== annotation.id), annotation],
  }));
}

export function markReEvaluated(attemptId: string): boolean {
  return updateDemoState((state) => ({
    ...state,
    reEvaluatedAttemptIds: Array.from(new Set([...state.reEvaluatedAttemptIds, attemptId])),
  }));
}

export function setGuidedStep(step: number): boolean {
  const normalized = Number.isFinite(step) ? Math.max(0, Math.floor(step)) : 0;
  return updateDemoState((state) => ({ ...state, guidedStep: normalized }));
}

export function resetWorkspace(): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    clientSnapshot = defaultDemoState;
    hasReadStorage = true;
    emit();
    return true;
  } catch {
    return false;
  }
}
