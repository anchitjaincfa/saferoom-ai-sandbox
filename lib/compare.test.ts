import { describe, expect, it } from "vitest";
import { compareAttempts } from "./compare";
import { evaluateAttempt } from "./policy";
import { getPolicyPack, getRun } from "./seed";

describe("attempt comparison", () => {
  it("keeps finding identity stable for the same rule and logical host", () => {
    const left = getRun("webhook-side-effect")!.attempts[0];
    const right = {
      ...left,
      id: "webhook-side-effect-a2",
      number: 2,
      events: left.events.map((event) => ({
        ...event,
        id: event.id.replace("-a1:", "-a2:"),
        attemptId: "webhook-side-effect-a2",
      })),
    };
    const pack = getPolicyPack("balanced", 3);
    const leftEvaluation = evaluateAttempt(left, pack);
    const rightEvaluation = evaluateAttempt(right, pack);
    const comparison = compareAttempts(left, leftEvaluation, right, rightEvaluation);

    expect(comparison.shared.some((finding) => finding.ruleId === "SR-401")).toBe(true);
    expect(comparison.added).toHaveLength(0);
    expect(comparison.resolved).toHaveLength(0);
  });
});
