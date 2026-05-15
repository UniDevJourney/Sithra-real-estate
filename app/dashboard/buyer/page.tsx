import { redirect } from "next/navigation";
import { Bell, Heart, Inbox, Search } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { PropertyCard } from "@/components/property-card";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { titleCase } from "@/lib/format";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function BuyerDashboard({ searchParams }: { searchParams: SearchParams }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const tab = Array.isArray(params.tab) ? params.tab[0] : params.tab || "overview";

  const [favorites, inquiries, savedSearches] = await Promise.all([
    prisma.favorite.findMany({
      where: { userId: user.id },
      include: { listing: { include: { images: { take: 1 }, agent: { include: { user: true } } } } },
      orderBy: { createdAt: "desc" }
    }),
    prisma.inquiry.findMany({ where: { buyerId: user.id }, include: { listing: true }, orderBy: { createdAt: "desc" } }),
    prisma.savedSearch.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } })
  ]);

  return (
    <DashboardShell role="buyer">
      <div className="section-heading">
        <div>
          <h1>Buyer dashboard</h1>
          <p className="muted">Track saved properties, inquiries, visits, and search alerts.</p>
        </div>
      </div>
      <div className="metrics">
        <Metric icon={<Heart size={18} />} label="Saved properties" value={favorites.length} />
        <Metric icon={<Inbox size={18} />} label="Inquiries" value={inquiries.length} />
        <Metric icon={<Bell size={18} />} label="Search alerts" value={savedSearches.length} />
        <Metric icon={<Search size={18} />} label="Compare ready" value={Math.min(favorites.length, 4)} />
      </div>

      <section className="section-tight grid">
        {(tab === "overview" || tab === "saved") && (
          <div>
            <h2>Saved properties</h2>
            <div className="grid grid-3">
              {favorites.length ? favorites.map((favorite) => <PropertyCard key={favorite.id} listing={favorite.listing} />) : <div className="empty-state">Save properties to revisit them here.</div>}
            </div>
          </div>
        )}

        {tab === "inquiries" && (
          <div className="panel table-wrap">
            <h2>Inquiry history</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Message</th>
                </tr>
              </thead>
              <tbody>
                {inquiries.map((inquiry) => (
                  <tr key={inquiry.id}>
                    <td>{inquiry.listing.title}</td>
                    <td>{titleCase(inquiry.type)}</td>
                    <td>{titleCase(inquiry.status)}</td>
                    <td>{inquiry.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "alerts" && (
          <div className="panel table-wrap">
            <h2>Saved searches</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Filters</th>
                  <th>Alerts</th>
                </tr>
              </thead>
              <tbody>
                {savedSearches.map((search) => (
                  <tr key={search.id}>
                    <td>{search.name}</td>
                    <td>{JSON.stringify(search.filters)}</td>
                    <td>{search.alertsOn ? "On" : "Off"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </DashboardShell>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="metric">
      <span className="muted meta-row">
        {icon} {label}
      </span>
      <strong>{value}</strong>
    </div>
  );
}
