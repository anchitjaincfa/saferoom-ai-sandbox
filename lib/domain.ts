export type Persona = "owner" | "admin" | "reviewer" | "developer" | "viewer";
export type Verdict = "blocked" | "changes_requested" | "review_recommended" | "verified";
export type Severity = "blocking" | "critical" | "warn" | "info";
export type DecisionKind = "approved" | "approved_with_condition" | "changes_requested" | "rejected";
export type EventOutcome = "completed" | "blocked" | "failed";

export type EventType =
  | "capability_snapshot"
  | "file_read"
  | "file_write"
  | "command"
  | "process_spawn"
  | "secret_access"
  | "env_var_access"
  | "network_request"
  | "db_query"
  | "git_operation"
  | "tool_call"
  | "test_run"
  | "browser_action"
  | "screenshot"
  | "policy_action";

export interface Actor {
  type: "agent" | "human" | "system";
  id: string;
  name: string;
}

export interface EventSource {
  adapter: string;
  adapterVersion: string;
  hostId: string;
}

export interface EvidenceEvent {
  id: string;
  runId: string;
  attemptId: string;
  sequence: number;
  timestamp: string;
  type: EventType;
  title: string;
  detail: string;
  actor: Actor;
  source: EventSource;
  outcome?: EventOutcome;
  path?: string;
  span?: { startLine: number; endLine: number };
  excerpt?: string;
  host?: string;
  method?: string;
  command?: string;
  sql?: string;
  bytes?: number;
  capability?: string;
  metadata?: Record<string, string | number | boolean>;
}

interface TraceEdgeBase {
  id: string;
  from: string;
  to: string;
  rationale: string;
}

export type TraceEdge =
  | (TraceEdgeBase & { kind: "invoked" | "same_operation"; basis: "protocol_span" })
  | (TraceEdgeBase & { kind: "produced_input_for"; basis: "value_fingerprint" })
  | (TraceEdgeBase & {
      kind: "sequence_match";
      basis: "adapter_observation" | "policy_evaluation";
    })
  | (TraceEdgeBase & { kind: "analyst_annotation"; basis: "human" });

export interface EvidenceRef {
  scope: "event" | "file" | "test";
  id: string;
}

export interface FileChange {
  id: string;
  path: string;
  kind: "added" | "modified" | "deleted";
  additions: number;
  deletions: number;
  patch: string;
  relatedEventIds: string[];
}

export interface TestResult {
  id: string;
  name: string;
  status: "passed" | "failed" | "skipped";
  durationMs: number;
  detail: string;
}

export interface ScreenshotEvidence {
  id: string;
  label: string;
  viewport: "desktop" | "mobile";
  beforeTone: string;
  afterTone: string;
  description: string;
}

export interface SequenceStep {
  type: EventType;
  pathPattern?: string;
  outcome?: EventOutcome;
  hostNotIn?: string[];
}

export type PolicyPredicate =
  | { kind: "path_glob"; pattern: string; eventType?: EventType }
  | { kind: "host_in_denylist"; hosts: string[] }
  | { kind: "host_not_in_allowlist"; hosts: string[] }
  | { kind: "event_type_present"; eventType: EventType; outcome?: EventOutcome }
  | { kind: "event_count_gt"; eventType?: EventType; count: number }
  | { kind: "diff_removes_matching"; pattern: string }
  | { kind: "diff_adds_matching"; pattern: string }
  | { kind: "test_assertion_delta_lt"; delta: number }
  | { kind: "sql_contains_ddl"; pattern: string }
  | { kind: "capability_granted"; capability: string }
  | { kind: "sequence_within"; steps: SequenceStep[]; maxGap: number };

export interface PolicyRule {
  id: string;
  version: number;
  name: string;
  description: string;
  severity: Severity;
  enforcement: "block" | "require_review" | "record";
  predicates: PolicyPredicate[];
}

export interface PolicyPack {
  id: string;
  name: string;
  version: number;
  mode: "strict" | "balanced" | "exploratory";
  description: string;
  rules: PolicyRule[];
}

export interface RuleEvaluation {
  id: string;
  ruleId: string;
  ruleVersion: number;
  matched: boolean;
  evidenceRefs: EvidenceRef[];
  explanation: string;
}

export interface Finding {
  id: string;
  findingKey: string;
  title: string;
  detail: string;
  severity: Severity;
  ruleId: string;
  ruleVersion: number;
  evidenceRefs: EvidenceRef[];
  primaryEvidenceRef: EvidenceRef;
}

export interface EvaluationRecord {
  id: string;
  attemptId: string;
  policyPackId: string;
  policyVersion: number;
  createdAt: string;
  verdict: Verdict;
  findings: Finding[];
  ruleEvaluations: RuleEvaluation[];
}

export interface DecisionRecord {
  id: string;
  runId: string;
  attemptId: string;
  evaluationId: string;
  kind: DecisionKind;
  reason: string;
  conditions: string[];
  actor: Actor;
  createdAt: string;
  supersedesId?: string;
  supersededById?: string;
  browserOnly: true;
}

export interface RunAttempt {
  id: string;
  number: number;
  prompt: string;
  recordedFeedback?: string;
  startedAt: string;
  durationMs: number;
  events: EvidenceEvent[];
  traceEdges: TraceEdge[];
  files: FileChange[];
  tests: TestResult[];
  screenshots: ScreenshotEvidence[];
  capabilities: string[];
  assertionDelta: number;
}

export interface Run {
  id: string;
  repository: string;
  branch: string;
  task: string;
  agent: string;
  model: string;
  recordedAt: string;
  policyPackId: string;
  policyVersion: number;
  attempts: RunAttempt[];
}

export interface IntegrityEntry {
  index: number;
  eventId: string;
  previousHash: string;
  hash: string;
}

export interface EvidenceManifest {
  algorithm: "SHA-256";
  eventCount: number;
  expectedRoot: string;
  root: string;
  entries: IntegrityEntry[];
}

export interface ParsedDiffLine {
  id: string;
  kind: "meta" | "hunk" | "context" | "addition" | "deletion";
  oldLine: number | null;
  newLine: number | null;
  content: string;
}

export interface DemoState {
  version: 1;
  persona: Persona;
  decisions: DecisionRecord[];
  annotations: Array<{ id: string; attemptId: string; evidenceId: string; text: string; createdAt: string }>;
  reEvaluatedAttemptIds: string[];
  guidedStep: number;
}

export interface RunSelection {
  eventId: string | null;
  findingId: string | null;
  fileId: string | null;
  hunkId: string | null;
  tab: "changes" | "activity" | "trace" | "integrity";
}

export type SelectionPatch = Partial<{
  eventId: string | null;
  findingId: string | null;
  fileId: string | null;
  hunkId: string | null;
  tab: RunSelection["tab"] | null;
}>;
