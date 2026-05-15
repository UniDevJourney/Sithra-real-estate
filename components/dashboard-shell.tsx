import { BarChart3, Building2, ClipboardCheck, Heart, Home, Inbox, ListChecks, Settings, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";

type NavItem = [label: string, href: string, Icon: LucideIcon];

const items: Record<"admin" | "agent" | "buyer", NavItem[]> = {
  admin: [
    ["Overview", "/dashboard/admin", BarChart3],
    ["Agents", "/dashboard/admin?tab=agents", Users],
    ["Listings", "/dashboard/admin?tab=listings", Building2],
    ["Inquiries", "/dashboard/admin?tab=inquiries", Inbox],
    ["Audit Logs", "/dashboard/admin?tab=audit", ClipboardCheck]
  ],
  agent: [
    ["Overview", "/dashboard/agent", BarChart3],
    ["Listings", "/dashboard/agent?tab=listings", Building2],
    ["Create Listing", "/dashboard/agent?tab=create", Home],
    ["Leads", "/dashboard/agent?tab=leads", Inbox],
    ["Verification", "/agent/apply", ClipboardCheck]
  ],
  buyer: [
    ["Overview", "/dashboard/buyer", BarChart3],
    ["Saved", "/saved", Heart],
    ["Compare", "/compare", ListChecks],
    ["Inquiries", "/dashboard/buyer?tab=inquiries", Inbox],
    ["Alerts", "/dashboard/buyer?tab=alerts", Settings]
  ]
};

export function DashboardShell({
  role,
  children
}: {
  role: "admin" | "agent" | "buyer";
  children: React.ReactNode;
}) {
  return (
    <main className="dashboard-shell">
      <aside className="sidebar">
        {items[role].map(([label, href, Icon]) => (
          <Link key={href} href={href}>
            <Icon size={16} />
            {label}
          </Link>
        ))}
      </aside>
      <section className="dashboard-main">{children}</section>
    </main>
  );
}
