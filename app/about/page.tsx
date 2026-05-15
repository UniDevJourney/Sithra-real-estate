import { BadgeCheck, Building2, ShieldCheck } from "lucide-react";

export default function AboutPage() {
  return (
    <main className="section">
      <div className="container grid grid-2">
        <section>
          <h1>Sthira Realty is built around trust-first transactions.</h1>
          <p className="muted">
            We combine real estate marketplace discovery with company-operated approval workflows for agents and
            property listings. The result is a cleaner buyer journey and a more accountable agent network.
          </p>
        </section>
        <section className="grid">
          <div className="panel">
            <ShieldCheck color="var(--green)" />
            <h3>Agent verification</h3>
            <p className="muted">RERA registration, identity proof, experience, service areas, and company fit are reviewed before approval.</p>
          </div>
          <div className="panel">
            <BadgeCheck color="var(--blue)" />
            <h3>Listing governance</h3>
            <p className="muted">Unapproved agents cannot publish public listings, and RERA-sensitive claims require admin review.</p>
          </div>
          <div className="panel">
            <Building2 color="var(--gold)" />
            <h3>Indian market coverage</h3>
            <p className="muted">Residential, commercial, plots, offices, shops, villas, and luxury inventory across major cities.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
