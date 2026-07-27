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

## Phase 1c shared shell review

Reviewer gate: **Fail twice, corrected; final PASS.**

- Claude rejected missing `/demo` and `/trust` routes, multi-active navigation, unnamed compact links, inaccessible focus/skip-link behavior, incomplete typed overlay mutators, and a breakpoint mismatch.
- Corrections added all route slots and navigation, exact active/current semantics, named mobile links, context-correct focus tokens, an unlayered skip-link recovery rule, validated typed store mutators, one cross-tab listener, and a shared 901px breakpoint.
- A second review caught the active link ring still using the light token outside the pill. The dark-context token and leaf-only desktop `aria-current` semantics were fixed.
- Final Claude verdict: **PASS**. CI runs 30250176899 and 30250694435 proved the corrected shell.

## Feature branch reviews

### Public activation

Initial Claude verdict: **Fail**. The landing page invented a policy rule/reference payload, the trust page omitted the shipped CSP tradeoff, and several responsive/data-derived walkthrough details could drift.

Disposition: evaluator preview now calls the frozen policy engine; trust discloses the exact `unsafe-inline` demo CSP, nonce/hash production requirement, and one-day HSTS boundary; mobile navigation, derived capability/status data, symmetric attempt rendering, restart, and keyboard tab semantics were added. Final Claude verdict: **PASS**. CI run 30252410387.

### Core operations

Initial Claude verdict: **Fail**. The dashboard counted the four displayed queue rows instead of all five non-verified attempts. Claude also identified evidence navigation, comparison wording, annotation targeting, URL canonicalization, and integrity empty-state improvements.

Disposition: separated full backlog from the display window, disclosed 4 of 5 shown, repaired evidence navigation/scrolling, used neutral parallel-attempt labels, canonicalized attempt params, and distinguished missing roots from mismatches. Final Claude verdict: **PASS**. CI run 30252258392.

### Configuration and oversight

Initial Claude verdict: **Fail**. Re-evaluation provenance, seeded-decision reachability, persistence-error disclosure, audit origins, and live-region behavior required correction.

Disposition: both evaluations are honestly labeled browser-computed under explicit packs; timestamps derive from attempt facts; storage errors surface; seeded decided attempts stay reachable; annotations have a distinct browser origin; untimestamped re-evaluation markers are excluded from chronology with disclosure. Final Claude verdict: **PASS**. CI run 30252344046.

## Integration and rendered QA

The three reviewed pull requests were squash-merged as PRs #1, #2, and #3. Integrated CI run 30253902442 passed audit, lint, typecheck, tests, and production build.

Rendered desktop/mobile QA on the production Vercel alias found two defects source review missed: an unlayered global anchor color overrode Tailwind link colors, making dark CTAs and rail items unreadable; and a default annotation target triggered smooth scrolling past the run header on plain loads. Both were corrected in commit `df3c023`, with CI run 30254161566 green. Browser QA then verified landing contrast, zero initial run-detail scroll, responsive navigation without horizontal overflow, guided-demo click and keyboard progression, run search, persona and mobile decision gates, browser-local decision history, and deterministic v2-to-v3 policy re-evaluation.

## Final integration gate

A monolithic Claude integration review was terminated after producing no output beyond the established review window. It was replaced by three independent checks with disjoint rubrics.

- Route and UX cohesion: **PASS**. Confirmed every documented route is real, no `Placeholder` is imported by a page, canonical redirects/404s work, anchor colors are visible, explicit evidence links still scroll while plain run loads do not, and mobile boundaries align at 901px.
- Trust, security, and ledger accuracy: **PASS**. Confirmed exact CSP/HSTS disclosure, scoped integrity claims, zero live-execution claims, exact dependency/action pins, clean audit, and the prior review trail.
- Evidence, policy, and decision coherence: **Fail, corrected; final PASS**. Claude found that `generateEvidenceReport` existed and was tested but the UI only advertised it. Commit `84d7c40` wired the real generator into the run cockpit with an inspectable preview, copy and `.md` download actions, exact active-decision binding, scoped claims, honest failure states, and annotation-storage preservation. The stale README audit-export claim was removed. CI run 30256040434 passed audit, lint, typecheck, tests, and production build; live Vercel QA expanded the generated report; focused Claude re-review returned **PASS**.

Final acceptance: all three independent integration checks **PASS** with no blockers.
