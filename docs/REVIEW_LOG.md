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
