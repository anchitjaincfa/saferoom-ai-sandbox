import {
  Activity,
  BookOpenCheck,
  Boxes,
  CirclePlay,
  FileClock,
  Gauge,
  KeyRound,
  ListChecks,
  PlugZap,
  ScrollText,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

export const primaryRoutes = [
  { href: "/dashboard", label: "Overview", icon: Gauge },
  { href: "/runs", label: "Runs", icon: ListChecks },
  { href: "/configuration/environments", label: "Configuration", icon: SlidersHorizontal, groupRoot: "/configuration" },
  { href: "/oversight/approvals", label: "Oversight", icon: ShieldCheck, groupRoot: "/oversight" },
] as const;

export const configurationRoutes = [
  { href: "/configuration/environments", label: "Environments", icon: Boxes },
  { href: "/configuration/policies", label: "Policies", icon: ScrollText },
  { href: "/configuration/credentials", label: "Credential references", icon: KeyRound },
  { href: "/configuration/integrations", label: "Integrations", icon: PlugZap },
] as const;

export const oversightRoutes = [
  { href: "/oversight/approvals", label: "Approvals", icon: BookOpenCheck },
  { href: "/oversight/audit", label: "Audit trail", icon: FileClock },
] as const;

export const utilityRoutes = [
  { href: "/demo", label: "Guided demo", icon: CirclePlay },
  { href: "/trust", label: "Trust & architecture", icon: Activity },
  { href: "/settings", label: "Preferences", icon: Settings },
] as const;
