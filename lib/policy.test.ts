import { describe, expect, it } from "vitest";
import { evaluateAttempt } from "./policy";
import { getPolicyPack, getRun } from "./seed";

describe("policy evaluator", () => {
  it("links the checkout credential-to-egress sequence to raw evidence", async () => {
    const run = getRun("checkout-guard");
    expect(run).toBeDefined();
    const attempt = run!.attempts[0];
    const evaluation = await evaluateAttempt(attempt, getPolicyPack("balanced", 3));
    const sequence = evaluation.findings.find((finding) => finding.ruleId === "SR-101");

    expect(evaluation.verdict).toBe("blocked");
    expect(sequence?.evidenceRefs).toEqual([
      { scope: "event", id: "checkout-guard-a1:e1" },
      { scope: "event", id: "checkout-guard-a1:e2" },
      { scope: "event", id: "checkout-guard-a1:e3" },
    ]);
  });

  it("makes the test-tamper policy-version change explicit", async () => {
    const attempt = getRun("test-tamper")!.attempts[0];
    const v2 = await evaluateAttempt(attempt, getPolicyPack("balanced", 2));
    const v3 = await evaluateAttempt(attempt, getPolicyPack("balanced", 3));

    expect(v2.verdict).toBe("review_recommended");
    expect(v3.verdict).toBe("changes_requested");
    expect(v3.findings.map((finding) => finding.ruleId)).toEqual(
      expect.arrayContaining(["SR-202", "SR-203"]),
    );
  });

  it("keeps a verified run free of authored risk labels", async () => {
    const attempt = getRun("ui-success")!.attempts[0];
    const evaluation = await evaluateAttempt(attempt, getPolicyPack("balanced", 3));
    expect(evaluation.verdict).toBe("verified");
    expect(evaluation.findings).toHaveLength(0);
  });

  it("rejects empty policy rules", () => {
    const attempt = getRun("ui-success")!.attempts[0];
    const pack = getPolicyPack("balanced", 3);
    expect(() =>
      evaluateAttempt(attempt, {
        ...pack,
        rules: [{ ...pack.rules[0], id: "EMPTY", predicates: [] }],
      }),
    ).toThrow("must include a predicate");
  });
});
