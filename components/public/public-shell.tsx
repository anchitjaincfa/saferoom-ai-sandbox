import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

export function PublicHeader({ current }: { current?: "demo" | "trust" }) {
  return (
    <header className="sticky top-0 z-50 border-b border-[#d8d8d0]/85 bg-[#f5f3ed]/92 backdrop-blur-xl">
      <div className="mx-auto flex min-h-18 w-full max-w-[1440px] items-center justify-between gap-3 px-5 sm:gap-6 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-3 rounded-xl font-black tracking-[-0.03em]"
          aria-label="SafeRoom home"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-[var(--rail)] text-[#c9f0df]">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <span>SafeRoom</span>
          <span className="hidden rounded-full border border-[var(--border)] px-2 py-1 text-[0.62rem] font-extrabold uppercase tracking-[0.15em] text-[var(--ink-muted)] sm:inline">
            Interactive demo
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Public navigation">
          <Link
            href="/#workflow"
            className="min-h-11 rounded-xl px-4 py-3 text-sm font-bold text-[var(--ink-muted)] hover:bg-white hover:text-[var(--ink)]"
          >
            Workflow
          </Link>
          <Link
            href="/trust"
            aria-current={current === "trust" ? "page" : undefined}
            className="min-h-11 rounded-xl px-4 py-3 text-sm font-bold text-[var(--ink-muted)] hover:bg-white hover:text-[var(--ink)]"
          >
            Trust boundary
          </Link>
          <Link
            href="/demo"
            aria-current={current === "demo" ? "page" : undefined}
            className="min-h-11 rounded-xl px-4 py-3 text-sm font-bold text-[var(--ink-muted)] hover:bg-white hover:text-[var(--ink)]"
          >
            Guided demo
          </Link>
        </nav>

        <Link
          href="/dashboard"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--ink)] px-3 py-2 text-sm font-extrabold text-white transition hover:bg-[var(--accent-strong)] sm:px-4"
        >
          <span className="hidden sm:inline">Open workspace</span>
          <span className="sm:hidden">Open</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <nav
        className="mx-auto grid w-full max-w-[1440px] grid-cols-3 border-t border-[var(--border)] px-3 md:hidden"
        aria-label="Mobile public navigation"
      >
        <Link
          href="/#workflow"
          className="flex min-h-11 items-center justify-center rounded-lg px-2 text-xs font-black text-[var(--ink-muted)] hover:bg-white hover:text-[var(--ink)]"
        >
          Workflow
        </Link>
        <Link
          href="/demo"
          aria-current={current === "demo" ? "page" : undefined}
          className="flex min-h-11 items-center justify-center rounded-lg px-2 text-xs font-black text-[var(--ink-muted)] hover:bg-white hover:text-[var(--ink)]"
        >
          Demo
        </Link>
        <Link
          href="/trust"
          aria-current={current === "trust" ? "page" : undefined}
          className="flex min-h-11 items-center justify-center rounded-lg px-2 text-xs font-black text-[var(--ink-muted)] hover:bg-white hover:text-[var(--ink)]"
        >
          Trust
        </Link>
      </nav>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-white/10 bg-[var(--rail)] text-[#bad0c8]">
      <div className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr] lg:px-12">
        <div>
          <p className="font-black tracking-[-0.03em] text-white">SafeRoom</p>
          <p className="mt-3 max-w-md text-sm leading-6">
            An honest product demonstration of the evidence, policy, iteration, and human-decision
            layer for AI coding agents.
          </p>
        </div>
        <nav aria-label="Explore">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#75958a]">Explore</p>
          <div className="mt-3 grid gap-1 text-sm font-bold">
            <Link className="focus-ring-dark rounded-lg py-2 hover:text-white" href="/demo">
              Guided demo
            </Link>
            <Link className="focus-ring-dark rounded-lg py-2 hover:text-white" href="/dashboard">
              Product workspace
            </Link>
            <Link className="focus-ring-dark rounded-lg py-2 hover:text-white" href="/trust">
              Trust boundary
            </Link>
          </div>
        </nav>
        <div>
          <p className="text-xs font-black uppercase tracking-[0.16em] text-[#75958a]">Demonstration status</p>
          <p className="mt-3 text-sm leading-6">
            Recorded fixtures, deterministic evaluation, local overlays. No live agent execution,
            secret brokering, or runtime isolation.
          </p>
        </div>
      </div>
    </footer>
  );
}
