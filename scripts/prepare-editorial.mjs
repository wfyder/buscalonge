import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const HERO_SOURCE = path.join(
  process.cwd(),
  "Apresentação 1 - Narrativas",
  "1.jpg"
);
const FOTOS_DIR = path.join(process.cwd(), "fotos");
const OUT_DIR = path.join(process.cwd(), "public", "editorial");

const OLD_FILES = [
  "casa-azul.webp",
  "janela-memoria.webp",
  "oratorio-flores.webp",
  "retratos-memoria.webp",
  "sertao-bahia.webp",
  "varanda-casa.webp",
];

const EDITORIAL_ORDER = [
  "IMG_5087.JPG.jpeg",
  "IMG_5084.JPG.jpeg",
  "IMG_5077.JPG.jpeg",
  "IMG_5085.JPG.jpeg",
  "IMG_5080.JPG.jpeg",
  "IMG_5088.JPG.jpeg",
  "IMG_5086.JPG.jpeg",
  "IMG_5081.JPG.jpeg",
  "IMG_5092.JPG.jpeg",
  "IMG_5078.JPG.jpeg",
  "IMG_5091.JPG.jpeg",
  "IMG_5089.JPG.jpeg",
  "IMG_5083.JPG.jpeg",
  "IMG_5090.JPG.jpeg",
  "IMG_5079.JPG.jpeg",
  "IMG_5082.JPG.jpeg",
];

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function run() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  // Remove arquivos temporários antigos
  for (const oldFile of OLD_FILES) {
    await fs.rm(path.join(OUT_DIR, oldFile), { force: true });
  }

  // Mantém/gera foto do Hero (equipe) se o original estiver disponível
  if (await exists(HERO_SOURCE)) {
    await sharp(HERO_SOURCE)
      .rotate()
      .resize({ width: 1400, withoutEnlargement: true })
      .webp({ quality: 84 })
      .toFile(path.join(OUT_DIR, "equipe-encruza.webp"));
  }

  // Converte e comprime as 16 fotos oficiais da pasta fotos/
  for (let i = 0; i < EDITORIAL_ORDER.length; i += 1) {
    const srcName = EDITORIAL_ORDER[i];
    const outName = `editorial-${String(i + 1).padStart(2, "0")}.webp`;
    const srcPath = path.join(FOTOS_DIR, srcName);
    const outPath = path.join(OUT_DIR, outName);

    await sharp(srcPath)
      .rotate()
      .resize({ width: 1000, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(outPath);
  }

  const files = await fs.readdir(OUT_DIR);
  for (const file of files.sort()) {
    const stat = await fs.stat(path.join(OUT_DIR, file));
    const meta = await sharp(path.join(OUT_DIR, file)).metadata();
    console.log(
      `${file}: ${meta.width}x${meta.height} (${Math.round(stat.size / 1024)} KB)`
    );
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
