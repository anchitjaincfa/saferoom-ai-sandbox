"use client";

import { useSyncExternalStore } from "react";
import type { DemoState, Persona } from "./domain";

const STORAGE_KEY = "saferoom:v1:workspace";
const listeners = new Set<() => void>();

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

function readStorage(): DemoState {
  if (typeof window === "undefined") return defaultDemoState;
  if (hasReadStorage) return clientSnapshot;
  hasReadStorage = true;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return clientSnapshot;
    const parsed = JSON.parse(stored) as Partial<DemoState>;
    if (parsed.version !== 1) {
      window.localStorage.removeItem(STORAGE_KEY);
      return clientSnapshot;
    }
    clientSnapshot = { ...defaultDemoState, ...parsed, version: 1 };
  } catch {
    clientSnapshot = defaultDemoState;
  }
  return clientSnapshot;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      hasReadStorage = false;
      readStorage();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useDemoState(): DemoState {
  return useSyncExternalStore(subscribe, readStorage, () => defaultDemoState);
}

export function updateDemoState(updater: (state: DemoState) => DemoState): boolean {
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

export function resetWorkspace(): boolean {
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
