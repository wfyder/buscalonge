import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const url = req.nextUrl.searchParams.get("url")?.trim();
  const format = req.nextUrl.searchParams.get("format")?.toLowerCase() === "svg" ? "svg" : "png";
  const name = (req.nextUrl.searchParams.get("name")?.trim() || "qrcode")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-");

  if (!url) {
    return NextResponse.json({ error: "Parâmetro url é obrigatório." }, { status: 400 });
  }

  try {
    new URL(url);
  } catch {
    return NextResponse.json({ error: "URL inválida para gerar QR Code." }, { status: 400 });
  }

  const options = {
    errorCorrectionLevel: "H" as const,
    margin: 4,
    color: {
      dark: "#020202",
      light: "#FFFFFF",
    },
  };

  if (format === "svg") {
    const svg = await QRCode.toString(url, {
      ...options,
      type: "svg",
    });

    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Content-Disposition": `attachment; filename="qrcode-${name}.svg"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const pngBuffer = await QRCode.toBuffer(url, {
    ...options,
    type: "png",
    width: 1200,
  });

  return new NextResponse(new Uint8Array(pngBuffer), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="qrcode-${name}.png"`,
      "Cache-Control": "no-store",
    },
  });
}
