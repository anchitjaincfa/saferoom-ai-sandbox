import { describe, expect, it } from "vitest";
import { getPolicyPack, policyPacks, runs, seededDecisions } from "./seed";

describe("seed invariants", () => {
  it("keeps IDs unique and every graph/file reference valid", () => {
    const allIds = new Set<string>();

    for (const run of runs) {
      expect(run.attempts.length).toBeGreaterThan(0);
      for (const attempt of run.attempts) {
        expect(allIds.has(attempt.id)).toBe(false);
        allIds.add(attempt.id);
        const eventIds = new Set(attempt.events.map((event) => event.id));
        expect(eventIds.size).toBe(attempt.events.length);
        for (const edge of attempt.traceEdges) {
          expect(eventIds.has(edge.from)).toBe(true);
          expect(eventIds.has(edge.to)).toBe(true);
        }
        for (const changedFile of attempt.files) {
          for (const relatedId of changedFile.relatedEventIds) {
            expect(eventIds.has(relatedId)).toBe(true);
          }
        }
      }
      expect(() => getPolicyPack(run.policyPackId, run.policyVersion)).not.toThrow();
    }
  });

  it("supports policy history and superseded decision records", () => {
    expect(policyPacks.filter((pack) => pack.id === "balanced").map((pack) => pack.version)).toEqual([
      2, 3,
    ]);
    const earlier = seededDecisions.find((decision) => decision.id === "decision-ui-condition");
    const later = seededDecisions.find((decision) => decision.id === "decision-ui-final");
    expect(earlier?.supersededById).toBe(later?.id);
    expect(later?.supersedesId).toBe(earlier?.id);
  });
});
