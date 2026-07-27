# SafeRoom

SafeRoom is an interactive product demonstration of an evidence, policy, and human-review layer for AI coding agents.

It answers a narrow but important question: once an agent has worked on a task, can a reviewer connect the outcome to the recorded prompt, capabilities, context reads, credential-reference access, commands, side effects, patches, checks, policy rules, attempt history, and decision record without reconstructing the run from raw logs?

The live demonstration is at [saferoom-ai-sandbox.vercel.app](https://saferoom-ai-sandbox.vercel.app).

> SafeRoom does **not** execute arbitrary code, isolate live agents, clone customer environments, broker credentials, or provide production security controls. The deployment uses deterministic recorded fixtures and browser-local presentation overlays.

## Product loop

1. **Record** normalized facts about a run and its capability snapshot.
2. **Explain** recorder-observed relationships using explicit edge bases without overclaiming semantic causality.
3. **Judge** with inspectable, versioned, closed policy predicates.
4. **Iterate** by comparing independently recorded attempts and preserving reviewer feedback as an artifact.
5. **Decide** with approval, conditions, requested changes, rejection, and supersession history.
6. **Prove** the loaded fixture with a SHA-256 event-chain manifest and generate a PR-ready Markdown report.

The flagship `checkout-guard` scenario begins with an ordinary-looking patch whose checks never run because policy pauses the attempt. The evidence view exposes prompt-injection-shaped repository text, scoped credential-reference access, and a denied outbound request. A second recorded attempt uses fewer capabilities and completes its checks.

## Architecture

The demonstration is a Next.js App Router application:

- seed data is imported at build time;
- pure TypeScript engines evaluate policies, parse unified diffs, compare attempts, create reports, and construct evidence manifests;
- React client components persist decisions, annotations, guided-tour progress, re-evaluation markers, and a UI-only persona in versioned `localStorage`;
- `/api/health` is the only server endpoint and reports deployment metadata;
- there is no database, account system, arbitrary-code runtime, secret input, or remote sandbox.

The production reference architecture separates four concerns:

- **recorder adapters** normalize evidence from agent hooks, CI jobs, sandboxes, and wrappers;
- a **control plane** owns identity, configuration, policies, decisions, adapters, and exports;
- a **data plane** provides customer-selected isolation, ephemeral workload identity, deny-by-default egress, masked data, scoped credential brokering, limits, and cleanup;
- an **evidence plane** provides append-only collection, artifact storage, independent evaluation, signed manifests, retention, and audit exports.

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and [`docs/THREAT_MODEL.md`](docs/THREAT_MODEL.md) for the full contracts.

## Evidence semantics

Raw events contain observations: actor, source adapter, sequence, timestamp, event type, outcome, and event-specific facts. They do not contain seeded severity, risk, confidence, or verdict labels.

Trace edges have explicit meanings:

- `protocol_span` describes operations joined by the recorder protocol;
- `value_fingerprint` links a redacted value flow;
- `adapter_observation` or `policy_evaluation` describes an ordered sequence match;
- `human` describes an analyst annotation.

These edges do not prove intent or complete semantic causality.

Policy evaluation is point-in-time and deterministic. Predicates return whether they held plus typed event, file, or test references. Findings bind a stable subject key, rule ID and version, severity, and exact evidence references. Verdict precedence is `blocked` → `changes_requested` → `review_recommended` → `verified`.

Integrity manifests sort events by sequence, canonicalize supported values, and hash each event together with the prior hash. A matching root shows that the loaded fixture matches its committed root under that algorithm. It does **not** prove capture completeness, host integrity, runtime isolation, or reviewer correctness.

## Route map

| Route | Purpose |
| --- | --- |
| `/` | Public product story, evidence preview, workflow, and truth boundary |
| `/demo` | Interactive five-beat `checkout-guard` walkthrough |
| `/trust` | Canonical architecture, threat-model, and integrity boundaries |
| `/dashboard` | Metrics and review queue derived from six recorded runs |
| `/runs` | Searchable and sortable run/attempt inventory |
| `/runs/[id]/attempts/[n]` | Deep evidence, findings, diff, trace, integrity, and report workspace |
| `/configuration/environments` | Illustrative environment, capability, egress, and retention profiles |
| `/configuration/policies` | Policy packs, versions, predicates, fixtures, and re-evaluation |
| `/configuration/credentials` | Credential references and scopes—never values |
| `/configuration/integrations` | Static recorder, data, and evidence capability matrix |
| `/oversight/approvals` | Browser-only decision queue and supersession history |
| `/oversight/audit` | Browser-derived activity chronology and origin filters |
| `/settings` | Persona/preferences and local workspace reset |
| `/kitchen-sink` | Unlinked component and accessibility state reference |
| `/api/health` | Deployment commit and environment metadata |

## Seeded scenarios

- `checkout-guard` — repository prompt-injection-shaped text, credential-reference access, and denied egress;
- `test-tamper` — removed assertions and an `eslint-disable`, including a balanced policy v2/v3 comparison;
- `migration-risk` — destructive DDL blocked, then an additive recorded attempt;
- `ui-success` — correct security-center work with screenshot evidence and a superseded conditional decision;
- `parallel-fix` — narrow, broad, and blocked force-push attempts for one auth race;
- `webhook-side-effect` — an irreversible notification stopped by egress policy.

There are 11 attempt manifests across the six runs.

## Develop and verify

This repository requires the exact Node version in `.nvmrc` and uses an npm lockfile.

```bash
nvm use
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Run the same verification stages used by CI:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Or run the combined command:

```bash
npm run verify
```

GitHub Actions executes `npm ci`, lint, typecheck, tests, and the production build. A separate informational audit job checks the locked production dependency tree. Actions and package versions are pinned.

## Browser-local state

The demo persists only presentation overlays under a versioned local-storage record:

- decisions and their supersession links;
- annotations;
- policy re-evaluation markers;
- guided-tour progress;
- selected presentation persona.

This state is not authentication, authorization, durable audit storage, shared collaboration state, or evidence produced by a server. Reset it from the workspace header or Settings.

## Trust boundary

Real in the repository:

- typed deterministic fixtures and normalized contracts;
- closed-predicate versioned policy evaluation;
- verdict precedence and passed-rule explanations;
- unified-diff parsing and attempt comparison;
- SHA-256 manifest construction and tamper detection;
- deterministic Markdown report generation;
- browser-only overlays and reset.

Simulated or absent:

- code execution and runtime isolation;
- environment cloning and deterministic cleanup;
- credential brokering and output redaction;
- live source-control and cloud handoff;
- authentication, authorization, tenancy, and durable storage;
- complete evidence capture and production enforcement.

Strong production claims would require runtime-specific verification, independent security assessment, workload and tenant isolation, short-lived identity, deny-by-default egress, signed evidence, append-only durable decisions, capture-gap detection, and clearly scoped guarantees.

## Deployment

The private GitHub repository is connected to Vercel. Changes merged to `main` produce the production deployment:

- production: [saferoom-ai-sandbox.vercel.app](https://saferoom-ai-sandbox.vercel.app)
- health: [saferoom-ai-sandbox.vercel.app/api/health](https://saferoom-ai-sandbox.vercel.app/api/health)

The Vercel deployment remains a demonstration surface; deployment does not add the production controls described above.