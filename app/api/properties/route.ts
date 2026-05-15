import { NextRequest, NextResponse } from "next/server";
import { ListingStatus } from "@prisma/client";
import { requireUser, authErrorResponse } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { propertySchema } from "@/lib/validators";
import { sanitizeText } from "@/lib/format";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser(["AGENT", "ADMIN"]);
    const data = await request.json();
    const parsed = propertySchema.safeParse(data);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });

    const agent =
      user.role.name === "AGENT"
        ? user.agentProfile
        : await prisma.agentProfile.findFirst({ where: { status: "APPROVED" }, orderBy: { createdAt: "asc" } });

    if (!agent) return NextResponse.json({ error: "Agent profile required" }, { status: 403 });
    if (user.role.name === "AGENT" && agent.status !== "APPROVED") {
      return NextResponse.json({ error: "Admin approval required before submitting public listings" }, { status: 403 });
    }

    const { amenities, images, submitForReview, ...listingInput } = parsed.data;
    const status: ListingStatus = submitForReview ? "PENDING_REVIEW" : "DRAFT";
    const listing = await prisma.propertyListing.create({
      data: {
        ...listingInput,
        title: sanitizeText(listingInput.title),
        description: sanitizeText(listingInput.description),
        reraProjectNo: listingInput.reraProjectNo || null,
        slug: `${slugify(listingInput.title)}-${Date.now()}`,
        agentId: agent.id,
        status,
        images: {
          create: images.map((url, index) => ({
            url,
            alt: `${listingInput.title} image ${index + 1}`,
            sortOrder: index
          }))
        }
      }
    });

    for (const amenityName of amenities) {
      const amenity = await prisma.amenity.upsert({
        where: { name: amenityName },
        update: {},
        create: { name: amenityName }
      });
      await prisma.propertyAmenity.create({ data: { listingId: listing.id, amenityId: amenity.id } });
    }

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        listingId: listing.id,
        action: status === "PENDING_REVIEW" ? "LISTING_SUBMITTED" : "LISTING_DRAFT_CREATED",
        entity: "PropertyListing",
        entityId: listing.id
      }
    });

    return NextResponse.json({ listing }, { status: 201 });
  } catch (error) {
    return authErrorResponse(error);
  }
}
