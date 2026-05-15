import { Filter, MapPinned, SlidersHorizontal } from "lucide-react";
import { Prisma } from "@prisma/client";
import { PropertyCard } from "@/components/property-card";
import { SearchPanel } from "@/components/search-panel";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PropertiesPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const city = one(params.city);
  const intent = one(params.intent);
  const propertyType = one(params.propertyType);
  const maxPrice = one(params.maxPrice);
  const bedrooms = one(params.bedrooms);
  const verifiedOnly = one(params.verifiedOnly);
  const reraOnly = one(params.reraOnly);
  const sort = one(params.sort) ?? "recent";

  const where: Prisma.PropertyListingWhereInput = {
    status: "APPROVED",
    ...(city
      ? {
          OR: [
            { city: { contains: city, mode: "insensitive" } },
            { locality: { contains: city, mode: "insensitive" } },
            { address: { contains: city, mode: "insensitive" } }
          ]
        }
      : {}),
    ...(intent ? { intent: intent as never } : {}),
    ...(propertyType ? { propertyType: propertyType as never } : {}),
    ...(maxPrice ? { price: { lte: Number(maxPrice) } } : {}),
    ...(bedrooms ? { bedrooms: { gte: Number(bedrooms) } } : {}),
    ...(verifiedOnly ? { verified: true } : {}),
    ...(reraOnly ? { reraProjectNo: { not: null } } : {})
  };

  const orderBy =
    sort === "price-low"
      ? { price: "asc" as const }
      : sort === "price-high"
        ? { price: "desc" as const }
        : sort === "views"
          ? { views: { _count: "desc" as const } }
          : { createdAt: "desc" as const };

  const listings = await prisma.propertyListing.findMany({
    where,
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      agent: { include: { user: true } },
      _count: { select: { views: true } }
    },
    orderBy,
    take: 48
  });

  return (
    <main className="section">
      <div className="container">
        <div className="section-heading">
          <div>
            <h1>Search verified Indian properties</h1>
            <p className="muted">
              Filter by city, locality, budget, beds, amenities, verification, RERA status, and recency.
            </p>
          </div>
          <span className="meta-pill">
            <MapPinned size={15} />
            Map view
          </span>
        </div>

        <div className="listing-layout">
          <aside className="filters panel">
            <h3>
              <SlidersHorizontal size={18} /> Advanced filters
            </h3>
            <SearchPanel compact />
            <form className="form-grid" action="/properties">
              <div className="filter-grid">
                <div className="field">
                  <label>Bedrooms</label>
                  <select className="select" name="bedrooms" defaultValue={bedrooms ?? ""}>
                    <option value="">Any</option>
                    <option value="1">1+</option>
                    <option value="2">2+</option>
                    <option value="3">3+</option>
                    <option value="4">4+</option>
                  </select>
                </div>
                <div className="field">
                  <label>Sort</label>
                  <select className="select" name="sort" defaultValue={sort}>
                    <option value="recent">Recently added</option>
                    <option value="price-low">Price low to high</option>
                    <option value="price-high">Price high to low</option>
                    <option value="views">Most viewed</option>
                  </select>
                </div>
              </div>
              <label className="meta-row">
                <input type="checkbox" name="verifiedOnly" defaultChecked={Boolean(verifiedOnly)} /> Verified listings only
              </label>
              <label className="meta-row">
                <input type="checkbox" name="reraOnly" defaultChecked={Boolean(reraOnly)} /> RERA provided only
              </label>
              <button className="btn btn-primary" type="submit">
                <Filter size={16} /> Apply filters
              </button>
            </form>
          </aside>

          <section className="grid">
            {listings.length ? (
              listings.map((listing) => <PropertyCard key={listing.id} listing={listing} horizontal />)
            ) : (
              <div className="empty-state">No approved listings match these filters yet.</div>
            )}
          </section>

          <aside className="panel map-panel" aria-label="Map preview">
            <div className="map-grid" />
            <div className="map-copy">
              <h3>Live locality context</h3>
              <p>Map markers are simulated for demo data and ready for Google Maps/Mapbox integration.</p>
            </div>
            {listings.slice(0, 6).map((listing, index) => (
              <div
                className="map-pin"
                key={listing.id}
                style={{ left: `${24 + (index % 3) * 24}%`, top: `${32 + Math.floor(index / 3) * 28}%` }}
              >
                <span>{listing.locality}</span>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </main>
  );
}
