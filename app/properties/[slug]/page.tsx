import { notFound } from "next/navigation";
import { Bath, BedDouble, CalendarCheck, Heart, MapPin, Phone, Ruler, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCurrency, titleCase } from "@/lib/format";
import { TrustBadges } from "@/components/badge";
import { EmiCalculator } from "@/components/emi-calculator";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export default async function PropertyDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const listing = await prisma.propertyListing.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      amenities: { include: { amenity: true } },
      agent: { include: { user: true } },
      _count: { select: { views: true, favorites: true, inquiries: true } }
    }
  });

  if (!listing || listing.status !== "APPROVED") notFound();

  await prisma.propertyView.create({
    data: { listingId: listing.id, ipHash: "page-view" }
  });

  const gallery = listing.images.length ? listing.images : [{ url: "", alt: listing.title }];

  return (
    <main className="section">
      <div className="container">
        <div className="section-heading">
          <div>
            <h1>{listing.title}</h1>
            <p className="muted meta-row">
              <MapPin size={16} />
              {listing.address}
            </p>
          </div>
          <TrustBadges
            verified={listing.verified || listing.agent.verifiedAgent}
            rera={Boolean(listing.reraProjectNo)}
            featured={listing.featured}
            intent={listing.intent}
          />
        </div>

        <div className="detail-gallery">
          <img src={gallery[0].url} alt={gallery[0].alt} />
          <div className="stack">
            <img src={gallery[1]?.url ?? gallery[0].url} alt={gallery[1]?.alt ?? gallery[0].alt} />
            <img src={gallery[2]?.url ?? gallery[0].url} alt={gallery[2]?.alt ?? gallery[0].alt} />
          </div>
        </div>

        <div className="section-tight detail-grid">
          <section className="grid">
            <div className="panel">
              <div className="price">{formatCurrency(listing.price, listing.intent)}</div>
              <div className="facts" style={{ marginTop: 18 }}>
                <div className="fact">
                  <span className="muted">Type</span>
                  <strong>{titleCase(listing.propertyType)}</strong>
                </div>
                <div className="fact">
                  <span className="muted">Bedrooms</span>
                  <strong>{listing.bedrooms ?? "NA"}</strong>
                </div>
                <div className="fact">
                  <span className="muted">Bathrooms</span>
                  <strong>{listing.bathrooms ?? "NA"}</strong>
                </div>
                <div className="fact">
                  <span className="muted">Area</span>
                  <strong>{(listing.carpetAreaSqFt ?? listing.builtUpAreaSqFt ?? listing.plotAreaSqFt)?.toLocaleString("en-IN")} sq.ft</strong>
                </div>
              </div>
            </div>

            <div className="panel">
              <h2>Property overview</h2>
              <p>{listing.description}</p>
              <div className="facts">
                <div className="fact">
                  <span className="muted">Furnishing</span>
                  <strong>{titleCase(listing.furnishing)}</strong>
                </div>
                <div className="fact">
                  <span className="muted">Possession</span>
                  <strong>{titleCase(listing.possessionStatus)}</strong>
                </div>
                <div className="fact">
                  <span className="muted">Ownership</span>
                  <strong>{titleCase(listing.ownershipType)}</strong>
                </div>
                <div className="fact">
                  <span className="muted">Floor</span>
                  <strong>
                    {listing.floorNumber ?? "NA"} / {listing.totalFloors ?? "NA"}
                  </strong>
                </div>
              </div>
            </div>

            <div className="panel">
              <h2>Amenities</h2>
              <div className="badge-row">
                {listing.amenities.map(({ amenity }) => (
                  <span className="meta-pill" key={amenity.id}>
                    {amenity.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="panel">
              <h2>RERA and trust details</h2>
              <div className="facts">
                <div className="fact">
                  <span className="muted">Project RERA</span>
                  <strong>{listing.reraProjectNo ?? "Not provided"}</strong>
                </div>
                <div className="fact">
                  <span className="muted">Agent RERA</span>
                  <strong>{listing.agent.reraRegistrationNo ?? "Not provided"}</strong>
                </div>
                <div className="fact">
                  <span className="muted">Agent status</span>
                  <strong>{listing.agent.verifiedAgent ? "Verified Agent" : titleCase(listing.agent.status)}</strong>
                </div>
                <div className="fact">
                  <span className="muted">Company status</span>
                  <strong>{listing.agent.companyApproved ? "Company Approved" : "Pending"}</strong>
                </div>
              </div>
              <p className="notice" style={{ marginTop: 16 }}>
                Users should independently verify agent and project RERA details, title documents, approvals, and payment
                terms before any transaction.
              </p>
            </div>
          </section>

          <aside className="grid">
            <div className="panel form-grid">
              <h3>Contact {listing.contactName}</h3>
              <div className="meta-row">
                <span className="badge">
                  <ShieldCheck size={13} /> Verified Agent
                </span>
                <span className="badge gold">Company Approved</span>
              </div>
              <a className="btn btn-primary" href={`tel:${listing.contactPhone}`}>
                <Phone size={16} /> Call Agent
              </a>
              <form className="form-grid" action={`/api/properties/${listing.id}/inquiry`} method="post">
                <input type="hidden" name="type" value="MESSAGE" />
                <textarea className="textarea" name="message" defaultValue="I am interested in this property. Please share more details." />
                <input className="input" name="phone" placeholder="Your phone number" />
                <button className="btn btn-secondary" type="submit">
                  Send Inquiry
                </button>
              </form>
              <form className="form-grid" action={`/api/properties/${listing.id}/inquiry`} method="post">
                <input type="hidden" name="type" value="VISIT" />
                <input type="hidden" name="message" value="I would like to schedule a property visit." />
                <input className="input" type="date" name="preferredDate" />
                <button className="btn btn-gold" type="submit">
                  <CalendarCheck size={16} /> Schedule Visit
                </button>
              </form>
              <form action={`/api/properties/${listing.id}/favorite`} method="post">
                <button className="btn btn-ghost" type="submit">
                  <Heart size={16} /> Save property
                </button>
              </form>
            </div>

            <EmiCalculator defaultAmount={Math.round(listing.price * 0.8)} />

            <div className="panel">
              <h3>Performance</h3>
              <div className="facts">
                <div className="fact">
                  <BedDouble size={16} />
                  <strong>{listing._count.views}</strong>
                  <span className="muted">Views</span>
                </div>
                <div className="fact">
                  <Heart size={16} />
                  <strong>{listing._count.favorites}</strong>
                  <span className="muted">Saved</span>
                </div>
                <div className="fact">
                  <Bath size={16} />
                  <strong>{listing._count.inquiries}</strong>
                  <span className="muted">Leads</span>
                </div>
                <div className="fact">
                  <Ruler size={16} />
                  <strong>{listing.carpetAreaSqFt ?? listing.builtUpAreaSqFt}</strong>
                  <span className="muted">Sq.ft</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
