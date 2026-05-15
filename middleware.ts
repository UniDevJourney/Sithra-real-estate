import { NextRequest, NextResponse } from "next/server";

type EdgeSession = {
  role?: string;
};

function getEdgeSession(request: NextRequest): EdgeSession | null {
  const token = request.cookies.get("sthira_session")?.value;
  if (!token) return null;
  const payload = token.split(".")[1];
  if (!payload) return null;
  try {
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(normalized));
  } catch {
    return null;
  }
}

const roleRoutes = [
  { prefix: "/dashboard/admin", roles: ["ADMIN"] },
  { prefix: "/dashboard/agent", roles: ["AGENT"] },
  { prefix: "/dashboard/buyer", roles: ["BUYER", "ADMIN"] },
  { prefix: "/saved", roles: ["BUYER", "ADMIN"] },
  { prefix: "/compare", roles: ["BUYER", "ADMIN"] }
];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const rule = roleRoutes.find((item) => pathname.startsWith(item.prefix));
  if (!rule) return NextResponse.next();

  const session = getEdgeSession(request);
  if (!session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (!session.role || !rule.roles.includes(session.role)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/saved/:path*", "/compare/:path*"]
};
