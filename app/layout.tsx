import type { Metadata } from "next";
import { Building2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sthira Realty | Verified Indian Real Estate Marketplace",
  description: "RERA-aware property discovery, verified agents, and approval-first real estate operations."
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <html lang="en">
      <body>
        <div className="site-shell">
          <SiteHeader session={session} />
          {children}
          <footer className="footer">
            <div className="container grid grid-3">
              <div>
                <Link href="/" className="brand">
                  <span className="brand-mark">
                    <Building2 size={18} />
                  </span>
                  <span>Sthira Realty</span>
                </Link>
                <p>Verified, RERA-aware real estate operations for Indian buyers and agents.</p>
              </div>
              <div>
                <strong>Trust</strong>
                <p>
                  <ShieldCheck size={15} /> Agent approvals, listing review, audit logs, and company verification badges.
                </p>
              </div>
              <div>
                <strong>Legal</strong>
                <p>
                  <Link href="/privacy">Privacy Policy</Link> · <Link href="/terms">Terms</Link>
                </p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
