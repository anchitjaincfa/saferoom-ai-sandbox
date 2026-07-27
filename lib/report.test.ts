import { describe, expect, it } from "vitest";
import { evaluateAttempt } from "./policy";
import { generateEvidenceReport } from "./report";
import { getPolicyPack, getRun } from "./seed";

describe("evidence report", () => {
  it("creates a synchronous PR-ready artifact with scoped integrity language", async () => {
    const run = getRun("checkout-guard")!;
    const attempt = run.attempts[0];
    const evaluation = await evaluateAttempt(attempt, getPolicyPack("balanced", 3));
    const report = generateEvidenceReport(run, attempt, evaluation);

    expect(report).toContain("# SafeRoom evidence report");
    expect(report).toContain("does not prove that capture was complete");
    expect(report).toContain("Credential-to-egress sequence");
  });
});
