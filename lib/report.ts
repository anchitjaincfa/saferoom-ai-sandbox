import type { DecisionRecord, EvaluationRecord, Run, RunAttempt } from "./domain";
import { diffTotals } from "./diff";
import { verdictLabel } from "./policy";

function mdInline(value: string): string {
  return value.replace(/\r?\n/g, " ").replace(/[`|]/g, "\\$&").trim();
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
              `- **${finding.severity.toUpperCase()} — ${mdInline(finding.title)}** (${finding.ruleId} v${finding.ruleVersion})\n  ${mdInline(finding.detail)}`,
          )
          .join("\n");

  return `# SafeRoom evidence report

> Recorded product-demo evidence. SafeRoom did not execute or isolate this code.

## Run

- Repository: ${mdInline(run.repository)}
- Branch: ${mdInline(run.branch)}
- Task: ${mdInline(run.task)}
- Agent: ${mdInline(run.agent)} · ${mdInline(run.model)}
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
    ? `- ${decision.kind.replaceAll("_", " ")} by ${mdInline(decision.actor.name)}
- Reason: ${mdInline(decision.reason)}
- Conditions: ${decision.conditions.length ? decision.conditions.map(mdInline).join("; ") : "None"}`
    : "- No browser-only demo decision has been recorded."
}

## Integrity scope

The integrity view verifies this recorded dataset against its committed root. It does not prove that capture was complete or that the runtime was isolated.

## Recorded rollback recommendation

The review artifact recommends discarding the attempt branch and restoring an independently managed pre-run snapshot before external handoff. This demo cannot perform either action.
`;
}
