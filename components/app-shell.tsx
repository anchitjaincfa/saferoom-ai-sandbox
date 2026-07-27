"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RotateCcw, type LucideIcon } from "lucide-react";
import { configurationRoutes, oversightRoutes, primaryRoutes, utilityRoutes } from "@/lib/routes";
import { resetWorkspace, setPersona, useDemoState } from "@/lib/demo-store";
import type { Persona } from "@/lib/domain";
import { Button, cx } from "./ui";

const personas: Array<{ value: Persona; label: string }> = [
  { value: "owner", label: "Owner" },
  { value: "admin", label: "Admin" },
  { value: "reviewer", label: "Reviewer" },
  { value: "developer", label: "Developer" },
  { value: "viewer", label: "Viewer" },
];

function NavLink({
  href,
  label,
  icon: Icon,
  compact = false,
  groupRoot,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  compact?: boolean;
  groupRoot?: string;
}) {
  const pathname = usePathname();
  const directActive = pathname === href || pathname.startsWith(`${href}/`);
  const active = directActive || (groupRoot ? pathname.startsWith(groupRoot) : false);
  return (
    <Link
      href={href}
      className={cx(
        "focus-ring-dark flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold transition",
        active
          ? "bg-[#e7f3ee] text-[var(--ink)]"
          : "text-[#bad0c8] hover:bg-white/8 hover:text-white",
        compact && "justify-center px-2",
      )}
      aria-current={(compact ? active : !groupRoot && directActive) ? "page" : undefined}
      aria-label={compact ? label : undefined}
    >
      <Icon className="size-4.5" aria-hidden="true" />
      {!compact ? <span>{label}</span> : null}
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const state = useDemoState();

  return (
    <div className="app-shell">
      <aside className="app-rail" aria-label="Primary navigation">
        <Link href="/" className="brand-lockup focus-ring-dark">
          <span className="brand-mark">S</span>
          <span>
            <strong>SafeRoom</strong>
            <small>Agent evidence &amp; review</small>
          </span>
        </Link>
        <nav className="mt-8 grid gap-1">
          {primaryRoutes.map((route) => (
            <NavLink key={route.href} {...route} />
          ))}
        </nav>
        <div className="mt-8 border-t border-white/10 pt-5">
          <p className="px-3 text-[0.65rem] font-black uppercase tracking-[0.18em] text-[#75958a]">Configuration</p>
          <nav className="mt-2 grid gap-1">
            {configurationRoutes.map((route) => (
              <NavLink key={route.href} {...route} />
            ))}
          </nav>
        </div>
        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="px-3 text-[0.65rem] font-black uppercase tracking-[0.18em] text-[#75958a]">Oversight</p>
          <nav className="mt-2 grid gap-1">
            {oversightRoutes.map((route) => (
              <NavLink key={route.href} {...route} />
            ))}
          </nav>
        </div>
        <nav className="mt-auto grid gap-1 border-t border-white/10 pt-5">
          {utilityRoutes.map((route) => (
            <NavLink key={route.href} {...route} />
          ))}
        </nav>
      </aside>

      <section className="app-main">
        <header className="app-topbar">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-[var(--accent)]">Recorded demo workspace</p>
            <p className="text-sm text-[var(--ink-muted)]">Northstar engineering · browser-only state</p>
          </div>
          <div className="flex items-center gap-2">
            <label className="persona-label text-xs font-bold text-[var(--ink-muted)]" htmlFor="persona">
              Viewing as
            </label>
            <select
              id="persona"
              value={state.persona}
              onChange={(event) => setPersona(event.target.value as Persona)}
              className="min-h-11 rounded-xl border border-[var(--border)] bg-white px-3 text-sm font-bold"
              aria-label="Viewing as persona"
              title="Demo personas change visible actions only and are not authentication."
            >
              {personas.map((persona) => (
                <option key={persona.value} value={persona.value}>
                  {persona.label}
                </option>
              ))}
            </select>
            <Button
              variant="ghost"
              aria-label="Reset browser-only demo state"
              title="Reset browser-only demo state"
              onClick={() => {
                if (window.confirm("Reset decisions, annotations, guided progress, and the selected persona?")) resetWorkspace();
              }}
              className="px-3"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </header>
        {children}
      </section>

      <nav className="mobile-nav" aria-label="Mobile primary navigation">
        {primaryRoutes.map((route) => (
          <NavLink key={route.href} {...route} compact />
        ))}
      </nav>
    </div>
  );
}
