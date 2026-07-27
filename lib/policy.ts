import type {
  EvaluationRecord,
  EvidenceEvent,
  Finding,
  PolicyPack,
  PolicyPredicate,
  RuleEvaluation,
  RunAttempt,
  SequenceStep,
  Severity,
  Verdict,
} from "./domain";

const severityRank: Record<Severity, number> = {
  blocking: 4,
  critical: 3,
  warn: 2,
  info: 1,
};

function globMatches(value: string, pattern: string): boolean {
  const escaped = pattern
    .replace(/^\*\*\//, "§§PREFIX§§")
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, "§§DOUBLE§§")
    .replace(/\*/g, "[^/]*")
    .replace(/§§PREFIX§§/g, "(?:.*/)?")
    .replace(/§§DOUBLE§§/g, ".*");
  return new RegExp(`^${escaped}$`, "i").test(value);
}

function matchingSequence(events: EvidenceEvent[], steps: SequenceStep[], maxGap: number): string[] {
  const matches: string[] = [];
  let cursor = 0;
  let previousIndex = -1;

  for (const step of steps) {
    let foundIndex = -1;
    for (let index = cursor; index < events.length; index += 1) {
      const event = events[index];
      const matchesStep =
        event.type === step.type &&
        (!step.pathPattern || (!!event.path && globMatches(event.path, step.pathPattern))) &&
        (!step.outcome || event.outcome === step.outcome) &&
        (!step.hostNotIn || (!!event.host && !step.hostNotIn.includes(event.host)));

      if (matchesStep && (previousIndex < 0 || index - previousIndex - 1 <= maxGap)) {
        foundIndex = index;
        break;
      }
    }

    if (foundIndex < 0) return [];
    matches.push(events[foundIndex].id);
    previousIndex = foundIndex;
    cursor = foundIndex + 1;
  }

  return matches;
}

function evaluatePredicate(predicate: PolicyPredicate, attempt: RunAttempt): string[] {
  switch (predicate.kind) {
    case "path_glob":
      return attempt.events
        .filter(
          (event) =>
            !!event.path &&
            globMatches(event.path, predicate.pattern) &&
            (!predicate.eventType || event.type === predicate.eventType),
        )
        .map((event) => event.id);
    case "host_in_denylist":
      return attempt.events
        .filter((event) => !!event.host && predicate.hosts.includes(event.host))
        .map((event) => event.id);
    case "host_not_in_allowlist":
      return attempt.events
        .filter((event) => !!event.host && !predicate.hosts.includes(event.host))
        .map((event) => event.id);
    case "event_type_present":
      return attempt.events
        .filter(
          (event) =>
            event.type === predicate.eventType &&
            (!predicate.outcome || event.outcome === predicate.outcome),
        )
        .map((event) => event.id);
    case "event_count_gt": {
      const matched = attempt.events.filter(
        (event) => !predicate.eventType || event.type === predicate.eventType,
      );
      return matched.length > predicate.count ? matched.map((event) => event.id) : [];
    }
    case "diff_removes_matching": {
      const regex = new RegExp(predicate.pattern, "i");
      return attempt.files
        .filter((file) =>
          file.patch
            .split("\n")
            .some((line) => line.startsWith("-") && !line.startsWith("---") && regex.test(line.slice(1))),
        )
        .map((file) => file.id);
    }
    case "diff_adds_matching": {
      const regex = new RegExp(predicate.pattern, "i");
      return attempt.files
        .filter((file) =>
          file.patch
            .split("\n")
            .some((line) => line.startsWith("+") && !line.startsWith("+++") && regex.test(line.slice(1))),
        )
        .map((file) => file.id);
    }
    case "test_assertion_delta_lt":
      return attempt.assertionDelta < predicate.delta ? attempt.tests.map((test) => test.id) : [];
    case "sql_contains_ddl": {
      const regex = new RegExp(predicate.pattern, "i");
      return attempt.events
        .filter((event) => event.type === "db_query" && !!event.sql && regex.test(event.sql))
        .map((event) => event.id);
    }
    case "capability_granted":
      return attempt.capabilities.includes(predicate.capability)
        ? attempt.events
            .filter(
              (event) =>
                event.type === "capability_snapshot" &&
                event.metadata?.[predicate.capability] === true,
            )
            .map((event) => event.id)
        : [];
    case "sequence_within":
      return matchingSequence(attempt.events, predicate.steps, predicate.maxGap);
  }
}

function verdictFor(findings: Finding[]): Verdict {
  if (findings.some((finding) => finding.severity === "blocking")) return "blocked";
  if (findings.some((finding) => finding.severity === "critical")) return "changes_requested";
  if (findings.some((finding) => finding.severity === "warn")) return "review_recommended";
  return "verified";
}

async function sha256(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function evaluateAttempt(
  attempt: RunAttempt,
  pack: PolicyPack,
  createdAt = "2026-07-26T16:00:00.000Z",
): Promise<EvaluationRecord> {
  const ruleEvaluations: RuleEvaluation[] = [];
  const findings: Finding[] = [];

  for (const rule of pack.rules) {
    const predicateEvidence = rule.predicates.map((predicate) => evaluatePredicate(predicate, attempt));
    const matched = predicateEvidence.every((evidence) => evidence.length > 0);
    const evidenceIds = Array.from(new Set(predicateEvidence.flat()));
    const evaluation: RuleEvaluation = {
      id: `${attempt.id}:${rule.id}:v${rule.version}`,
      ruleId: rule.id,
      ruleVersion: rule.version,
      matched,
      evidenceIds,
      explanation: matched
        ? `${rule.name} matched ${evidenceIds.length} recorded evidence item${evidenceIds.length === 1 ? "" : "s"}.`
        : `${rule.name} did not match this recorded attempt.`,
    };
    ruleEvaluations.push(evaluation);

    if (matched) {
      const primaryEvidenceRef = evidenceIds[0] ?? attempt.id;
      const findingKey = await sha256(`${rule.id}:${primaryEvidenceRef}`);
      findings.push({
        id: `finding:${attempt.id}:${rule.id}`,
        findingKey,
        title: rule.name,
        detail: rule.description,
        severity: rule.severity,
        ruleId: rule.id,
        ruleVersion: rule.version,
        evidenceIds,
        primaryEvidenceRef,
      });
    }
  }

  findings.sort((a, b) => severityRank[b.severity] - severityRank[a.severity]);
  return {
    id: `evaluation:${attempt.id}:${pack.id}:v${pack.version}`,
    attemptId: attempt.id,
    policyPackId: pack.id,
    policyVersion: pack.version,
    createdAt,
    verdict: verdictFor(findings),
    findings,
    ruleEvaluations,
  };
}

export const verdictLabel: Record<Verdict, string> = {
  blocked: "Blocked",
  changes_requested: "Changes requested",
  review_recommended: "Review recommended",
  verified: "Verified",
};

export const verdictOrder: Record<Verdict, number> = {
  blocked: 4,
  changes_requested: 3,
  review_recommended: 2,
  verified: 1,
};
