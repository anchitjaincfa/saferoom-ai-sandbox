import { describe, expect, it } from "vitest";
import { buildManifest, canonicalize, firstBrokenIndex, hashText } from "./integrity";
import { EVIDENCE_ROOTS, getRun, runs } from "./seed";

describe("integrity manifest", () => {
  it("uses stable canonicalization and a known SHA-256 vector", async () => {
    expect(canonicalize({ b: "line\r\n", a: 1, omitted: undefined })).toBe(
      '{"a":1,"b":"line\\n"}',
    );
    expect(canonicalize({ á: 3, a: 2, B: 1 })).toBe('{"B":1,"a":2,"á":3}');
    expect(await hashText("")).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    );
  });

  it("identifies the first affected event when a copy is tampered", async () => {
    const events = getRun("checkout-guard")!.attempts[0].events;
    const tampered = events.map((event, index) =>
      index === 2 ? { ...event, detail: `${event.detail} changed` } : event,
    );
    const manifest = await buildManifest(events, EVIDENCE_ROOTS["checkout-guard-a1"]);

    expect(manifest.eventCount).toBe(events.length);
    expect(await firstBrokenIndex(events, tampered)).toBe(2);
    const appended = [
      ...events,
      { ...events.at(-1)!, id: "checkout-guard-a1:e5", sequence: events.length },
    ];
    expect(await firstBrokenIndex(events, appended)).toBe(events.length);
    expect(await firstBrokenIndex(events, events.slice(0, -1))).toBe(events.length - 1);
    const resequenced = events.map((event, index) =>
      index === 0
        ? { ...event, sequence: 1 }
        : index === 1
          ? { ...event, sequence: 0 }
          : event,
    );
    expect(await firstBrokenIndex(events, resequenced)).toBe(0);
  });

  it("matches every attempt to its committed build-time root", async () => {
    const computed: Record<string, string> = {};
    for (const attempt of runs.flatMap((run) => run.attempts)) {
      computed[attempt.id] = (await buildManifest(attempt.events, EVIDENCE_ROOTS[attempt.id])).root;
    }
    console.log("SAFEROOM_EVIDENCE_ROOTS", JSON.stringify(computed));
    expect(computed).toEqual(EVIDENCE_ROOTS);
  });
});
