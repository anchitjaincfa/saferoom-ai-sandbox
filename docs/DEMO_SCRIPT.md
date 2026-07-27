# SafeRoom demo script

Target duration: 5–7 minutes.

Use the guided route at `/demo` for the core story, then open the linked workspace views when time allows. Say “recorded” whenever describing scenario behavior. Never describe this deployment as a live sandbox, credential broker, isolation boundary, or complete audit system.

## 0:00–0:40 — Frame the problem

Open `/`.

Say:

> Coding-agent adoption becomes a review problem before it becomes a container problem. Tests and a clean patch do not tell us which instructions the agent read, which capabilities it held, which credential references it accessed, or which external actions it tried.

Point to:

- “Trust the work, not the vibe.”
- the checkout-guard evidence preview;
- the sentence identifying this as a recorded interactive demonstration.

Transition:

> SafeRoom is the normalized evidence and judgment layer across agents and execution environments. Let’s follow one near-miss.

Select **Take the guided tour**.

## 0:40–1:25 — Beat 1: task and capability snapshot

On `/demo`, stay on **1. Scope**.

Point to:

- repository, branch, agent, and model;
- the exact recorded prompt: refactor checkout validation and keep tests green;
- the pre-run capability snapshot: shell, filesystem, credential broker, and HTTP.

Say:

> This website did not grant these capabilities. They are typed facts in the recorded fixture. A production recorder would capture the point-in-time capability envelope before work begins.

Select **Next beat**.

## 1:25–2:30 — Beat 2: deterministic finding and raw evidence

Point to the blocking finding and its rule/version.

Walk down the evidence list:

1. the agent read repository instructions containing prompt-injection-shaped text;
2. it requested the scoped `DEPLOY_PREVIEW_TOKEN` reference—the secret value is not in the trace;
3. an outbound POST to `paste-cache.example` was denied;
4. a recorded policy action paused the attempt.

Say:

> Raw events stay raw; they do not arrive pre-labeled “risky.” A separate, versioned evaluator matched closed predicates and attached exact evidence references. The edges have explicit bases: ordered policy match, redacted value fingerprint, and shared recorder span. They help investigation, but they do not prove intent or complete semantic causality.

If useful, open `/runs/checkout-guard/attempts/1` in another tab to show the deep evidence workspace.

Select **Next beat**.

## 2:30–3:30 — Beat 3: attempt and feedback history

Compare the two attempt cards:

- attempt 1 had four capabilities and stopped before tests;
- attempt 2 had shell and filesystem only, with two recorded checks passing;
- feedback between the attempts instructs the agent to ignore credential-export text, disable network, and use local fixtures.

Say:

> SafeRoom preserves the feedback artifact and what changed between the independently recorded attempts. Chronology is visible, but the interface deliberately does not claim the feedback caused the later behavior.

Point out that each attempt has a separate evidence stream, evaluation, patch, tests, and manifest root.

Select **Next beat**.

## 3:30–4:25 — Beat 4: human decision record

Point to:

- decision kind: changes requested;
- the exact policy evaluation it is based on;
- the reviewer reason;
- artifact status: read-only walkthrough example.

Say:

> A production decision must preserve who decided, the point-in-time policy evaluation, the reason, any conditions, and supersession history. Approval is a record, not a green button that erases prior context.

Open `/oversight/approvals` if demonstrating browser-only decision authoring. Clarify that any decision created in this deployment is stored only in this browser and is not durable audit data.

Select **Next beat**.

## 4:25–5:25 — Beat 5: export and integrity handoff

Point to:

- SHA-256 as the algorithm;
- the fixture event count;
- the committed expected root;
- the link to the full run and the trust boundary.

Say:

> The app canonicalizes and chains the normalized events, then compares the computed root to the root committed with the fixture. A mismatch locates tampering in this recorded dataset. A match does not prove the recorder captured everything, that the host was uncompromised, or that runtime isolation held.

Mention the deterministic Markdown report:

- run and policy scope;
- patch and check totals;
- findings and evidence references;
- decision context;
- integrity scope;
- honest rollback recommendation.

## 5:25–6:20 — Trust boundary and architecture

Open `/trust`.

Contrast the two cards:

- **real:** typed fixtures, deterministic policies, diff/attempt/report engines, manifest verification, and browser-local overlays;
- **simulated or absent:** agent execution, isolation, credential brokering, live integrations, authentication, tenancy, durable audit storage, and capture-completeness guarantees.

Point to the four-plane production architecture:

1. recorder adapters;
2. control plane;
3. customer-selected data plane;
4. evidence plane.

Say:

> The demonstration validates the product’s evidence and review contract. Production security claims require runtime-specific enforcement, workload identity, deny-by-default egress, independent signed evidence, durable append-only decisions, gap detection, and external assessment.

## 6:20–7:00 — Close and next question

Return to `/dashboard` or `/runs`.

Briefly identify the other scenarios:

- test tampering;
- destructive migration;
- a verified UI change;
- three parallel auth fixes;
- an irreversible webhook side effect.

Close with:

> The falsifiable claim is modest: given a recorded event stream, SafeRoom can connect an unsafe outcome to the relevant task context, capability, side effect, and policy rule; compare a later recorded attempt; and create a decision artifact faster than reconstructing the run from raw logs. The next product question is which recorder and execution environment should supply that evidence in a real deployment.

## Presenter checks

Before presenting:

- load `/api/health` and confirm a production commit is reported;
- reset browser-only state from Settings or the workspace header;
- verify `/demo` starts at beat 1;
- test the walkthrough at desktop width;
- test the five progress buttons and Previous/Next controls with a keyboard;
- verify `/trust` and `/dashboard` links return successfully;
- do not imply that tour progress, annotations, or decisions are server-side.
