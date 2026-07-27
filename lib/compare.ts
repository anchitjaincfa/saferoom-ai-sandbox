import type { EvaluationRecord, RunAttempt } from "./domain";

export function compareAttempts(
  left: RunAttempt,
  leftEvaluation: EvaluationRecord,
  right: RunAttempt,
  rightEvaluation: EvaluationRecord,
) {
  const leftKeys = new Set(leftEvaluation.findings.map((finding) => finding.findingKey));
  const rightKeys = new Set(rightEvaluation.findings.map((finding) => finding.findingKey));

  return {
    resolved: leftEvaluation.findings.filter((finding) => !rightKeys.has(finding.findingKey)),
    added: rightEvaluation.findings.filter((finding) => !leftKeys.has(finding.findingKey)),
    shared: rightEvaluation.findings.filter((finding) => leftKeys.has(finding.findingKey)),
    fileDelta: right.files.length - left.files.length,
    passedTestDelta:
      right.tests.filter((test) => test.status === "passed").length -
      left.tests.filter((test) => test.status === "passed").length,
  };
}
