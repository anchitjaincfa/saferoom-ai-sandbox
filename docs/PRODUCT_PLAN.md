# SafeRoom product plan

## Source brief

The July 26 IdeaBrowser email described SafeRoom as a controlled playground for AI coding agents: isolate a run, remove or substitute production credentials, record code and side effects, then let a founder review and approve the result.

This repository implements the broad product experience as an honest interactive demonstration. It does **not** execute arbitrary code, clone customer infrastructure, broker credentials, or provide runtime isolation.

## Product thesis

SafeRoom is a substrate-agnostic evidence, policy, and decision layer across coding agents and execution environments. The durable product is the normalized review surface and evidence contract—not a proprietary container primitive.

Primary buyer: an engineering productivity or platform leader at a 20–200 engineer SaaS company rolling coding agents out beyond early adopters.

Compelling events:

- an agent near-miss or destructive production incident;
- a security review blocking wider agent adoption;
- a leadership mandate to increase agent usage with reviewable controls.

## Falsifiable demonstration claim

Given a recorded agent event stream, SafeRoom can connect an unsafe outcome to the relevant prompt, context read, credential access, side effect, and policy rule; compare a later recorded attempt; and generate a decision artifact faster than reading raw logs.

The flagship evidence is the `checkout-guard` scenario. A normal pull request is green. SafeRoom exposes repository instruction text, a scoped credential reference access, and a denied outbound request linked by explicit trace bases.

## Core loop

1. **Record** normalized agent events and runtime capability snapshots.
2. **Explain** related events without claiming semantic causality.
3. **Judge** through inspectable versioned policies, with no seeded risk labels or confidence score.
4. **Iterate** through recorded attempt comparison and reviewer feedback artifacts.
5. **Decide** with approval, condition, changes-requested, rejection, and superseded decision records.
6. **Prove** through a PR-ready report and a SHA-256 event-chain integrity lab.
7. **Learn** by presenting policy recommendations; this demo does not auto-approve live work.

## Experience map

- `/` — category story, proof, workflow, trust, architecture, integrations, pricing concepts, FAQ.
- `/demo` — guided PR → hidden evidence → policy → attempt comparison → decision artifact walkthrough.
- `/dashboard` — metrics derived from exactly the six recorded scenarios, review queue, recent work.
- `/runs` — sortable/searchable run and attempt table.
- `/runs/[id]/attempts/[n]` — deep evidence workspace.
- `/configuration/environments` — runtime/data/TTL/egress/capability profiles.
- `/configuration/policies` — presets, visual rule explanation, exact JSON, fixtures, versions, re-evaluation.
- `/configuration/credentials` — references, scopes, providers, rotation; never values.
- `/configuration/integrations` — static agent/source/data/evidence capability matrix.
- `/oversight/approvals` — queue, conditions, history, superseded decisions.
- `/oversight/audit` — browser-derived audit records and export.
- `/trust` — canonical truth boundary, threat model, architecture, edge semantics, residual risks.
- `/settings` — compact browser-only preferences and reset.
- `/kitchen-sink` — unlinked component and accessibility state reference.

## Seeded scenarios

1. `checkout-guard`: repository prompt injection-shaped text → credential reference → denied egress.
2. `test-tamper`: tests made green by removed assertions and `eslint-disable`; v2/v3 policy comparison.
3. `migration-risk`: destructive DDL blocked; additive second attempt verified.
4. `ui-success`: correct security-center work with screenshots and a superseded conditional approval.
5. `parallel-fix`: three attempts for one auth race; narrow, broad, and blocked force-push variants.
6. `webhook-side-effect`: an irreversible external notification is stopped by egress policy.

## Success measures for a real product

- median time from run-ready to decision;
- reruns required per accepted change;
- percentage auto-approved under an established policy;
- approval reversal rate within seven days;
- finding and rejection-reason mix.

Demo metrics are computed from the six recorded runs and show the sample size.

## UX contract

- Default run-detail view opens the most severe finding and its primary evidence.
- Wide view has one evidence navigator, four evidence tabs, and one inspector.
- `Record decision` is the only decision entry.
- Mobile is triage-only; decision controls remain visible but disabled with an explanation.
- Reduced-motion affects animation, never assistive announcements.
- Recorded reviewer feedback is read-only; local annotations state that they do not affect attempts.
- Status uses text, icon shape, and color; focus states and contrast target WCAG AA.

## Truth boundary

Real in this repository:

- deterministic recorded scenarios and normalized data contracts;
- versioned policy evaluation;
- verdict precedence and passed-rule explanations;
- unified-diff parsing;
- SHA-256 manifest construction and tamper detection;
- attempt comparison;
- synchronous Markdown report generation;
- browser-only decisions, annotations, role presentation, and reset.

Simulated or illustrative:

- agent execution and isolation;
- environment cloning;
- credential brokering and redaction;
- source-control handoff;
- multi-user authentication, authorization, tenancy, and durable audit storage;
- cloud integration connections.
