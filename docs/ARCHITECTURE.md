# Architecture

## Demonstration architecture

The Vercel deployment is a Next.js App Router application. Seed data is imported at build time. Pure TypeScript engines evaluate policies, parse diffs, compare attempts, create reports, and build SHA-256 manifests. Browser overlays persist decisions, annotations, guided progress, and the UI-only persona in versioned `localStorage`.

There is no database, account system, tenant boundary, arbitrary code execution, remote sandbox, or secret input. The only server endpoint is `/api/health`, which reports the deployment commit and environment.

## Production reference architecture

### Recorder adapters

Adapters for coding-agent hooks, CI jobs, cloud sandboxes, and local wrappers normalize tool calls and side effects. They attach adapter version, host identity, monotonic sequence numbers, operation spans, and redacted value fingerprints. Missing sequence batches are detectable; adapters do not claim complete capture.

### Control plane

- organization identity and policy;
- repository and environment configuration;
- versioned decisions and reviewer assignments;
- adapter registration and workload identity;
- evidence query and export APIs.

### Data plane

- customer-selected sandbox provider or dedicated ephemeral workers;
- per-run workload identity;
- deny-by-default outbound proxy;
- scoped short-lived credential broker;
- synthetic or masked data snapshots;
- resource/time limits and cleanup controller.

### Evidence plane

- append-only event collector;
- object storage for logs, patches, screenshots, and reports;
- versioned policy evaluator;
- KMS-signed evidence manifests;
- retention and legal-hold controls;
- export to source control, SIEM, and audit systems.

## Trust semantics

Trace edges describe recorder-observed structure, redacted value flow, policy sequence matches, or reviewer annotations. They do not prove that one event semantically caused another. Hash manifests demonstrate integrity of the recorded dataset against an expected root; they do not prove the recorder saw every action.
