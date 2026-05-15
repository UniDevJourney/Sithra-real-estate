import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Params = Promise<{ id: string }>;

export async function POST(request: NextRequest, { params }: { params: Params }) {
  const { id } = await params;
  const user = await requireUser(["BUYER", "ADMIN"]);
  await prisma.favorite.upsert({
    where: { userId_listingId: { userId: user.id, listingId: id } },
    update: {},
    create: { userId: user.id, listingId: id }
  });
  return NextResponse.redirect(request.headers.get("referer") ?? new URL("/saved", request.url));
}
