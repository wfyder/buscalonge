import { NextRequest, NextResponse } from "next/server";
import { sanitizeOrigin } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ origem: string }> }
) {
  const { origem } = await context.params;
  const cleanOrigin = sanitizeOrigin(origem);

  const configuredBase = process.env.REDIRECT_TARGET_URL?.trim();
  const baseUrl = configuredBase || req.nextUrl.origin;

  const destination = new URL("/", baseUrl);
  if (cleanOrigin && cleanOrigin !== "geral" && cleanOrigin !== "direto") {
    destination.searchParams.set("origem", cleanOrigin);
  } else if (cleanOrigin === "geral") {
    destination.searchParams.set("origem", "geral");
  }

  const response = NextResponse.redirect(destination, { status: 302 });
  response.headers.set("Cache-Control", "no-store, max-age=0");
  return response;
}
