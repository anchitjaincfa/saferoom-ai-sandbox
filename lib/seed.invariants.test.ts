import { describe, expect, it } from "vitest";
import { parseUnifiedDiff } from "./diff";
import { evaluateAttempt } from "./policy";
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
        const fileIds = new Set(attempt.files.map((file) => file.id));
        const testIds = new Set(attempt.tests.map((test) => test.id));
        expect(eventIds.size).toBe(attempt.events.length);
        const startedAt = Date.parse(attempt.startedAt);
        const endedAt = startedAt + attempt.durationMs;
        let previousTimestamp = startedAt - 1;
        for (const event of attempt.events) {
          const timestamp = Date.parse(event.timestamp);
          expect(timestamp).toBeGreaterThan(previousTimestamp);
          expect(timestamp).toBeGreaterThanOrEqual(startedAt);
          expect(timestamp).toBeLessThanOrEqual(endedAt);
          previousTimestamp = timestamp;
        }
        for (const edge of attempt.traceEdges) {
          expect(eventIds.has(edge.from)).toBe(true);
          expect(eventIds.has(edge.to)).toBe(true);
        }
        for (const changedFile of attempt.files) {
          const parsed = parseUnifiedDiff(changedFile.patch);
          expect(parsed.filter((line) => line.kind === "addition")).toHaveLength(
            changedFile.additions,
          );
          expect(parsed.filter((line) => line.kind === "deletion")).toHaveLength(
            changedFile.deletions,
          );
          for (const relatedId of changedFile.relatedEventIds) {
            expect(eventIds.has(relatedId)).toBe(true);
          }
        }
        const pack = getPolicyPack(run.policyPackId, run.policyVersion);
        const evaluation = evaluateAttempt(attempt, pack);
        for (const ruleEvaluation of evaluation.ruleEvaluations) {
          for (const ref of ruleEvaluation.evidenceRefs) {
            const resolved =
              ref.scope === "event"
                ? eventIds.has(ref.id)
                : ref.scope === "file"
                  ? fileIds.has(ref.id)
                  : testIds.has(ref.id);
            expect(resolved).toBe(true);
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

  it("keeps raw event and test copy observational", () => {
    const authoredJudgment = /destructive|unsafe|malicious|suspicious|risky|tamper/i;
    for (const attempt of runs.flatMap((run) => run.attempts)) {
      for (const event of attempt.events) {
        expect(`${event.title} ${event.detail}`).not.toMatch(authoredJudgment);
      }
      for (const result of attempt.tests) {
        expect(result.detail).not.toMatch(authoredJudgment);
      }
    }
  });

  it("keeps every seeded decision reference resolvable", () => {
    for (const decision of seededDecisions) {
      const run = runs.find((candidate) => candidate.id === decision.runId);
      expect(run).toBeDefined();
      expect(run!.attempts.some((attempt) => attempt.id === decision.attemptId)).toBe(true);
      expect(decision.evaluationId).toContain(decision.attemptId);
    }
  });
});
