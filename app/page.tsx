import { ArrowRight, BadgeCheck, Building2, ClipboardCheck, IndianRupee, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/format";
import { PropertyCard } from "@/components/property-card";
import { SearchPanel } from "@/components/search-panel";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featured, counts] = await Promise.all([
    prisma.propertyListing.findMany({
      where: { status: "APPROVED" },
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        agent: { include: { user: true } }
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 6
    }),
    prisma.$transaction([
      prisma.propertyListing.count({ where: { status: "APPROVED" } }),
      prisma.agentProfile.count({ where: { status: "APPROVED" } }),
      prisma.propertyListing.count({ where: { verified: true } }),
      prisma.inquiry.count()
    ])
  ]);

  return (
    <main>
      <section className="hero-band">
        <div className="container hero">
          <div className="hero-copy">
            <h1>Sthira Realty</h1>
            <p>
              Discover verified homes, commercial spaces, and investment properties across India with company-approved
              agents, RERA-aware documentation, and approval-first listing governance.
            </p>
          </div>
          <SearchPanel />
        </div>
      </section>

      <section className="section-tight">
        <div className="container metrics">
          <div className="metric">
            <span className="muted">Approved listings</span>
            <strong>{counts[0]}</strong>
          </div>
          <div className="metric">
            <span className="muted">Company agents</span>
            <strong>{counts[1]}</strong>
          </div>
          <div className="metric">
            <span className="muted">Verified properties</span>
            <strong>{counts[2]}</strong>
          </div>
          <div className="metric">
            <span className="muted">Buyer inquiries</span>
            <strong>{counts[3]}</strong>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div>
              <h2>Featured verified properties</h2>
              <p>Curated inventory with clear approval state, agent trust badges, and RERA details where provided.</p>
            </div>
            <Link className="btn btn-secondary" href="/properties">
              View all <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-3">
            {featured.map((listing) => (
              <PropertyCard key={listing.id} listing={listing} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "#fffdf8" }}>
        <div className="container grid grid-3">
          <div className="panel">
            <ShieldCheck size={26} color="var(--green)" />
            <h3>Verified Agent controls</h3>
            <p className="muted">
              Agents require admin approval before listings can be publicly displayed. RERA, identity, experience, and
              company-fit checks are stored with review notes.
            </p>
          </div>
          <div className="panel">
            <ClipboardCheck size={26} color="var(--gold)" />
            <h3>Listing approval workflow</h3>
            <p className="muted">
              Draft and pending listings remain private until an admin verifies claims, documents, and public-facing
              details.
            </p>
          </div>
          <div className="panel">
            <BadgeCheck size={26} color="var(--blue)" />
            <h3>RERA-aware disclosures</h3>
            <p className="muted">
              Property and agent pages display RERA information when available, with transaction disclaimers for buyer
              due diligence.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container grid grid-2">
          <div>
            <h2>Built for Indian real estate operations</h2>
            <p className="muted">
              Sthira Realty supports sale, rent, residential, commercial, plot, and luxury workflows across Mumbai, Pune,
              Bengaluru, Hyderabad, Delhi NCR, and Chennai.
            </p>
            <div className="badge-row">
              <span className="meta-pill">
                <Building2 size={14} />
                Apartments
              </span>
              <span className="meta-pill">Villas</span>
              <span className="meta-pill">Plots</span>
              <span className="meta-pill">Offices</span>
              <span className="meta-pill">Retail shops</span>
            </div>
          </div>
          <div className="panel">
            <h3>Conversion tools</h3>
            <p className="muted">
              Clear CTAs for calls, inquiries, scheduled visits, saved properties, compare lists, saved searches, and EMI
              affordability checks.
            </p>
            <div className="metric">
              <span className="muted">Sample featured range</span>
              <strong>{featured[0] ? formatCurrency(featured[0].price, featured[0].intent) : "Rs 0"}</strong>
            </div>
            <Link className="btn btn-primary" href="/register">
              Start browsing
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
