import { Activity, Building2, Inbox, ShieldAlert, Users } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { prisma } from "@/lib/prisma";
import { formatCurrency, titleCase } from "@/lib/format";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminDashboard({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const tab = Array.isArray(params.tab) ? params.tab[0] : params.tab || "overview";

  const [users, agents, pendingAgents, activeListings, pendingListings, leads, listings, inquiries, auditLogs] =
    await Promise.all([
      prisma.user.count(),
      prisma.agentProfile.count(),
      prisma.agentProfile.count({ where: { status: "PENDING" } }),
      prisma.propertyListing.count({ where: { status: "APPROVED" } }),
      prisma.propertyListing.count({ where: { status: "PENDING_REVIEW" } }),
      prisma.inquiry.count(),
      prisma.propertyListing.findMany({
        include: { agent: { include: { user: true } }, _count: { select: { views: true, favorites: true, inquiries: true } } },
        orderBy: { updatedAt: "desc" },
        take: 20
      }),
      prisma.inquiry.findMany({
        include: { buyer: true, listing: true, agent: { include: { user: true } } },
        orderBy: { createdAt: "desc" },
        take: 20
      }),
      prisma.auditLog.findMany({ include: { actor: true }, orderBy: { createdAt: "desc" }, take: 20 })
    ]);

  const agentRows = await prisma.agentProfile.findMany({
    include: { user: true, verification: true, _count: { select: { listings: true, receivedInquiries: true } } },
    orderBy: { updatedAt: "desc" }
  });

  return (
    <DashboardShell role="admin">
      <div className="section-heading">
        <div>
          <h1>Admin dashboard</h1>
          <p className="muted">Approve agents, verify listings, manage inquiries, and monitor trust operations.</p>
        </div>
      </div>

      <div className="metrics">
        <Metric icon={<Users size={18} />} label="Total users" value={users} />
        <Metric icon={<ShieldAlert size={18} />} label="Pending agents" value={pendingAgents} />
        <Metric icon={<Building2 size={18} />} label="Active listings" value={activeListings} />
        <Metric icon={<Inbox size={18} />} label="Leads generated" value={leads} />
      </div>

      <section className="section-tight grid">
        {(tab === "overview" || tab === "agents") && (
          <div className="panel table-wrap">
            <h2>Agent approvals</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Agent</th>
                  <th>RERA</th>
                  <th>Service areas</th>
                  <th>Status</th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {agentRows.map((agent) => (
                  <tr key={agent.id}>
                    <td>
                      <strong>{agent.user.name}</strong>
                      <br />
                      <span className="muted">{agent.user.email}</span>
                    </td>
                    <td>{agent.reraRegistrationNo ?? "Not provided"}</td>
                    <td>{agent.serviceAreas.join(", ") || "Pending"}</td>
                    <td>
                      <span className={agent.status === "APPROVED" ? "badge" : agent.status === "PENDING" ? "badge gold" : "badge danger"}>
                        {titleCase(agent.status)}
                      </span>
                    </td>
                    <td>
                      <form className="form-grid" action={`/api/admin/agents/${agent.id}/approval`} method="post">
                        <textarea className="textarea" name="note" placeholder="Admin note" />
                        <label className="meta-row">
                          <input type="checkbox" name="companyApproved" defaultChecked /> Company approved
                        </label>
                        <div className="meta-row">
                          <button className="btn btn-primary" name="decision" value="APPROVED">
                            Approve
                          </button>
                          <button className="btn btn-secondary" name="decision" value="REJECTED">
                            Reject
                          </button>
                          <button className="btn btn-ghost" name="decision" value="SUSPENDED">
                            Suspend
                          </button>
                        </div>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(tab === "overview" || tab === "listings") && (
          <div className="panel table-wrap">
            <h2>Listing approvals</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Agent</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Performance</th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {listings.map((listing) => (
                  <tr key={listing.id}>
                    <td>
                      <strong>{listing.title}</strong>
                      <br />
                      <span className="muted">
                        {listing.locality}, {listing.city}
                      </span>
                    </td>
                    <td>{listing.agent.user.name}</td>
                    <td>{formatCurrency(listing.price, listing.intent)}</td>
                    <td>
                      <span className={listing.status === "APPROVED" ? "badge" : listing.status === "PENDING_REVIEW" ? "badge gold" : "badge blue"}>
                        {titleCase(listing.status)}
                      </span>
                    </td>
                    <td>{listing._count.views} views · {listing._count.inquiries} leads</td>
                    <td>
                      <form className="form-grid" action={`/api/admin/listings/${listing.id}/approval`} method="post">
                        <textarea className="textarea" name="note" placeholder="Approval note" />
                        <div className="meta-row">
                          <label className="meta-pill">
                            <input type="checkbox" name="verified" defaultChecked /> Verified
                          </label>
                          <label className="meta-pill">
                            <input type="checkbox" name="featured" /> Featured
                          </label>
                        </div>
                        <div className="meta-row">
                          <button className="btn btn-primary" name="decision" value="APPROVED">
                            Approve
                          </button>
                          <button className="btn btn-secondary" name="decision" value="REJECTED">
                            Reject
                          </button>
                          <button className="btn btn-ghost" name="decision" value="SUSPENDED">
                            Deactivate
                          </button>
                        </div>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "inquiries" && (
          <div className="panel table-wrap">
            <h2>Buyer inquiries</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Buyer</th>
                  <th>Property</th>
                  <th>Agent</th>
                  <th>Type</th>
                  <th>Message</th>
                </tr>
              </thead>
              <tbody>
                {inquiries.map((inquiry) => (
                  <tr key={inquiry.id}>
                    <td>{inquiry.buyer.name}</td>
                    <td>{inquiry.listing.title}</td>
                    <td>{inquiry.agent.user.name}</td>
                    <td>{titleCase(inquiry.type)}</td>
                    <td>{inquiry.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "audit" && (
          <div className="panel table-wrap">
            <h2>Audit logs</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Actor</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{log.action}</td>
                    <td>{log.entity}</td>
                    <td>{log.actor?.name ?? "System"}</td>
                    <td>{log.createdAt.toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <p className="muted">Totals: {agents} agents · {pendingListings} pending listings.</p>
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
