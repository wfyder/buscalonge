import { NextRequest, NextResponse } from "next/server";
import { recordVisit } from "@/lib/storage";
import { sanitizeOrigin } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as { origin?: unknown };
    const origin = sanitizeOrigin(typeof body.origin === "string" ? body.origin : "direto");

    await recordVisit(origin);
    return NextResponse.json({ ok: true, origin }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao registrar visita.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
