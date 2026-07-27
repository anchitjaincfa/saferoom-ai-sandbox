import type { DecisionRecord, EvaluationRecord, Run, RunAttempt } from "./domain";
import { diffTotals } from "./diff";
import { verdictLabel } from "./policy";

function fence(value: string): string {
  return value.replace(/```/g, "` ` `");
}

export function generateEvidenceReport(
  run: Run,
  attempt: RunAttempt,
  evaluation: EvaluationRecord,
  decision?: DecisionRecord,
): string {
  const totals = diffTotals(attempt.files);
  const findings =
    evaluation.findings.length === 0
      ? "- No policy findings."
      : evaluation.findings
          .map(
            (finding) =>
              `- **${finding.severity.toUpperCase()} — ${fence(finding.title)}** (${finding.ruleId} v${finding.ruleVersion})\n  ${fence(finding.detail)}`,
          )
          .join("\n");

  return `# SafeRoom evidence report

> Recorded product-demo evidence. SafeRoom did not execute or isolate this code.

## Run

- Repository: \`${run.repository}\`
- Branch: \`${run.branch}\`
- Task: ${fence(run.task)}
- Agent: ${run.agent} · ${run.model}
- Attempt: ${attempt.number} of ${run.attempts.length}
- Verdict: **${verdictLabel[evaluation.verdict]}**
- Policy: \`${evaluation.policyPackId}\` v${evaluation.policyVersion}

## Change summary

- ${attempt.files.length} files
- +${totals.additions} / -${totals.deletions}
- ${attempt.tests.filter((test) => test.status === "passed").length}/${attempt.tests.length} checks passed

## Findings

${findings}

## Decision

${
  decision
    ? `- ${decision.kind.replaceAll("_", " ")} by ${decision.actor.name}
- Reason: ${fence(decision.reason)}
- Conditions: ${decision.conditions.length ? decision.conditions.map(fence).join("; ") : "None"}`
    : "- No browser-only demo decision has been recorded."
}

## Integrity scope

The integrity view verifies this recorded dataset against its committed root. It does not prove that capture was complete or that the runtime was isolated.

## Rollback plan

Discard the attempt branch and restore the pre-run environment snapshot before any external handoff.
`;
}
