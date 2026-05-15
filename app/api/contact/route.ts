import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/format";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "local";
  if (!rateLimit(`contact:${ip}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  }
  const form = await request.formData();
  const name = sanitizeText(String(form.get("name") ?? ""));
  const email = sanitizeText(String(form.get("email") ?? ""));
  const message = sanitizeText(String(form.get("message") ?? ""));
  if (!name || !email || message.length < 8) {
    return NextResponse.json({ error: "Please complete the form." }, { status: 422 });
  }
  return NextResponse.redirect(new URL("/contact?sent=true", request.url));
}
