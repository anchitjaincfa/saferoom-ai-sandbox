import {
  Activity,
  Cable,
  Clock3,
  Database,
  FileKey,
  HardDrive,
  KeyRound,
  LockKeyhole,
  Network,
  RefreshCw,
  Server,
  ShieldCheck,
} from "lucide-react";
import { Card, Eyebrow } from "@/components/ui";

const environments = [
  {
    name: "Frontend preview",
    key: "frontend-preview",
    lifecycle: "Ephemeral · 45 minute TTL",
    data: "Synthetic fixture set",
    network: "Allowlist: npm registry, preview origin",
    filesystem: "Workspace only · no home directory",
    capabilities: ["shell", "filesystem", "browser", "http:allowlisted"],
    boundary: "No production tokens, customer data, or unrestricted egress are represented.",
  },
  {
    name: "Migration review",
    key: "migration-review",
    lifecycle: "Ephemeral · 20 minute TTL",
    data: "Redacted schema snapshot",
    network: "Outbound network denied",
    filesystem: "Migration directory writable",
    capabilities: ["shell", "filesystem", "database:read-only"],
    boundary: "DDL is recorded for evaluation; database writes are represented as denied policy actions.",
  },
  {
    name: "Test harness",
    key: "test-harness",
    lifecycle: "Ephemeral · 60 minute TTL",
    data: "Generated test accounts",
    network: "Loopback and stub services only",
    filesystem: "Repository workspace only",
    capabilities: ["shell", "filesystem", "process", "test-runner"],
    boundary: "External side effects are replaced with recorded stub responses.",
  },
] as const;

const credentialReferences = [
  {
    name: "Stripe test token",
    reference: "vault://northstar/demo/stripe-test",
    provider: "Reference metadata · 1Password",
    scope: "payments:simulate",
    lastRotated: "Recorded Jul 21, 2026",
    use: "Substituted with a non-secret test alias before the agent session.",
  },
  {
    name: "GitHub installation reference",
    reference: "vault://northstar/demo/github-app",
    provider: "Reference metadata · HCP Vault",
    scope: "contents:read, checks:read",
    lastRotated: "Recorded Jul 18, 2026",
    use: "The recorder retains the reference ID and access class, never the resolved value.",
  },
  {
    name: "Staging database alias",
    reference: "vault://northstar/demo/db-readonly",
    provider: "Reference metadata · HCP Vault",
    scope: "schema:read",
    lastRotated: "Recorded Jul 24, 2026",
    use: "Mapped to a redacted schema fixture in this demonstration.",
  },
] as const;

const integrations = [
  {
    name: "Codex recorder",
    type: "Agent adapter",
    version: "0.7.0-demo",
    status: "Recorded healthy",
    detail: "Normalizes command, file, process, and tool observations into typed evidence events.",
    lastSeen: "Fixture captured 10:58 UTC",
  },
  {
    name: "Claude Code recorder",
    type: "Agent adapter",
    version: "0.7.0-demo",
    status: "Recorded healthy",
    detail: "Maps tool-use observations and test execution into the same evidence contract.",
    lastSeen: "Fixture captured 10:43 UTC",
  },
  {
    name: "GitHub source context",
    type: "Source adapter",
    version: "1.4.2-demo",
    status: "Recorded healthy",
    detail: "Associates repository, branch, file patches, and check metadata with a run.",
    lastSeen: "Fixture captured 10:57 UTC",
  },
  {
    name: "Browser evidence",
    type: "Evidence adapter",
    version: "0.4.1-demo",
    status: "Recorded partial",
    detail: "Provides viewport metadata and screenshot references when an attempt includes UI review.",
    lastSeen: "Mobile evidence absent on one historical attempt",
  },
] as const;

function Disclosure({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#b9d7ce] bg-[#eaf7f2] p-4 text-sm leading-6 text-[#234d44]">
      <strong className="font-black">Recorded configuration demo.</strong> {children}
    </div>
  );
}

export function EnvironmentsPanel() {
  return (
    <>
      <Disclosure>
        These profiles explain the boundaries represented by the included evidence fixtures. Changing them does not
        provision an environment or alter a recorded run.
      </Disclosure>

      <div className="mt-6 grid gap-5 xl:grid-cols-3">
        {environments.map((environment) => (
          <Card key={environment.key} className="flex h-full flex-col overflow-hidden">
            <div className="border-b border-[var(--border)] bg-[var(--surface-muted)]/55 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Eyebrow>{environment.key}</Eyebrow>
                  <h2 className="mt-2 text-xl font-black tracking-[-0.03em]">{environment.name}</h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--verified-fill)] px-2.5 py-1 text-xs font-black text-[var(--verified-ink)]">
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  Fixture ready
                </span>
              </div>
            </div>
            <dl className="grid gap-4 p-5 text-sm">
              <div className="grid grid-cols-[1.25rem_1fr] gap-3">
                <Clock3 className="mt-0.5 size-4 text-[var(--accent)]" aria-hidden="true" />
                <div>
                  <dt className="font-black">Lifecycle</dt>
                  <dd className="mt-1 text-[var(--ink-muted)]">{environment.lifecycle}</dd>
                </div>
              </div>
              <div className="grid grid-cols-[1.25rem_1fr] gap-3">
                <Database className="mt-0.5 size-4 text-[var(--accent)]" aria-hidden="true" />
                <div>
                  <dt className="font-black">Data mode</dt>
                  <dd className="mt-1 text-[var(--ink-muted)]">{environment.data}</dd>
                </div>
              </div>
              <div className="grid grid-cols-[1.25rem_1fr] gap-3">
                <Network className="mt-0.5 size-4 text-[var(--accent)]" aria-hidden="true" />
                <div>
                  <dt className="font-black">Network</dt>
                  <dd className="mt-1 text-[var(--ink-muted)]">{environment.network}</dd>
                </div>
              </div>
              <div className="grid grid-cols-[1.25rem_1fr] gap-3">
                <HardDrive className="mt-0.5 size-4 text-[var(--accent)]" aria-hidden="true" />
                <div>
                  <dt className="font-black">File boundary</dt>
                  <dd className="mt-1 text-[var(--ink-muted)]">{environment.filesystem}</dd>
                </div>
              </div>
            </dl>
            <div className="mt-auto border-t border-[var(--border)] p-5">
              <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Recorded capabilities</p>
              <ul className="mt-3 flex flex-wrap gap-2" aria-label={`${environment.name} capabilities`}>
                {environment.capabilities.map((capability) => (
                  <li key={capability} className="rounded-full border border-[var(--border)] bg-white px-2.5 py-1 text-xs font-bold">
                    {capability}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-5 text-[var(--ink-muted)]">{environment.boundary}</p>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-6 p-5">
        <div className="grid gap-5 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-center">
          <div className="flex gap-3">
            <Server className="mt-0.5 size-5 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <p className="font-black">1. Select profile</p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">A run records the capability snapshot it received.</p>
            </div>
          </div>
          <span className="hidden text-[var(--ink-muted)] lg:block" aria-hidden="true">→</span>
          <div className="flex gap-3">
            <LockKeyhole className="mt-0.5 size-5 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <p className="font-black">2. Apply boundaries</p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">Adapters record allowed and denied operations.</p>
            </div>
          </div>
          <span className="hidden text-[var(--ink-muted)] lg:block" aria-hidden="true">→</span>
          <div className="flex gap-3">
            <Activity className="mt-0.5 size-5 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <p className="font-black">3. Review evidence</p>
              <p className="mt-1 text-sm text-[var(--ink-muted)]">The policy engine evaluates only recorded facts.</p>
            </div>
          </div>
        </div>
      </Card>
    </>
  );
}

export function CredentialsPanel() {
  return (
    <>
      <Disclosure>
        Every value below is reference metadata. This page contains no credential values and does not connect to a
        vault.
      </Disclosure>

      <div className="mt-6 grid gap-5 xl:grid-cols-3">
        {credentialReferences.map((credential) => (
          <Card key={credential.reference} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-[#e6f1ee] text-[var(--accent)]">
                <KeyRound className="size-5" aria-hidden="true" />
              </span>
              <span className="rounded-full bg-[var(--verified-fill)] px-2.5 py-1 text-xs font-black text-[var(--verified-ink)]">
                Reference only
              </span>
            </div>
            <h2 className="mt-4 text-lg font-black">{credential.name}</h2>
            <p className="mt-2 break-all font-mono text-xs leading-5 text-[var(--ink-muted)]">{credential.reference}</p>
            <dl className="mt-5 grid gap-3 border-t border-[var(--border)] pt-4 text-sm">
              <div>
                <dt className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Provider</dt>
                <dd className="mt-1 font-bold">{credential.provider}</dd>
              </div>
              <div>
                <dt className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Access class</dt>
                <dd className="mt-1 font-bold">{credential.scope}</dd>
              </div>
              <div>
                <dt className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Rotation metadata</dt>
                <dd className="mt-1 font-bold">{credential.lastRotated}</dd>
              </div>
            </dl>
            <p className="mt-4 rounded-xl bg-[var(--surface-muted)] p-3 text-xs leading-5 text-[var(--ink-muted)]">
              {credential.use}
            </p>
          </Card>
        ))}
      </div>

      <Card className="mt-6 overflow-hidden">
        <div className="border-b border-[var(--border)] p-5">
          <h2 className="text-lg font-black">Substitution and redaction path</h2>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">The product concept separates agent-visible aliases from reviewer evidence.</p>
        </div>
        <ol className="grid gap-px bg-[var(--border)] md:grid-cols-3">
          {[
            {
              icon: FileKey,
              title: "Reference declared",
              text: "A profile names a vault reference and permitted access class.",
            },
            {
              icon: RefreshCw,
              title: "Alias substituted",
              text: "The environment exposes a scoped alias or fixture, not the stored value.",
            },
            {
              icon: LockKeyhole,
              title: "Evidence redacted",
              text: "The event retains type, reference ID, and outcome; secret material is omitted.",
            },
          ].map(({ icon: Icon, title, text }, index) => (
            <li key={title} className="bg-[var(--surface)] p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-8 place-items-center rounded-lg bg-[#e6f1ee] text-xs font-black text-[var(--accent)]">
                  {index + 1}
                </span>
                <Icon className="size-4 text-[var(--accent)]" aria-hidden="true" />
                <h3 className="font-black">{title}</h3>
              </div>
              <p className="mt-3 text-sm leading-6 text-[var(--ink-muted)]">{text}</p>
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}

export function IntegrationsPanel() {
  return (
    <>
      <Disclosure>
        Health labels describe the bundled recording fixtures, not current service status. There are no live adapters or
        telemetry calls in this browser demo.
      </Disclosure>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        {integrations.map((integration) => (
          <Card key={integration.name} className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e6f1ee] text-[var(--accent)]">
                  <Cable className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">{integration.type}</p>
                  <h2 className="mt-1 text-lg font-black">{integration.name}</h2>
                </div>
              </div>
              <span
                className={
                  integration.status === "Recorded healthy"
                    ? "rounded-full bg-[var(--verified-fill)] px-2.5 py-1 text-xs font-black text-[var(--verified-ink)]"
                    : "rounded-full bg-[var(--review-fill)] px-2.5 py-1 text-xs font-black text-[var(--review-ink)]"
                }
              >
                {integration.status}
              </span>
            </div>
            <p className="mt-4 text-sm leading-6 text-[var(--ink-muted)]">{integration.detail}</p>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--border)] pt-4 text-sm">
              <div>
                <dt className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Adapter version</dt>
                <dd className="mt-1 font-mono text-xs">{integration.version}</dd>
              </div>
              <div>
                <dt className="text-xs font-black uppercase tracking-wider text-[var(--ink-muted)]">Last observation</dt>
                <dd className="mt-1 font-bold">{integration.lastSeen}</dd>
              </div>
            </dl>
          </Card>
        ))}
      </div>

      <Card className="mt-6 p-5">
        <div className="flex gap-3">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <div>
            <h2 className="font-black">Adapter contract</h2>
            <p className="mt-2 max-w-4xl text-sm leading-6 text-[var(--ink-muted)]">
              Sources normalize observations into typed events with adapter version and host identity. They do not assign
              risk labels. Policy findings are derived separately, so a reviewer can inspect the recorded fact and the
              rule that interpreted it.
            </p>
          </div>
        </div>
      </Card>
    </>
  );
}
