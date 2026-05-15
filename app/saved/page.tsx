import { redirect } from "next/navigation";
import { PropertyCard } from "@/components/property-card";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function SavedPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    include: { listing: { include: { images: { take: 1 }, agent: { include: { user: true } } } } },
    orderBy: { createdAt: "desc" }
  });

  return (
    <main className="section">
      <div className="container">
        <div className="section-heading">
          <div>
            <h1>Saved properties</h1>
            <p className="muted">Your short-listed homes and commercial spaces.</p>
          </div>
        </div>
        <div className="grid grid-3">
          {favorites.length ? favorites.map((favorite) => <PropertyCard key={favorite.id} listing={favorite.listing} />) : <div className="empty-state">No saved properties yet.</div>}
        </div>
      </div>
    </main>
  );
}
