import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SOURCE_DIR = path.join(process.cwd(), "Apresentação 1 - Narrativas");
const OUT_DIR = path.join(process.cwd(), "public", "editorial");

async function run() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  // 1. Foto da equipe (1.jpg - 1920x1080)
  await sharp(path.join(SOURCE_DIR, "1.jpg"))
    .resize({ width: 1400, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(path.join(OUT_DIR, "equipe-encruza.webp"));

  // 2. Janela iluminada na parede de taipa (2.jpg - 1280x720, evitando texto e 01/08)
  await sharp(path.join(SOURCE_DIR, "2.jpg"))
    .extract({ left: 710, top: 75, width: 465, height: 295 })
    .resize({ width: 930, height: 590, kernel: sharp.kernel.lanczos3 })
    .webp({ quality: 84 })
    .toFile(path.join(OUT_DIR, "janela-memoria.webp"));

  // 3. Paisagem do sertão da Bahia (5.jpg - 1280x720, topo central)
  await sharp(path.join(SOURCE_DIR, "5.jpg"))
    .extract({ left: 544, top: 4, width: 244, height: 254 })
    .resize({ width: 732, height: 762, kernel: sharp.kernel.lanczos3 })
    .webp({ quality: 84 })
    .toFile(path.join(OUT_DIR, "sertao-bahia.webp"));

  // 4. Casa rural com lenha na varanda (5.jpg - 1280x720, base central)
  await sharp(path.join(SOURCE_DIR, "5.jpg"))
    .extract({ left: 642, top: 334, width: 262, height: 352 })
    .resize({ width: 786, height: 1056, kernel: sharp.kernel.lanczos3 })
    .webp({ quality: 84 })
    .toFile(path.join(OUT_DIR, "varanda-casa.webp"));

  // 5. Casa azul com duas portas (5.jpg - 1280x720, canto superior direito abaixo de 03/08)
  await sharp(path.join(SOURCE_DIR, "5.jpg"))
    .extract({ left: 1056, top: 58, width: 222, height: 272 })
    .resize({ width: 666, height: 816, kernel: sharp.kernel.lanczos3 })
    .webp({ quality: 84 })
    .toFile(path.join(OUT_DIR, "casa-azul.webp"));

  // 6. Oratório pintado com flores (5.jpg - 1280x720, faixa vertical limpa do oratório)
  await sharp(path.join(SOURCE_DIR, "5.jpg"))
    .extract({ left: 908, top: 192, width: 140, height: 410 })
    .resize({ width: 560, height: 1640, kernel: sharp.kernel.lanczos3 })
    .webp({ quality: 84 })
    .toFile(path.join(OUT_DIR, "oratorio-flores.webp"));

  // 7. Mosaico 2x2 limpo com retratos familiares de 11.jpg (sem texto nem 08/08)
  const tileSize = 440;
  const gap = 12;
  const canvasSize = tileSize * 2 + gap;

  const p1 = await sharp(path.join(SOURCE_DIR, "11.jpg"))
    .extract({ left: 646, top: 4, width: 196, height: 244 })
    .resize(tileSize, tileSize, { fit: "cover", position: "top" })
    .toBuffer();

  const p2 = await sharp(path.join(SOURCE_DIR, "11.jpg"))
    .extract({ left: 852, top: 4, width: 214, height: 300 })
    .resize(tileSize, tileSize, { fit: "cover", position: "top" })
    .toBuffer();

  const p3 = await sharp(path.join(SOURCE_DIR, "11.jpg"))
    .extract({ left: 1094, top: 62, width: 170, height: 214 })
    .resize(tileSize, tileSize, { fit: "cover", position: "top" })
    .toBuffer();

  const p4 = await sharp(path.join(SOURCE_DIR, "11.jpg"))
    .extract({ left: 1128, top: 282, width: 148, height: 240 })
    .resize(tileSize, tileSize, { fit: "cover", position: "top" })
    .toBuffer();

  await sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
      channels: 3,
      background: { r: 2, g: 2, b: 2 },
    },
  })
    .composite([
      { input: p1, left: 0, top: 0 },
      { input: p2, left: tileSize + gap, top: 0 },
      { input: p3, left: 0, top: tileSize + gap },
      { input: p4, left: tileSize + gap, top: tileSize + gap },
    ])
    .webp({ quality: 84 })
    .toFile(path.join(OUT_DIR, "retratos-memoria.webp"));

  const files = await fs.readdir(OUT_DIR);
  for (const file of files.sort()) {
    const stat = await fs.stat(path.join(OUT_DIR, file));
    const meta = await sharp(path.join(OUT_DIR, file)).metadata();
    console.log(`${file}: ${meta.width}x${meta.height} (${Math.round(stat.size / 1024)} KB)`);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
