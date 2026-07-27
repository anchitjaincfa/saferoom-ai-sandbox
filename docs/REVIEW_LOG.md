# SafeRoom review log

SafeRoom is developed remotely through GitHub. Claude reviews every gated milestone against a preregistered rubric. Findings are fixed, rejected with evidence, or deferred to a numbered issue.

## Planning debates

| Round | Focus | Gate | Material outcome |
| --- | --- | --- | --- |
| 1 | Product and scope | Fail, revised | Reframed from sandbox infrastructure to a cross-agent evidence and judgment layer; deepened iteration and provenance. |
| 2 | Architecture and truth boundary | Fail, revised | Removed seeded risk labels and numeric scoring; froze deterministic policy, trace, storage, and hash contracts. |
| 3 | UX and accessibility | Fail, revised | Removed implied feedback causality, made mobile triage-only, and simplified the flagship review workspace. |
| 4 | Remote execution | Fail, revised | Added lockfile bootstrap, contract freeze, rendered preview evidence, file ownership, and remote-only CI/deploy gates. |

## Phase 1a scaffold review

Reviewer gate: **Fail, corrections applied; re-review pending.**

| Severity | Finding | Disposition |
| --- | --- | --- |
| Blocker | Bot-generated lockfile commits did not trigger CI. | Fixed: bootstrap workflow now dispatches CI after the lockfile commit. |
| Blocker | Latest lockfile had not been validated by `npm ci`. | Fixed by CI dispatch in the bootstrap workflow; current HEAD must be green before contract work. |
| High | Transitive security overrides were called inert. | Reopened after contract review showed the nested PostCSS override was not applied. Fixed with a global PostCSS 8.5.23 override; Sharp remains 0.35.3. The lockfile and audit must prove the result before branch freeze. |
| High | Scaffold test asserted its own literal. | Fixed: test now imports and verifies the real health route. |
| High | Reviewer requested nonce-based CSP. | Rejected for this static Next.js demo: App Router flight data requires inline bootstrap scripts unless all pages become dynamic. `/trust` will disclose the pragmatic demo CSP; `dangerouslySetInnerHTML` remains forbidden. |
| Medium | HSTS preload/includeSubDomains overclaimed control on a Vercel subdomain. | Fixed: demo uses a one-day max-age without preload/subdomain assertions. |
| Medium | Node floated by major. | Fixed: Node is pinned to 22.23.1 in both `.nvmrc` and package engines. |
| Medium | Playwright and Lucide were not yet used. | Deferred within the same milestone: both are frozen dependencies for the rendered feature branches; no new dependency event is permitted later. |
| Medium | Vitest skipped TSX and declared unused coverage. | Fixed: test glob includes TSX; decorative coverage config removed. |
| Low | Health identity was incomplete. | Fixed: commit, environment, region, and dynamic timestamp are returned. |
| Low | Actions used mutable tags and implicit permissions. | Fixed: actions are commit-SHA pinned; CI permissions are read-only. |

## Phase 1b contract review

Reviewer gate: **Fail, corrections applied; remote CI and audit green in run 30249178083.**

| Severity | Finding | Disposition |
| --- | --- | --- |
| Blocker | Evidence references mixed event, file, and test IDs. | Fixed: typed `EvidenceRef` scopes every reference; invariants resolve all refs against the correct collection. |
| Blocker | Attempt-scoped IDs made finding identity unstable. | Fixed: finding keys combine rule ID with an attempt-invariant normalized subject; comparison test proves shared findings. |
| Blocker | Manifest expected roots self-certified. | Fixed: all 11 attempt roots were computed in remote CI, committed, and verified against rebuilt manifests. |
| Blocker | Appended/truncated evidence escaped tamper detection. | Fixed: comparison covers maximum chain length and tests mutation, append, truncate, and sequence changes. |
| High | File totals and hunk headers contradicted patches. | Fixed: counts derive from patch lines; headers were corrected; invariants compare every parsed patch to totals. |
| High | Event chronology ignored attempt start times. | Fixed: deterministic timestamps derive from attempt start and sequence; bounds and monotonicity are tested. |
| High | Raw event copy contained authored judgment labels. | Fixed: copy is observational; a cross-seed invariant rejects judgmental terms. |
| High | Ordering was mislabeled as invocation. | Fixed: ordering-only edges are `sequence_match`; `invoked` requires a protocol-span basis by type. |
| High | Canonical sorting depended on locale. | Fixed: code-unit ordering and mixed-case/non-ASCII vectors are pinned. |
| Medium | Run decision IDs duplicated decision state. | Fixed: removed from `Run`; `decisionsForRun` merges seeded records with browser overlays. |
| Medium | Predicate truth was conflated with evidence presence. | Fixed: predicates return independent `held`, typed references, and stable subjects. |
| Low | Report escaping and rollback language were incomplete. | Fixed: all interpolated text is normalized/escaped and rollback is explicitly a recommendation the demo cannot execute. |
