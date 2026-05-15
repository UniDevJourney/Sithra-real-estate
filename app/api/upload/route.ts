import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";

const allowed = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const maxBytes = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
  await requireUser();
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }
  if (!allowed.has(file.type)) {
    return NextResponse.json({ error: "Only JPG, PNG, WebP, and PDF uploads are allowed" }, { status: 422 });
  }
  if (file.size > maxBytes) {
    return NextResponse.json({ error: "File must be 5MB or smaller" }, { status: 422 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const extension = path.extname(file.name) || `.${file.type.split("/")[1]}`;
  const safeName = `${Date.now()}-${crypto.randomUUID()}${extension}`.replace(/[^a-zA-Z0-9.-]/g, "");
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, safeName), bytes);
  return NextResponse.json({ url: `/uploads/${safeName}` });
}
