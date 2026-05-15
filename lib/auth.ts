import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { RoleName } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "sthira_session";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: RoleName;
  status: string;
};

export function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function signSession(user: SessionUser) {
  const secret = process.env.JWT_SECRET ?? "development-only-change-me";
  return jwt.sign(user, secret, { expiresIn: "7d" });
}

export function verifySessionToken(token?: string): SessionUser | null {
  if (!token) return null;
  try {
    const secret = process.env.JWT_SECRET ?? "development-only-change-me";
    return jwt.verify(token, secret) as SessionUser;
  } catch {
    return null;
  }
}

export async function getSession() {
  const store = await cookies();
  return verifySessionToken(store.get(COOKIE_NAME)?.value);
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: { role: true, agentProfile: true }
  });

  if (!user || user.status === "SUSPENDED") return null;
  return user;
}

export async function requireUser(roles?: RoleName[]) {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("Authentication required", 401);
  if (roles && !roles.includes(user.role.name)) throw new AuthError("Insufficient permissions", 403);
  return user;
}

export function setSessionCookie(response: NextResponse, user: SessionUser) {
  response.cookies.set(COOKIE_NAME, signSession(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
    path: "/"
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
    path: "/"
  });
}

export function getRequestSession(request: NextRequest) {
  return verifySessionToken(request.cookies.get(COOKIE_NAME)?.value);
}

export class AuthError extends Error {
  status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export function authErrorResponse(error: unknown) {
  if (error instanceof AuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
}
