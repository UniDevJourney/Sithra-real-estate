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
    companyApproved: form.get("companyApproved") === "on"
  });
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });

  const approved = parsed.data.decision === "APPROVED";
  const agent = await prisma.agentProfile.update({
    where: { id },
    data: {
      status: parsed.data.decision,
      verifiedAgent: approved,
      companyApproved: approved || Boolean(parsed.data.companyApproved),
      user: { update: { status: approved ? "ACTIVE" : parsed.data.decision === "SUSPENDED" ? "SUSPENDED" : "PENDING" } },
      verification: {
        upsert: {
          create: {
            decision: approved ? "APPROVED" : "REJECTED",
            reviewedById: admin.id,
            reviewedAt: new Date(),
            notes: parsed.data.note
          },
          update: {
            decision: approved ? "APPROVED" : "REJECTED",
            reviewedById: admin.id,
            reviewedAt: new Date(),
            notes: parsed.data.note,
            experienceChecked: approved,
            reraChecked: approved,
            documentChecked: approved,
            identityChecked: approved,
            companyFitChecked: approved
          }
        }
      }
    }
  });

  if (parsed.data.note) {
    await prisma.adminNote.create({ data: { adminId: admin.id, agentId: id, note: parsed.data.note } });
  }
  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: `AGENT_${parsed.data.decision}`,
      entity: "AgentProfile",
      entityId: agent.id,
      metadata: { companyApproved: agent.companyApproved }
    }
  });

  return NextResponse.redirect(new URL("/dashboard/admin?tab=agents", request.url));
}
