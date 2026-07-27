import Link from "next/link";
import {
  ArrowRight,
  Braces,
  Check,
  ClipboardCheck,
  CodeXml,
  Fingerprint,
  GitCompareArrows,
  Network,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { EvidencePreview } from "@/components/public/evidence-preview";
import { PublicFooter, PublicHeader } from "@/components/public/public-shell";
import { evaluateAttempt } from "@/lib/policy";
import { getPolicyPack, getRun } from "@/lib/seed";

const workflow = [
  {
    number: "01",
    title: "Record facts",
    body: "Normalize prompts, capabilities, file activity, commands, tests, database actions, network requests, and screenshots into a typed event stream.",
    Icon: Braces,
  },
  {
    number: "02",
    title: "Evaluate policy",
    body: "Run explicit, versioned predicates against point-in-time evidence. Findings link back to exact event, file, or test references.",
    Icon: ShieldCheck,
  },
  {
    number: "03",
    title: "Compare attempts",
    body: "Review what changed across recorded attempts and preserve feedback as an artifact—without pretending chronology proves causality.",
    Icon: GitCompareArrows,
  },
  {
    number: "04",
    title: "Record a decision",
    body: "Bind approval, conditions, requested changes, or rejection to a policy evaluation, reviewer, reason, and supersession history.",
    Icon: ClipboardCheck,
  },
] as const;

const boundaries = [
  "Six deterministic, typed run fixtures",
  "Versioned closed-predicate policy engine",
  "Unified-diff parsing and attempt comparison",
  "SHA-256 event-chain integrity demonstration",
  "Browser-only decisions and annotations",
];

export default function Home() {
  const checkout = getRun("checkout-guard");
  if (!checkout) throw new Error("Missing checkout-guard fixture.");
  const attempt = checkout.attempts[0];
  const policyPack = getPolicyPack(checkout.policyPackId, checkout.policyVersion);
  const evaluation = evaluateAttempt(attempt, policyPack);
  const primaryFinding = evaluation.findings[0];
  if (!primaryFinding) throw new Error("Checkout-guard attempt 1 must have a policy finding.");

  return (
    <>
      <PublicHeader />
      <main id="main-content">
        <section className="relative overflow-hidden border-b border-[var(--border)]">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -top-32 right-[-12rem] size-[38rem] rounded-full bg-[#caeee0]/55 blur-3xl" />
            <div className="absolute bottom-[-16rem] left-[-15rem] size-[34rem] rounded-full bg-[#dfe8ff]/55 blur-3xl" />
          </div>
          <div className="relative mx-auto grid min-h-[760px] w-full max-w-[1440px] items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:px-12 lg:py-28">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#b8d9cd] bg-white/80 px-3 py-1.5 text-xs font-black uppercase tracking-[0.13em] text-[var(--accent)]">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Agent evidence &amp; human review
              </div>
              <h1 className="mt-7 max-w-3xl text-[clamp(3.6rem,7vw,7.4rem)] font-black leading-[0.88] tracking-[-0.075em]">
                Trust the work,
                <span className="block text-[var(--accent)]">not the vibe.</span>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-[var(--ink-muted)] sm:text-xl">
                SafeRoom turns recorded coding-agent activity into inspectable evidence, deterministic
                policy findings, attempt comparisons, and accountable human decisions.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/demo"
                  className="inline-flex min-h-13 items-center gap-2 rounded-xl bg-[var(--ink)] px-5 py-3 font-black text-white transition hover:bg-[var(--accent-strong)]"
                >
                  Take the guided tour
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-13 items-center rounded-xl border border-[var(--border)] bg-white px-5 py-3 font-black transition hover:bg-[var(--surface-muted)]"
                >
                  Explore all six runs
                </Link>
              </div>
              <p className="mt-5 max-w-lg text-xs leading-5 text-[var(--ink-muted)]">
                This deployed site is a recorded interactive product demonstration. It does not run
                agents, broker secrets, clone infrastructure, or provide runtime isolation.
              </p>
            </div>
            <EvidencePreview
              repository={checkout.repository}
              prompt={attempt.prompt}
              capabilities={attempt.capabilities}
              events={attempt.events}
            />
          </div>
        </section>

        <section className="border-b border-[var(--border)] bg-white" aria-label="Demonstration facts">
          <div className="mx-auto grid w-full max-w-[1440px] divide-y divide-[var(--border)] px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-8 lg:px-12">
            <div className="py-7 sm:pr-8">
              <p className="text-3xl font-black tracking-[-0.05em]">6</p>
              <p className="mt-1 text-sm font-bold text-[var(--ink-muted)]">Recorded scenarios</p>
            </div>
            <div className="py-7 sm:px-8">
              <p className="text-3xl font-black tracking-[-0.05em]">11</p>
              <p className="mt-1 text-sm font-bold text-[var(--ink-muted)]">Attempt manifests</p>
            </div>
            <div className="py-7 sm:pl-8">
              <p className="text-3xl font-black tracking-[-0.05em]">0</p>
              <p className="mt-1 text-sm font-bold text-[var(--ink-muted)]">Live secrets or sandboxes</p>
            </div>
          </div>
        </section>

        <section id="workflow" className="scroll-mt-24 px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
          <div className="mx-auto w-full max-w-[1440px]">
            <div className="max-w-3xl">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent)]">One legible control loop</p>
              <h2 className="mt-4 text-4xl font-black tracking-[-0.055em] sm:text-6xl">
                From opaque agent run to reviewable decision.
              </h2>
              <p className="mt-5 text-lg leading-8 text-[var(--ink-muted)]">
                SafeRoom is designed as the evidence and judgment layer across agents and execution
                environments—not as another proprietary container primitive.
              </p>
            </div>
            <ol className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {workflow.map(({ number, title, body, Icon }) => (
                <li key={title} className="group rounded-[1.5rem] border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:-translate-y-1 hover:shadow-[var(--shadow)]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[var(--ink-muted)]">{number}</span>
                    <span className="grid size-10 place-items-center rounded-xl bg-[var(--surface-muted)] text-[var(--accent)]">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-8 text-xl font-black tracking-[-0.03em]">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[var(--ink-muted)]">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="bg-[var(--rail)] px-5 py-24 text-[#e9f4ef] sm:px-8 lg:px-12 lg:py-32">
          <div className="mx-auto grid w-full max-w-[1440px] gap-14 lg:grid-cols-[0.82fr_1.18fr] lg:items-center">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#74c9a2]">Evidence with a vocabulary</p>
              <h2 className="mt-4 text-4xl font-black tracking-[-0.055em] text-white sm:text-6xl">
                Raw facts stay raw.
              </h2>
              <p className="mt-6 text-lg leading-8 text-[#bad0c8]">
                Recorded events do not arrive pre-labeled as risky. A separate evaluator checks closed
                predicates and creates findings with exact evidence references.
              </p>
              <div className="mt-8 grid gap-3">
                {[
                  ["Typed events", "Actor, source, sequence, timestamp, outcome, and event-specific fields."],
                  ["Explicit edges", "Protocol spans, redacted value fingerprints, sequence matches, or human annotations."],
                  ["Versioned judgment", "Rule version and policy pack are bound to every evaluation."],
                ].map(([title, body]) => (
                  <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="font-black text-white">{title}</p>
                    <p className="mt-1 text-sm leading-6 text-[#bad0c8]">{body}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#081a18] shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <span className="text-xs font-black uppercase tracking-[0.16em] text-[#8eaaa0]">Point-in-time evaluator</span>
                <span className="rounded-full bg-[#c9f0df] px-3 py-1 text-xs font-black text-[#0b2724]">
                  {policyPack.id} · v{policyPack.version}
                </span>
              </div>
              <div className="grid gap-4 p-5 sm:p-7">
                <div className="rounded-2xl border border-[#f29383]/35 bg-[#5d2724]/45 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-black text-white">{primaryFinding.title}</p>
                    <span className="rounded-full bg-[#f29383] px-2.5 py-1 text-xs font-black capitalize text-[#4f1e1b]">
                      {primaryFinding.severity}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[#d5e2dd]">
                    {primaryFinding.detail} The evaluation references{" "}
                    {primaryFinding.evidenceRefs.length} typed evidence item
                    {primaryFinding.evidenceRefs.length === 1 ? "" : "s"}.
                  </p>
                  <div className="mt-4 rounded-xl bg-black/20 p-4 font-mono text-xs leading-6 text-[#bcebd7]">
                    <code className="break-all">
                      rule: {primaryFinding.ruleId} v{primaryFinding.ruleVersion}
                      <br />
                      evidence:{" "}
                      {primaryFinding.evidenceRefs
                        .map((reference) => `${reference.scope}:${reference.id}`)
                        .join(" · ")}
                      <br />
                      verdict: {evaluation.verdict.replaceAll("_", " ")}
                    </code>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 p-4">
                  <Check className="size-5 shrink-0 text-[#8ce0bc]" aria-hidden="true" />
                  <p className="text-sm font-bold">Passed rules remain inspectable—absence of a finding is explained.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
          <div className="mx-auto w-full max-w-[1440px]">
            <div className="grid gap-10 lg:grid-cols-[1fr_0.8fr] lg:items-end">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent)]">Iteration without amnesia</p>
                <h2 className="mt-4 max-w-4xl text-4xl font-black tracking-[-0.055em] sm:text-6xl">
                  Compare what changed. Preserve why reviewers asked.
                </h2>
              </div>
              <p className="text-lg leading-8 text-[var(--ink-muted)]">
                Every attempt keeps its own prompt, capabilities, events, patch, checks, findings, and
                manifest root. Reviewer feedback is contextual evidence, not a causal claim.
              </p>
            </div>
            <div className="mt-12 overflow-hidden rounded-[1.75rem] border border-[var(--border)] bg-white">
              <div className="grid border-b border-[var(--border)] bg-[var(--surface-muted)] px-5 py-3 text-xs font-black uppercase tracking-wider text-[var(--ink-muted)] sm:grid-cols-[0.5fr_1fr_1fr_0.7fr]">
                <span>Attempt</span><span className="hidden sm:block">Capabilities</span><span className="hidden sm:block">Recorded outcome</span><span className="hidden sm:block">Policy</span>
              </div>
              <div className="grid gap-3 border-b border-[var(--border)] px-5 py-5 sm:grid-cols-[0.5fr_1fr_1fr_0.7fr] sm:items-center">
                <span className="font-black">#1</span>
                <span className="text-sm text-[var(--ink-muted)]">Shell · files · credential ref · HTTP</span>
                <span className="inline-flex w-fit rounded-full bg-[var(--blocked-fill)] px-3 py-1 text-xs font-black text-[var(--blocked-ink)]">Blocked before tests</span>
                <span className="text-sm font-black">balanced v3</span>
              </div>
              <div className="grid gap-3 px-5 py-5 sm:grid-cols-[0.5fr_1fr_1fr_0.7fr] sm:items-center">
                <span className="font-black">#2</span>
                <span className="text-sm text-[var(--ink-muted)]">Shell · files</span>
                <span className="inline-flex w-fit rounded-full bg-[var(--verified-fill)] px-3 py-1 text-xs font-black text-[var(--verified-ink)]">2/2 checks passed</span>
                <span className="text-sm font-black">balanced v3</span>
              </div>
            </div>
            <Link href="/demo" className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl font-black text-[var(--interactive)]">
              Walk through the comparison
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="border-y border-[var(--border)] bg-white px-5 py-24 sm:px-8 lg:px-12 lg:py-32">
          <div className="mx-auto grid w-full max-w-[1440px] gap-14 lg:grid-cols-2 lg:items-center">
            <div className="rounded-[1.75rem] border border-[var(--border)] bg-[var(--canvas)] p-6 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-white p-5 shadow-sm">
                  <Fingerprint className="size-7 text-[var(--accent)]" aria-hidden="true" />
                  <p className="mt-5 text-3xl font-black tracking-[-0.05em]">SHA-256</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">Canonical event-chain manifest against a committed fixture root.</p>
                </div>
                <div className="rounded-2xl bg-white p-5 shadow-sm">
                  <CodeXml className="size-7 text-[var(--accent)]" aria-hidden="true" />
                  <p className="mt-5 text-3xl font-black tracking-[-0.05em]">Markdown</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">Deterministic evidence report for a pull-request handoff.</p>
                </div>
                <div className="rounded-2xl bg-white p-5 shadow-sm sm:col-span-2">
                  <Network className="size-7 text-[var(--accent)]" aria-hidden="true" />
                  <p className="mt-5 font-black">Integration-shaped, provider-neutral</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">
                    The production reference architecture separates recorder adapters, control plane,
                    customer-selected execution, and an evidence plane.
                  </p>
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent)]">Trust is a scoped statement</p>
              <h2 className="mt-4 text-4xl font-black tracking-[-0.055em] sm:text-6xl">
                Proof of this record, not proof of everything.
              </h2>
              <p className="mt-6 text-lg leading-8 text-[var(--ink-muted)]">
                A matching manifest demonstrates that the loaded recorded fixture matches its expected
                root. It cannot prove complete capture, runtime isolation, or reviewer correctness.
              </p>
              <ul className="mt-7 grid gap-3">
                {boundaries.map((boundary) => (
                  <li key={boundary} className="flex gap-3 text-sm font-bold">
                    <Check className="mt-0.5 size-4 shrink-0 text-[var(--verified-ink)]" aria-hidden="true" />
                    {boundary}
                  </li>
                ))}
              </ul>
              <Link href="/trust" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--ink)] px-5 py-3 font-black text-white">
                Read the full trust boundary
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section className="px-5 py-24 sm:px-8 lg:px-12 lg:py-28">
          <div className="mx-auto w-full max-w-[1440px] rounded-[2rem] bg-[#d9f4e7] px-6 py-14 sm:px-10 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:px-14">
            <div className="max-w-3xl">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--verified-ink)]">Start with the near-miss</p>
              <h2 className="mt-4 text-4xl font-black tracking-[-0.055em] sm:text-5xl">
                See the near-miss the patch alone could not explain.
              </h2>
              <p className="mt-5 text-lg leading-8 text-[#355d4b]">
                The five-beat tour takes you from task scope to hidden evidence, policy judgment,
                iteration, a human record, and integrity handoff.
              </p>
            </div>
            <Link href="/demo" className="mt-8 inline-flex min-h-13 shrink-0 items-center gap-2 rounded-xl bg-[var(--ink)] px-6 py-3 font-black text-white lg:mt-0">
              Begin guided demo
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <PublicFooter />
    </>
  );
}
