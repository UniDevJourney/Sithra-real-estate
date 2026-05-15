import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { sanitizeText } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { inquirySchema } from "@/lib/validators";

type Params = Promise<{ id: string }>;

export async function POST(request: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  const user = await requireUser(["BUYER", "ADMIN"]);
  if (!rateLimit(`inquiry:${user.id}`, 6, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many inquiries. Please try again later." }, { status: 429 });
  }

  const form = await request.formData();
  const parsed = inquirySchema.safeParse({
    message: form.get("message"),
    type: form.get("type") || "MESSAGE",
    phone: form.get("phone") || user.phone || undefined,
    preferredDate: form.get("preferredDate") || undefined
  });

  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });

  const listing = await prisma.propertyListing.findUnique({ where: { id }, include: { agent: true } });
  if (!listing || listing.status !== "APPROVED") {
    return NextResponse.json({ error: "Listing not available" }, { status: 404 });
  }

  await prisma.inquiry.create({
    data: {
      listingId: listing.id,
      buyerId: user.id,
      agentId: listing.agentId,
      type: parsed.data.type,
      message: sanitizeText(parsed.data.message),
      phone: parsed.data.phone,
      preferredDate: parsed.data.preferredDate ? new Date(parsed.data.preferredDate) : null
    }
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      listingId: listing.id,
      action: "BUYER_INQUIRY_CREATED",
      entity: "Inquiry",
      entityId: listing.id,
      metadata: { type: parsed.data.type }
    }
  });

  return NextResponse.redirect(request.headers.get("referer") ?? new URL(`/properties/${listing.slug}`, request.url));
}
