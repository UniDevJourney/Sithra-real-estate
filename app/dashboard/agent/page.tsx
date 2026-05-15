import { redirect } from "next/navigation";
import { Building2, Eye, Heart, Inbox } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ListingForm } from "@/components/listing-form";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, titleCase } from "@/lib/format";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AgentDashboard({ searchParams }: { searchParams: SearchParams }) {
  const user = await getCurrentUser();
  if (!user || user.role.name !== "AGENT") redirect("/login");
  const params = await searchParams;
  const tab = Array.isArray(params.tab) ? params.tab[0] : params.tab || "overview";
  const agent = await prisma.agentProfile.findUnique({
    where: { userId: user.id },
    include: {
      listings: { include: { _count: { select: { views: true, favorites: true, inquiries: true } } }, orderBy: { updatedAt: "desc" } },
      receivedInquiries: { include: { buyer: true, listing: true }, orderBy: { createdAt: "desc" } }
    }
  });

  if (!agent) redirect("/agent/apply");

  const views = agent.listings.reduce((sum, listing) => sum + listing._count.views, 0);
  const favorites = agent.listings.reduce((sum, listing) => sum + listing._count.favorites, 0);
  const leads = agent.receivedInquiries.length;

  return (
    <DashboardShell role="agent">
      <div className="section-heading">
        <div>
          <h1>Agent dashboard</h1>
          <p className="muted">
            Status: <span className={agent.status === "APPROVED" ? "badge" : "badge gold"}>{titleCase(agent.status)}</span>
          </p>
        </div>
      </div>

      {agent.status !== "APPROVED" ? (
        <p className="notice">Your profile is awaiting admin approval. You can prepare information, but public publishing is blocked.</p>
      ) : null}

      <div className="metrics">
        <Metric icon={<Building2 size={18} />} label="Listings" value={agent.listings.length} />
        <Metric icon={<Eye size={18} />} label="Views" value={views} />
        <Metric icon={<Heart size={18} />} label="Favorites" value={favorites} />
        <Metric icon={<Inbox size={18} />} label="Leads" value={leads} />
      </div>

      <section className="section-tight grid">
        {(tab === "overview" || tab === "listings") && (
          <div className="panel table-wrap">
            <h2>My listings</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Trust</th>
                  <th>Performance</th>
                </tr>
              </thead>
              <tbody>
                {agent.listings.map((listing) => (
                  <tr key={listing.id}>
                    <td>
                      <strong>{listing.title}</strong>
                      <br />
                      <span className="muted">
                        {listing.locality}, {listing.city}
                      </span>
                    </td>
                    <td>{formatCurrency(listing.price, listing.intent)}</td>
                    <td>{titleCase(listing.status)}</td>
                    <td>{listing.verified ? "Verified" : listing.reraProjectNo ? "RERA provided" : "Pending review"}</td>
                    <td>{listing._count.views} views · {listing._count.favorites} saved · {listing._count.inquiries} leads</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "create" && (
          <div className="panel">
            <h2>Create property listing</h2>
            <p className="muted">Listings submitted by approved agents go to admin review before public display.</p>
            <ListingForm />
          </div>
        )}

        {tab === "leads" && (
          <div className="panel table-wrap">
            <h2>Buyer leads</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Buyer</th>
                  <th>Property</th>
                  <th>Type</th>
                  <th>Message</th>
                </tr>
              </thead>
              <tbody>
                {agent.receivedInquiries.map((inquiry) => (
                  <tr key={inquiry.id}>
                    <td>{inquiry.buyer.name}</td>
                    <td>{inquiry.listing.title}</td>
                    <td>{titleCase(inquiry.type)}</td>
                    <td>{inquiry.message}</td>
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
