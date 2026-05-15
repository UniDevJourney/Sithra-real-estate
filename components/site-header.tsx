"use client";

import { Building2, LayoutDashboard, LogIn, Menu, Search, UserPlus, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { SessionUser } from "@/lib/auth";

const primaryLinks = [
  { href: "/properties", label: "Properties" },
  { href: "/agent/apply", label: "For Agents" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" }
];

function getDashboardHref(session: SessionUser | null) {
  if (session?.role === "ADMIN") return "/dashboard/admin";
  if (session?.role === "AGENT") return "/dashboard/agent";
  return "/dashboard/buyer";
}

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({ session }: { session: SessionUser | null }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const dashboard = getDashboardHref(session);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <header className="topbar">
      <nav className="container nav" aria-label="Primary navigation">
        <Link href="/" className="brand" aria-label="Sthira Realty home">
          <span className="brand-mark">
            <Building2 size={19} />
          </span>
          <span>Sthira Realty</span>
        </Link>

        <button
          className="nav-menu-button"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div id="primary-menu" className={menuOpen ? "nav-panel is-open" : "nav-panel"}>
          <div className="nav-links">
            {primaryLinks.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link key={item.href} href={item.href} className={active ? "active" : undefined} aria-current={active ? "page" : undefined}>
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="nav-actions">
            <Link className="btn btn-secondary" href="/properties">
              <Search size={16} />
              Search
            </Link>
            {session ? (
              <Link className="btn btn-primary" href={dashboard}>
                <LayoutDashboard size={16} />
                Dashboard
              </Link>
            ) : (
              <>
                <Link className="btn btn-ghost" href="/login">
                  <LogIn size={16} />
                  Login
                </Link>
                <Link className="btn btn-primary" href="/register">
                  <UserPlus size={16} />
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
