import fs from "node:fs/promises";
import path from "node:path";
import QRCode from "qrcode";

const ORIGINS = [
  "geral",
  "outdoor",
  "metro",
  "onibus",
  "apresentacao",
];

const DEFAULT_BASE_URL = "https://buscar-longe-lugares-perto.vercel.app";

async function run() {
  const rawBase = (process.env.BASE_URL || DEFAULT_BASE_URL).trim().replace(/\/+$/, "");
  const outDir = path.join(process.cwd(), "public", "qrcodes");
  await fs.mkdir(outDir, { recursive: true });

  const commonOptions = {
    errorCorrectionLevel: "H",
    margin: 4,
    color: {
      dark: "#020202",
      light: "#FFFFFF",
    },
  };

  for (const origin of ORIGINS) {
    const targetUrl = `${rawBase}/r/${origin}`;
    const svgPath = path.join(outDir, `qrcode-${origin}.svg`);
    const pngPath = path.join(outDir, `qrcode-${origin}.png`);

    const svg = await QRCode.toString(targetUrl, {
      ...commonOptions,
      type: "svg",
    });

    await fs.writeFile(svgPath, svg, "utf8");
    await QRCode.toFile(pngPath, targetUrl, {
      ...commonOptions,
      type: "png",
      width: 1200,
    });

    console.log(`Gerado ${origin}: ${targetUrl} -> svg + png (1200x1200)`);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
