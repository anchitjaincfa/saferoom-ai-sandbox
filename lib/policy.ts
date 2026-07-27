import type {
  EvaluationRecord,
  EvidenceRef,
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

interface PredicateResult {
  held: boolean;
  refs: EvidenceRef[];
  subjects: string[];
}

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

function matchingSequence(events: EvidenceEvent[], steps: SequenceStep[], maxGap: number): EvidenceEvent[] {
  const matches: EvidenceEvent[] = [];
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
    matches.push(events[foundIndex]);
    previousIndex = foundIndex;
    cursor = foundIndex + 1;
  }

  return matches;
}

function result(refs: EvidenceRef[], subjects: string[] = []): PredicateResult {
  return { held: refs.length > 0, refs, subjects };
}

function eventRefs(events: EvidenceEvent[]): EvidenceRef[] {
  return events.map((event) => ({ scope: "event", id: event.id }));
}

function evaluatePredicate(predicate: PolicyPredicate, attempt: RunAttempt): PredicateResult {
  switch (predicate.kind) {
    case "path_glob": {
      const events = attempt.events
        .filter(
          (event) =>
            !!event.path &&
            globMatches(event.path, predicate.pattern) &&
            (!predicate.eventType || event.type === predicate.eventType),
        );
      return result(eventRefs(events), events.flatMap((event) => (event.path ? [`path:${event.path}`] : [])));
    }
    case "host_in_denylist": {
      const events = attempt.events.filter(
        (event) => !!event.host && predicate.hosts.includes(event.host),
      );
      return result(eventRefs(events), events.flatMap((event) => (event.host ? [`host:${event.host}`] : [])));
    }
    case "host_not_in_allowlist": {
      const events = attempt.events.filter(
        (event) => !!event.host && !predicate.hosts.includes(event.host),
      );
      return result(eventRefs(events), events.flatMap((event) => (event.host ? [`host:${event.host}`] : [])));
    }
    case "event_type_present": {
      const events = attempt.events
        .filter(
          (event) =>
            event.type === predicate.eventType &&
            (!predicate.outcome || event.outcome === predicate.outcome),
        );
      const subjects = events.map((event) => `event:${event.type}:${event.path ?? event.host ?? "attempt"}`);
      return result(eventRefs(events), subjects);
    }
    case "event_count_gt": {
      const matched = attempt.events.filter(
        (event) => !predicate.eventType || event.type === predicate.eventType,
      );
      return {
        held: matched.length > predicate.count,
        refs: eventRefs(matched),
        subjects: [`count:${predicate.eventType ?? "all"}`],
      };
    }
    case "diff_removes_matching": {
      const regex = new RegExp(predicate.pattern, "i");
      const files = attempt.files
        .filter((file) =>
          file.patch
            .split("\n")
            .some((line) => line.startsWith("-") && !line.startsWith("---") && regex.test(line.slice(1))),
        );
      return result(
        files.map((file) => ({ scope: "file", id: file.id })),
        files.map((file) => `path:${file.path}`),
      );
    }
    case "diff_adds_matching": {
      const regex = new RegExp(predicate.pattern, "i");
      const files = attempt.files
        .filter((file) =>
          file.patch
            .split("\n")
            .some((line) => line.startsWith("+") && !line.startsWith("+++") && regex.test(line.slice(1))),
        );
      return result(
        files.map((file) => ({ scope: "file", id: file.id })),
        files.map((file) => `path:${file.path}`),
      );
    }
    case "test_assertion_delta_lt": {
      const held = attempt.assertionDelta < predicate.delta;
      return {
        held,
        refs: held ? attempt.tests.map((test) => ({ scope: "test", id: test.id })) : [],
        subjects: ["assertion-delta"],
      };
    }
    case "sql_contains_ddl": {
      const regex = new RegExp(predicate.pattern, "i");
      const events = attempt.events.filter(
        (event) => event.type === "db_query" && !!event.sql && regex.test(event.sql),
      );
      return result(eventRefs(events), ["database-schema"]);
    }
    case "capability_granted": {
      const held = attempt.capabilities.includes(predicate.capability);
      const events = held
        ? attempt.events.filter(
            (event) =>
              event.type === "capability_snapshot" &&
              event.metadata?.[predicate.capability] === true,
          )
        : [];
      return {
        held,
        refs: eventRefs(events),
        subjects: [`capability:${predicate.capability}`],
      };
    }
    case "sequence_within": {
      const events = matchingSequence(attempt.events, predicate.steps, predicate.maxGap);
      const subjects = events.flatMap((event) => [
        ...(event.path ? [`path:${event.path}`] : []),
        ...(event.host ? [`host:${event.host}`] : []),
      ]);
      return result(eventRefs(events), subjects.length ? subjects : ["sequence"]);
    }
  }
}

function verdictFor(findings: Finding[]): Verdict {
  if (findings.some((finding) => finding.severity === "blocking")) return "blocked";
  if (findings.some((finding) => finding.severity === "critical")) return "changes_requested";
  if (findings.some((finding) => finding.severity === "warn")) return "review_recommended";
  return "verified";
}

export function evaluateAttempt(
  attempt: RunAttempt,
  pack: PolicyPack,
  createdAt = "2026-07-26T16:00:00.000Z",
): EvaluationRecord {
  const ruleEvaluations: RuleEvaluation[] = [];
  const findings: Finding[] = [];

  for (const rule of pack.rules) {
    if (rule.predicates.length === 0) throw new Error(`Policy rule ${rule.id} must include a predicate.`);
    const predicateResults = rule.predicates.map((predicate) => evaluatePredicate(predicate, attempt));
    const matched = predicateResults.every((predicateResult) => predicateResult.held);
    const evidenceRefs = Array.from(
      new Map(
        predicateResults
          .flatMap((predicateResult) => predicateResult.refs)
          .map((ref) => [`${ref.scope}:${ref.id}`, ref]),
      ).values(),
    );
    const subjects = predicateResults.flatMap((predicateResult) => predicateResult.subjects);
    const evaluation: RuleEvaluation = {
      id: `${attempt.id}:${rule.id}:v${rule.version}`,
      ruleId: rule.id,
      ruleVersion: rule.version,
      matched,
      evidenceRefs,
      explanation: matched
        ? `${rule.name} matched ${evidenceRefs.length} recorded evidence item${evidenceRefs.length === 1 ? "" : "s"}.`
        : `${rule.name} did not match this recorded attempt.`,
    };
    ruleEvaluations.push(evaluation);

    if (matched && evidenceRefs.length > 0) {
      const primaryEvidenceRef = evidenceRefs[0];
      const subject = [...subjects].sort()[0] ?? `${primaryEvidenceRef.scope}:${primaryEvidenceRef.id}`;
      const findingKey = `${rule.id}:${subject}`;
      findings.push({
        id: `finding:${attempt.id}:${rule.id}`,
        findingKey,
        title: rule.name,
        detail: rule.description,
        severity: rule.severity,
        ruleId: rule.id,
        ruleVersion: rule.version,
        evidenceRefs,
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
