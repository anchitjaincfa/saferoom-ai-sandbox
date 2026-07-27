# Threat model

## Protected assets

- source code and proprietary context;
- production and preview credentials;
- customer and test data;
- repositories, branches, artifacts, and deployment systems;
- the integrity of policy evaluations and reviewer decisions.

## Threat actors and failure modes

- a hallucinating or over-broad coding agent;
- prompt injection-shaped text in repositories, issues, dependencies, or web content;
- compromised packages or tools;
- malicious contributors or insiders;
- credential theft or accidental disclosure;
- cross-tenant access;
- stale environments and uncollected workers;
- reviewer fatigue or approval abuse;
- missing or malicious evidence sources.

## Proposed production controls

- workload and tenant isolation;
- least-privilege capabilities and ephemeral identity;
- deny-by-default egress with destination rules;
- short-lived credential brokering and output redaction;
- synthetic or masked data;
- snapshot-before-write and deterministic cleanup;
- sequence-numbered evidence batches and gap alerts;
- independent policy evaluation;
- signed manifests and append-only decision records;
- two-person approval for explicitly critical policy packs.

## Residual risks

No control guarantees complete evidence or perfect reviewer decisions. A compromised host can falsify adapter output. Side channels can bypass high-level tooling. An allowed external action may still be harmful. Strong production claims require runtime-specific verification, independent security assessment, and clearly scoped guarantees.
