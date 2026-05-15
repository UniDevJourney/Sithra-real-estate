import { NextRequest, NextResponse } from "next/server";
import { RoleName } from "@prisma/client";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators";
import { sanitizeText } from "@/lib/format";

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const parsed = registerSchema.safeParse({
    name: form.get("name"),
    email: form.get("email"),
    phone: form.get("phone") || undefined,
    password: form.get("password"),
    role: form.get("role") || "BUYER"
  });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (existing) return NextResponse.json({ error: "Email already registered" }, { status: 409 });

  const role = await prisma.role.findUnique({ where: { name: parsed.data.role as RoleName } });
  if (!role) return NextResponse.json({ error: "Role not configured" }, { status: 500 });

  const user = await prisma.user.create({
    data: {
      name: sanitizeText(parsed.data.name),
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      passwordHash: await hashPassword(parsed.data.password),
      status: parsed.data.role === "AGENT" ? "PENDING" : "ACTIVE",
      roleId: role.id,
      ...(parsed.data.role === "AGENT"
        ? {
            agentProfile: {
              create: {
                yearsExperience: 0,
                specialization: [],
                serviceAreas: [],
                status: "PENDING",
                verification: { create: { decision: "PENDING", notes: "Agent registered, onboarding incomplete." } }
              }
            }
          }
        : {})
    },
    include: { role: true }
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: "USER_REGISTERED",
      entity: "User",
      entityId: user.id,
      metadata: { role: user.role.name }
    }
  });

  const destination = user.role.name === "AGENT" ? "/agent/apply" : "/dashboard/buyer";
  const response = NextResponse.redirect(new URL(destination, request.url));
  setSessionCookie(response, {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role.name,
    status: user.status
  });
  return response;
}
