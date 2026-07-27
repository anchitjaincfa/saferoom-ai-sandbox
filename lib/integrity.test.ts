import { describe, expect, it } from "vitest";
import { buildManifest, canonicalize, firstBrokenIndex, hashText } from "./integrity";
import { getRun } from "./seed";

describe("integrity manifest", () => {
  it("uses stable canonicalization and a known SHA-256 vector", async () => {
    expect(canonicalize({ b: "line\r\n", a: 1, omitted: undefined })).toBe(
      '{"a":1,"b":"line\\n"}',
    );
    expect(await hashText("")).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    );
  });

  it("identifies the first affected event when a copy is tampered", async () => {
    const events = getRun("checkout-guard")!.attempts[0].events;
    const tampered = events.map((event, index) =>
      index === 2 ? { ...event, detail: `${event.detail} changed` } : event,
    );
    const manifest = await buildManifest(events);

    expect(manifest.eventCount).toBe(events.length);
    expect(await firstBrokenIndex(events, tampered)).toBe(2);
  });
});
