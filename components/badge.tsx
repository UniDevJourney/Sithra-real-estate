import { BadgeCheck, Building2, Flame, ShieldCheck } from "lucide-react";

export function TrustBadges({
  verified,
  rera,
  featured,
  intent
}: {
  verified?: boolean;
  rera?: boolean;
  featured?: boolean;
  intent?: string;
}) {
  return (
    <span className="badge-row">
      {verified ? (
        <span className="badge">
          <ShieldCheck size={13} />
          Verified
        </span>
      ) : null}
      {rera ? (
        <span className="badge blue">
          <BadgeCheck size={13} />
          RERA Provided
        </span>
      ) : null}
      {featured ? (
        <span className="badge gold">
          <Flame size={13} />
          Featured
        </span>
      ) : null}
      {intent ? (
        <span className="badge dark">
          <Building2 size={13} />
          {intent === "RENT" ? "For Rent" : "For Sale"}
        </span>
      ) : null}
    </span>
  );
}
