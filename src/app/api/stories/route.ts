import { NextRequest, NextResponse } from "next/server";
import { createStory, listVisibleStories } from "@/lib/storage";
import { checkRateLimit } from "@/lib/rate-limit";
import { sanitizeOrigin } from "@/lib/format";
import type { RelationType } from "@/lib/types";

export const dynamic = "force-dynamic";

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function GET() {
  try {
    const result = await listVisibleStories();
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao carregar histórias.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`story:${ip}`, 8, 5 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: "Muitos envios seguidos. Aguarde um instante e tente novamente.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rate.retryAfterSeconds),
          },
        }
      );
    }

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) {
      return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
    }

    // Honeypot silencioso contra bots simples
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ error: "Envio rejeitado." }, { status: 400 });
    }

    const relationRaw = body.relation_type;
    if (relationRaw !== "minha_familia" && relationRaw !== "familia_conhecida") {
      return NextResponse.json(
        { error: "Selecione se a história é da sua família ou de uma família que você conhece." },
        { status: 400 }
      );
    }
    const relation_type: RelationType = relationRaw;

    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (content.length < 1 || content.length > 1000) {
      return NextResponse.json(
        { error: "A história precisa ter entre 1 e 1.000 caracteres." },
        { status: 400 }
      );
    }

    if (body.consent !== true) {
      return NextResponse.json(
        { error: "É necessário autorizar a exibição desta história no site." },
        { status: 400 }
      );
    }

    const anonymous = body.anonymous === true;
    const rawAuthor = typeof body.author_name === "string" ? body.author_name.trim() : "";
    const author_name = anonymous || !rawAuthor ? null : rawAuthor.slice(0, 60);

    const rawCity = typeof body.city === "string" ? body.city.trim() : "";
    const city = rawCity ? rawCity.slice(0, 60) : null;

    const origin = sanitizeOrigin(typeof body.origin === "string" ? body.origin : "direto");

    const story = await createStory({
      relation_type,
      content,
      author_name,
      city,
      origin,
    });

    return NextResponse.json({ story }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao enviar história.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
