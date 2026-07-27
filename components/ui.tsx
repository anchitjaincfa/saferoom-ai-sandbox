import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { AlertTriangle, Check, OctagonAlert } from "lucide-react";
import type { Severity, Verdict } from "@/lib/domain";

export function cx(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("rounded-2xl border border-[var(--border)] bg-[var(--surface)]", className)} {...props} />;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
};

export function Button({ variant = "primary", className, type = "button", ...props }: ButtonProps) {
  const variants = {
    primary: "bg-[var(--ink)] text-white hover:bg-[var(--accent-strong)]",
    secondary: "border border-[var(--border)] bg-white text-[var(--ink)] hover:bg-[var(--surface-muted)]",
    ghost: "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink)]",
    danger: "bg-[var(--blocked-ink)] text-white hover:brightness-90",
  };
  return (
    <button
      type={type}
      className={cx(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-45",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}

const verdictClasses: Record<Verdict, string> = {
  blocked: "bg-[var(--blocked-fill)] text-[var(--blocked-ink)]",
  changes_requested: "bg-[var(--blocked-fill)] text-[var(--blocked-ink)]",
  review_recommended: "bg-[var(--review-fill)] text-[var(--review-ink)]",
  verified: "bg-[var(--verified-fill)] text-[var(--verified-ink)]",
};

const verdictLabels: Record<Verdict, string> = {
  blocked: "Blocked",
  changes_requested: "Changes requested",
  review_recommended: "Review recommended",
  verified: "Verified",
};

export function StatusBadge({ verdict, compact = false }: { verdict: Verdict; compact?: boolean }) {
  const Icon = verdict === "verified" ? Check : verdict === "review_recommended" ? AlertTriangle : OctagonAlert;
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full font-bold",
        compact ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-sm",
        verdictClasses[verdict],
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {verdictLabels[verdict]}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const map: Record<Severity, { label: string; className: string }> = {
    blocking: { label: "Blocking", className: "bg-[var(--blocked-fill)] text-[var(--blocked-ink)]" },
    critical: { label: "Critical", className: "bg-[var(--blocked-fill)] text-[var(--blocked-ink)]" },
    warn: { label: "Review", className: "bg-[var(--review-fill)] text-[var(--review-ink)]" },
    info: { label: "Info", className: "bg-[#dfe8ff] text-[#214991]" },
  };
  return (
    <span className={cx("rounded-full px-2 py-1 text-[0.7rem] font-extrabold uppercase tracking-wider", map[severity].className)}>
      {map[severity].label}
    </span>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent)]">{children}</p>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h1 className="mt-2 text-3xl font-black tracking-[-0.04em] md:text-4xl">{title}</h1>
        {description ? <p className="mt-3 max-w-2xl leading-7 text-[var(--ink-muted)]">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Metric({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <Card className="p-5">
      <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--ink-muted)]">{label}</p>
      <p className="mt-3 text-3xl font-black tracking-[-0.04em]">{value}</p>
      <p className="mt-2 text-sm text-[var(--ink-muted)]">{detail}</p>
    </Card>
  );
}
