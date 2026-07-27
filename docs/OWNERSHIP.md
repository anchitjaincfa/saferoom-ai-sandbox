# Remote branch ownership

The repository is authored through GitHub's Git Data API. No local checkout or local dependency installation is used.

## Frozen foundation

After the foundation commit passes CI and Claude contract review, feature branches must not edit:

- `package.json`, `package-lock.json`, `.nvmrc`, root config, or workflows
- `lib/domain.ts`, `lib/seed.ts`, policy/diff/integrity/report/comparison engines, or their tests
- `lib/demo-store.ts`, `lib/routes.ts`
- `components/app-shell.tsx`, `components/run-detail-context.tsx`, `components/ui.tsx`
- `components/placeholder.tsx`, `app/api/health/route.ts`
- `app/layout.tsx`, `app/globals.css`, `app/(workspace)/layout.tsx`
- `lib/compare.ts`
- `docs/ARCHITECTURE.md`, `docs/OWNERSHIP.md`, `docs/POLICY_ENGINE.md`, `docs/PRODUCT_PLAN.md`, `docs/REVIEW_LOG.md`, `docs/THREAT_MODEL.md`

## Feature branches

### `feature/public-activation`

Owns:

- `app/page.tsx`
- `app/demo/**`
- `app/trust/**`
- public-only components under `components/public/**`
- `README.md`, `docs/DEMO_SCRIPT.md`

### `feature/core-operations`

Owns:

- `app/(workspace)/dashboard/**`
- `app/(workspace)/runs/**`
- review components under `components/run/**`, except decision-record authoring

### `feature/config-oversight`

Owns:

- `app/(workspace)/configuration/**`
- `app/(workspace)/oversight/**`
- `app/(workspace)/settings/**`
- `app/(workspace)/kitchen-sink/**`
- `components/control/**`, `components/oversight/**`
- decision-record authoring UI

No barrel files are allowed. Cross-workstream imports must target frozen modules or a path already owned by the importing branch.

All browser-overlay writes from every feature branch must use the typed mutators in the frozen
`lib/demo-store.ts`. Feature branches may not replace the shared state or write the storage key
directly. `feature/config-oversight` owns decision-authoring UI, not all state mutations.
