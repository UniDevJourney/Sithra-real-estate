import { Bath, BedDouble, Heart, MapPin, Ruler, Scale, SquareArrowOutUpRight } from "lucide-react";
import Link from "next/link";
import { formatCurrency, titleCase } from "@/lib/format";
import { TrustBadges } from "@/components/badge";

type CardListing = {
  id: string;
  slug: string;
  title: string;
  price: number;
  city: string;
  locality: string;
  intent: string;
  propertyType: string;
  bedrooms: number | null;
  bathrooms: number | null;
  carpetAreaSqFt: number | null;
  builtUpAreaSqFt: number | null;
  reraProjectNo: string | null;
  verified: boolean;
  featured: boolean;
  images: { url: string; alt: string }[];
  agent: {
    verifiedAgent: boolean;
    companyApproved: boolean;
    user: { name: string };
  };
};

export function PropertyCard({ listing, horizontal = false }: { listing: CardListing; horizontal?: boolean }) {
  const area = listing.carpetAreaSqFt ?? listing.builtUpAreaSqFt;

  return (
    <article className={`property-card ${horizontal ? "horizontal" : ""}`}>
      <div className="property-media">
        <img src={listing.images[0]?.url} alt={listing.images[0]?.alt ?? listing.title} />
        <div className="media-badges">
          <TrustBadges
            verified={listing.verified || listing.agent.verifiedAgent}
            rera={Boolean(listing.reraProjectNo)}
            featured={listing.featured}
            intent={listing.intent}
          />
        </div>
        <div className="card-actions">
          <form action={`/api/properties/${listing.id}/favorite`} method="post">
            <button className="icon-btn" type="submit" aria-label="Save property">
              <Heart size={17} />
            </button>
          </form>
          <Link className="icon-btn" href={`/compare?add=${listing.id}`} aria-label="Compare property">
            <Scale size={17} />
          </Link>
        </div>
      </div>
      <div className="property-body">
        <div className="price-row">
          <div>
            <div className="price">{formatCurrency(listing.price, listing.intent)}</div>
            <div className="muted">{titleCase(listing.propertyType)}</div>
          </div>
          <Link href={`/properties/${listing.slug}`} aria-label={`View ${listing.title}`}>
            <SquareArrowOutUpRight size={20} />
          </Link>
        </div>
        <Link className="property-title" href={`/properties/${listing.slug}`}>
          {listing.title}
        </Link>
        <div className="muted meta-row">
          <MapPin size={15} />
          {listing.locality}, {listing.city}
        </div>
        <div className="meta-row">
          {listing.bedrooms ? (
            <span className="meta-pill">
              <BedDouble size={14} />
              {listing.bedrooms} Beds
            </span>
          ) : null}
          {listing.bathrooms ? (
            <span className="meta-pill">
              <Bath size={14} />
              {listing.bathrooms} Baths
            </span>
          ) : null}
          {area ? (
            <span className="meta-pill">
              <Ruler size={14} />
              {area.toLocaleString("en-IN")} sq.ft
            </span>
          ) : null}
        </div>
        <div className="meta-row">
          {listing.agent.verifiedAgent ? <span className="badge">Verified Agent</span> : null}
          {listing.agent.companyApproved ? <span className="badge gold">Company Approved</span> : null}
        </div>
      </div>
    </article>
  );
}
