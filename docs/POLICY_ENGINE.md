# Policy engine

The demonstration policy evaluator consumes only normalized event facts and file/test deltas. It does not execute user-authored code or expressions.

## Closed predicates

- `path_glob`
- `host_in_denylist`
- `host_not_in_allowlist`
- `event_type_present`
- `event_count_gt`
- `diff_removes_matching`
- `diff_adds_matching`
- `test_assertion_delta_lt`
- `sql_contains_ddl`
- `capability_granted`
- `sequence_within`

`sequence_within` matches an ordered subsequence. `maxGap` counts intervening events, not elapsed time. Every predicate in a rule must match for that rule to produce a finding.

## Verdict precedence

1. Any blocking finding → `blocked`.
2. Otherwise, any critical finding → `changes_requested`.
3. Otherwise, any warning → `review_recommended`.
4. Otherwise → `verified`.

There is no confidence score or hidden weighting.

## Point-in-time evaluation

Existing evaluations and decisions never change when a policy version changes. Re-evaluation produces a separate `EvaluationRecord` with the new pack and version. Stable finding identity combines the rule ID with an attempt-invariant normalized subject such as a file path, host, or capability.
