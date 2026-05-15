import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { agentApplicationSchema } from "@/lib/validators";

function list(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function POST(request: NextRequest) {
  const user = await requireUser(["AGENT"]);
  const form = await request.formData();
  const parsed = agentApplicationSchema.safeParse({
    yearsExperience: form.get("yearsExperience"),
    specialization: list(form.get("specialization")),
    serviceAreas: list(form.get("serviceAreas")),
    reraRegistrationNo: form.get("reraRegistrationNo") || "",
    companyAffiliation: form.get("companyAffiliation") || "",
    preferredContact: form.get("preferredContact") || "Phone"
  });
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });

  const profile = await prisma.agentProfile.upsert({
    where: { userId: user.id },
    create: {
      userId: user.id,
      ...parsed.data,
      status: "PENDING",
      verification: { create: { decision: "PENDING", notes: "Agent application submitted." } }
    },
    update: {
      ...parsed.data,
      reraRegistrationNo: parsed.data.reraRegistrationNo || null,
      companyAffiliation: parsed.data.companyAffiliation || null,
      status: "PENDING",
      verification: {
        upsert: {
          create: { decision: "PENDING", notes: "Agent application submitted." },
          update: { decision: "PENDING", notes: "Agent resubmitted application.", reviewedAt: null }
        }
      }
    }
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: "AGENT_APPLICATION_SUBMITTED",
      entity: "AgentProfile",
      entityId: profile.id
    }
  });

  return NextResponse.redirect(new URL("/dashboard/agent", request.url));
}
