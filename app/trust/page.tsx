import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleAlert,
  Database,
  Fingerprint,
  Gauge,
  Layers3,
  LockKeyhole,
} from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/public/public-shell";

export const metadata: Metadata = {
  title: "Trust boundary",
  description: "What the SafeRoom interactive demonstration proves, simulates, and would require in production.",
};

const real = [
  "Typed, normalized recorded fixtures imported at build time",
  "Deterministic, versioned closed-predicate policy evaluation",
  "Unified-diff parsing, attempt comparison, and Markdown report generation",
  "SHA-256 canonical event-chain construction and tamper demonstration",
  "Versioned browser-local decisions, annotations, persona, and tour progress",
];

const simulated = [
  "Agent execution, code isolation, environment cloning, and cleanup",
  "Credential brokering, value redaction, and workload identity",
  "Live source-control, cloud, sandbox, SIEM, and ticket integrations",
  "Authentication, authorization, tenancy, reviewer assignment, and durable audit storage",
  "Capture completeness, host integrity, and production policy enforcement",
];

const productionPlanes = [
  {
    title: "Recorder adapters",
    body: "Agent hooks, CI jobs, cloud sandboxes, and local wrappers normalize calls and side effects with adapter identity, sequence numbers, spans, and redacted fingerprints.",
    Icon: Gauge,
  },
  {
    title: "Control plane",
    body: "Organization identity, repositories, policies, reviewers, decisions, adapter registration, workload identity, and export APIs.",
    Icon: Layers3,
  },
  {
    title: "Data plane",
    body: "Customer-selected isolated workers, short-lived identity, deny-by-default egress, scoped credential broker, masked data, limits, and deterministic cleanup.",
    Icon: LockKeyhole,
  },
  {
    title: "Evidence plane",
    body: "Append-only collection, object storage, independent evaluators, signed manifests, retention controls, and exports to audit systems.",
    Icon: Database,
  },
] as const;

export default function TrustPage() {
  return (
    <>
      <PublicHeader current="trust" />
      <main id="main-content">
        <section className="border-b border-[var(--border)] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          <div className="mx-auto w-full max-w-[1240px]">
            <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl text-sm font-black text-[var(--interactive)]">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to overview
            </Link>
            <div className="mt-7 max-w-4xl">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent)]">Canonical truth boundary</p>
              <h1 className="mt-4 text-5xl font-black tracking-[-0.065em] sm:text-7xl">
                Know exactly what this demonstration proves.
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-[var(--ink-muted)]">
                SafeRoom demonstrates a review contract over recorded data. It is not a live security
                boundary, sandbox service, credential broker, or complete audit system.
              </p>
            </div>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          <div className="mx-auto grid w-full max-w-[1240px] gap-5 lg:grid-cols-2">
            <article className="rounded-[1.75rem] border border-[#9fd6bd] bg-[#f1fbf6] p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-[var(--verified-fill)] text-[var(--verified-ink)]">
                  <Check className="size-5" aria-hidden="true" />
                </span>
                <h2 className="text-2xl font-black tracking-[-0.04em]">Real in this repository</h2>
              </div>
              <ul className="mt-7 grid gap-4">
                {real.map((item) => (
                  <li key={item} className="flex gap-3 text-sm font-bold leading-6">
                    <Check className="mt-1 size-4 shrink-0 text-[var(--verified-ink)]" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
            <article className="rounded-[1.75rem] border border-[#e7c77f] bg-[#fff9e7] p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-[var(--review-fill)] text-[var(--review-ink)]">
                  <CircleAlert className="size-5" aria-hidden="true" />
                </span>
                <h2 className="text-2xl font-black tracking-[-0.04em]">Simulated or absent</h2>
              </div>
              <ul className="mt-7 grid gap-4">
                {simulated.map((item) => (
                  <li key={item} className="flex gap-3 text-sm font-bold leading-6">
                    <CircleAlert className="mt-1 size-4 shrink-0 text-[var(--review-ink)]" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <section className="bg-[var(--rail)] px-5 py-20 text-[#e9f4ef] sm:px-8 lg:px-12 lg:py-28">
          <div className="mx-auto w-full max-w-[1240px]">
            <div className="max-w-4xl">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#74c9a2]">Reference architecture</p>
              <h2 className="mt-4 text-4xl font-black tracking-[-0.055em] text-white sm:text-6xl">
                Production requires independent planes and real enforcement.
              </h2>
              <p className="mt-6 text-lg leading-8 text-[#bad0c8]">
                The durable product is the evidence contract and review surface. Execution can live in
                customer-selected sandboxes, dedicated ephemeral workers, or existing CI systems.
              </p>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-2">
              {productionPlanes.map(({ title, body, Icon }) => (
                <article key={title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                  <Icon className="size-6 text-[#8ce0bc]" aria-hidden="true" />
                  <h3 className="mt-6 text-xl font-black text-white">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[#bad0c8]">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <div className="mx-auto grid w-full max-w-[1240px] gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <Fingerprint className="size-9 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="mt-6 text-4xl font-black tracking-[-0.055em]">Integrity semantics</h2>
              <p className="mt-5 leading-7 text-[var(--ink-muted)]">
                Each fixture sorts events by sequence, canonicalizes their supported values, and hashes
                every event with the previous hash. The resulting root is checked against a value
                committed with the dataset.
              </p>
            </div>
            <div className="grid gap-4">
              <article className="rounded-2xl border border-[var(--border)] bg-white p-6">
                <p className="text-xs font-black uppercase tracking-[0.16em] text-[var(--verified-ink)]">A matching root demonstrates</p>
                <p className="mt-3 font-bold leading-7">
                  The currently loaded normalized event fixture matches the repository&apos;s expected
                  root under this canonicalization and SHA-256 algorithm.
                </p>
              </article>
              <article className="rounded-2xl border border-[var(--border)] bg-white p-6">
                <p className="text-xs font-black uppercase tracking-[0.16em] text-[var(--blocked-ink)]">It does not demonstrate</p>
                <p className="mt-3 font-bold leading-7">
                  That collection was complete, the original host was uncompromised, an allowed action
                  was safe, runtime isolation held, or a reviewer made the correct decision.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="border-y border-[var(--border)] bg-white px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
          <div className="mx-auto grid w-full max-w-[1240px] gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <CircleAlert className="size-9 text-[var(--review-ink)]" aria-hidden="true" />
              <p className="mt-6 text-xs font-black uppercase tracking-[0.18em] text-[var(--review-ink)]">
                Browser delivery hardening
              </p>
              <h2 className="mt-4 text-4xl font-black tracking-[-0.055em]">
                Pragmatic demo headers, not a production CSP.
              </h2>
            </div>
            <div className="grid gap-4">
              <article className="rounded-2xl border border-[#e7c77f] bg-[#fff9e7] p-6">
                <h3 className="font-black">Current Content Security Policy</h3>
                <p className="mt-3 text-sm leading-6 text-[var(--ink-muted)]">
                  This deployment&apos;s CSP permits <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">&apos;unsafe-inline&apos;</code>{" "}
                  for scripts and styles to support the current Next.js static delivery. That is a
                  pragmatic compatibility tradeoff for this demonstration, not production browser
                  hardening. A production deployment should remove those allowances and use
                  request-scoped nonces or audited hashes.
                </p>
              </article>
              <article className="rounded-2xl border border-[var(--border)] bg-[var(--canvas)] p-6">
                <h3 className="font-black">Current HSTS scope</h3>
                <p className="mt-3 text-sm leading-6 text-[var(--ink-muted)]">
                  The app sets <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs">max-age=86400</code>,
                  a 24-hour policy for supporting HTTPS user agents. It does not assert
                  <code className="mx-1 rounded bg-white px-1.5 py-0.5 font-mono text-xs">includeSubDomains</code>
                  or preload. Those broader host and domain guarantees are outside this
                  repository&apos;s control.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
          <div className="mx-auto w-full max-w-[1240px]">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent)]">Threat model in brief</p>
            <h2 className="mt-4 text-4xl font-black tracking-[-0.055em]">Assume agents, tools, content, and evidence sources can fail.</h2>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {[
                ["Protect", "Source, credentials, customer data, repositories, artifacts, deployment systems, and the integrity of evaluations and decisions."],
                ["Control", "Least privilege, ephemeral identity, deny-by-default egress, masked data, gap alerts, independent evaluation, signed manifests, and append-only decisions."],
                ["Retain doubt", "Compromised hosts can falsify adapters, side channels can bypass tools, allowed actions can still harm, and reviewers can still be wrong."],
              ].map(([title, body]) => (
                <article key={title} className="rounded-2xl border border-[var(--border)] bg-[var(--canvas)] p-6">
                  <h3 className="font-black">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[var(--ink-muted)]">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 lg:px-12">
          <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-6 rounded-[1.75rem] bg-[#d9f4e7] p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-3xl font-black tracking-[-0.045em]">Inspect the boundaries in context.</h2>
              <p className="mt-3 max-w-2xl leading-7 text-[#355d4b]">
                The guided demo shows how task scope, evidence, policy findings, attempts, decisions,
                and integrity fit together.
              </p>
            </div>
            <Link href="/demo" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--ink)] px-5 py-3 font-black text-white">
              Start the walkthrough
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <PublicFooter />
    </>
  );
}
