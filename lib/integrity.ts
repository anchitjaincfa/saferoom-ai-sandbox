import type { EvidenceEvent, EvidenceManifest, IntegrityEntry } from "./domain";

function normalize(value: unknown): unknown {
  if (typeof value === "string") return value.normalize("NFC").replace(/\r\n?/g, "\n");
  if (typeof value === "number") {
    if (!Number.isInteger(value)) throw new Error("Hashed payloads require integer numeric values.");
    return value;
  }
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, child]) => child !== undefined)
        .sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0))
        .map(([key, child]) => [key, normalize(child)]),
    );
  }
  return value;
}

export function canonicalize(value: unknown): string {
  return JSON.stringify(normalize(value));
}

export async function hashText(value: string): Promise<string> {
  if (!globalThis.crypto?.subtle) throw new Error("Integrity checks require a secure browser context.");
  const bytes = new TextEncoder().encode(value);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function buildManifest(
  events: EvidenceEvent[],
  expectedRoot: string,
): Promise<EvidenceManifest> {
  const entries: IntegrityEntry[] = [];
  let previousHash = "0".repeat(64);

  for (const [index, event] of [...events].sort((a, b) => a.sequence - b.sequence).entries()) {
    const hash = await hashText(canonicalize({ previousHash, event }));
    entries.push({ index, eventId: event.id, previousHash, hash });
    previousHash = hash;
  }

  return {
    algorithm: "SHA-256",
    eventCount: events.length,
    expectedRoot,
    root: previousHash,
    entries,
  };
}

export async function firstBrokenIndex(
  original: EvidenceEvent[],
  tampered: EvidenceEvent[],
): Promise<number | null> {
  const originalManifest = await buildManifest(original, "comparison");
  const tamperedManifest = await buildManifest(tampered, "comparison");
  const length = Math.max(originalManifest.entries.length, tamperedManifest.entries.length);
  for (let index = 0; index < length; index += 1) {
    if (originalManifest.entries[index]?.hash !== tamperedManifest.entries[index]?.hash) return index;
  }
  return originalManifest.root === tamperedManifest.root ? null : Math.min(original.length, tampered.length);
}
