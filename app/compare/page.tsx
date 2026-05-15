import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, titleCase } from "@/lib/format";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ComparePage({ searchParams }: { searchParams: SearchParams }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const params = await searchParams;
  const add = Array.isArray(params.add) ? params.add[0] : params.add;

  const listings = add
    ? await prisma.propertyListing.findMany({
        where: { id: add },
        include: { images: { take: 1 }, agent: { include: { user: true } }, amenities: { include: { amenity: true } } }
      })
    : (
        await prisma.favorite.findMany({
          where: { userId: user.id },
          include: { listing: { include: { images: { take: 1 }, agent: { include: { user: true } }, amenities: { include: { amenity: true } } } } },
          take: 4
        })
      ).map((favorite) => favorite.listing);

  return (
    <main className="section">
      <div className="container">
        <div className="section-heading">
          <div>
            <h1>Compare properties</h1>
            <p className="muted">Compare pricing, area, RERA status, furnishing, ownership, and agent trust.</p>
          </div>
        </div>
        {listings.length ? (
          <div className="panel table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Property</th>
                  {listings.map((listing) => (
                    <th key={listing.id}>{listing.title}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <Row label="Price" values={listings.map((listing) => formatCurrency(listing.price, listing.intent))} />
                <Row label="Location" values={listings.map((listing) => `${listing.locality}, ${listing.city}`)} />
                <Row label="Type" values={listings.map((listing) => titleCase(listing.propertyType))} />
                <Row label="Beds/Baths" values={listings.map((listing) => `${listing.bedrooms ?? "NA"} / ${listing.bathrooms ?? "NA"}`)} />
                <Row label="Area" values={listings.map((listing) => `${listing.carpetAreaSqFt ?? listing.builtUpAreaSqFt ?? listing.plotAreaSqFt} sq.ft`)} />
                <Row label="RERA" values={listings.map((listing) => listing.reraProjectNo ?? "Not provided")} />
                <Row label="Agent" values={listings.map((listing) => `${listing.agent.user.name} (${listing.agent.verifiedAgent ? "Verified" : "Pending"})`)} />
                <Row label="Amenities" values={listings.map((listing) => listing.amenities.map((item) => item.amenity.name).join(", ") || "NA")} />
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">Save properties first to compare them.</div>
        )}
      </div>
    </main>
  );
}

function Row({ label, values }: { label: string; values: string[] }) {
  return (
    <tr>
      <td>
        <strong>{label}</strong>
      </td>
      {values.map((value, index) => (
        <td key={`${label}-${index}`}>{value}</td>
      ))}
    </tr>
  );
}
