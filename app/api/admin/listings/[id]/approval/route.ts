import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { approvalSchema } from "@/lib/validators";

type Params = Promise<{ id: string }>;

export async function POST(request: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  const admin = await requireUser(["ADMIN"]);
  const form = await request.formData();
  const parsed = approvalSchema.safeParse({
    decision: form.get("decision"),
    note: form.get("note") || undefined,
    verified: form.get("verified") === "on",
    featured: form.get("featured") === "on"
  });
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });

  const approved = parsed.data.decision === "APPROVED";
  const listing = await prisma.propertyListing.update({
    where: { id },
    data: {
      status: parsed.data.decision === "SUSPENDED" ? "DEACTIVATED" : parsed.data.decision,
      verified: approved && Boolean(parsed.data.verified),
      featured: approved && Boolean(parsed.data.featured),
      approvedAt: approved ? new Date() : null,
      publishedAt: approved ? new Date() : null,
      rejectedReason: approved ? null : parsed.data.note
    }
  });

  if (parsed.data.note) {
    await prisma.adminNote.create({ data: { adminId: admin.id, listingId: id, note: parsed.data.note } });
  }
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      listingId: id,
      action: `LISTING_${parsed.data.decision}`,
      entity: "PropertyListing",
      entityId: id,
      metadata: { verified: listing.verified, featured: listing.featured }
    }
  });

  return NextResponse.redirect(new URL("/dashboard/admin?tab=listings", request.url));
}
