import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import sharp from "sharp";

const OUT_DIR = path.join(process.cwd(), "public", "video");
const OUT_MP4 = path.join(OUT_DIR, "documentario.mp4");
const OUT_POSTER = path.join(OUT_DIR, "documentario-poster.webp");
const TEMP_PNG = path.join(OUT_DIR, "poster-tmp.png");

function findVideoFile() {
  const exts = [".mov", ".mp4", ".mkv", ".m4v", ".webm"];
  const files = fs.readdirSync(process.cwd());
  const match = files.find((f) => exts.some((e) => f.toLowerCase().endsWith(e)));
  if (!match) {
    throw new Error("Nenhum arquivo de vídeo encontrado na raiz do projeto.");
  }
  return path.join(process.cwd(), match);
}

function getDurationSeconds(filePath) {
  const res = spawnSync(
    "ffprobe",
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      filePath,
    ],
    { encoding: "utf8" }
  );
  if (res.status !== 0) {
    throw new Error(`ffprobe falhou: ${res.stderr}`);
  }
  const sec = Number.parseFloat(res.stdout.trim());
  if (!Number.isFinite(sec) || sec <= 0) {
    throw new Error(`Duração inválida lida pelo ffprobe: ${res.stdout}`);
  }
  return Math.round(sec);
}

async function run() {
  const srcVideo = findVideoFile();
  await fsp.mkdir(OUT_DIR, { recursive: true });

  console.log(
    "Convertendo rápido:",
    path.basename(srcVideo),
    "->",
    path.relative(process.cwd(), OUT_MP4)
  );

  execFileSync(
    "ffmpeg",
    [
      "-hwaccel",
      "auto",
      "-y",
      "-v",
      "error",
      "-i",
      srcVideo,
      "-vf",
      "scale=854:480:flags=fast_bilinear",
      "-c:v",
      "libx264",
      "-profile:v",
      "main",
      "-level",
      "3.1",
      "-pix_fmt",
      "yuv420p",
      "-preset",
      "ultrafast",
      "-b:v",
      "380k",
      "-maxrate",
      "440k",
      "-bufsize",
      "880k",
      "-c:a",
      "aac",
      "-b:a",
      "80k",
      "-ar",
      "44100",
      "-ac",
      "2",
      "-movflags",
      "+faststart",
      OUT_MP4,
    ],
    { stdio: "inherit" }
  );

  execFileSync(
    "ffmpeg",
    ["-y", "-v", "error", "-ss", "00:00:25", "-i", OUT_MP4, "-frames:v", "1", TEMP_PNG],
    { stdio: "inherit" }
  );
  await sharp(TEMP_PNG).webp({ quality: 84 }).toFile(OUT_POSTER);
  await fsp.rm(TEMP_PNG, { force: true });

  const stat = await fsp.stat(OUT_MP4);
  const posterStat = await fsp.stat(OUT_POSTER);
  const durationSeconds = getDurationSeconds(OUT_MP4);

  console.log("MP4 gerado:", `${(stat.size / (1024 * 1024)).toFixed(2)} MB`);
  console.log("Poster gerado:", `${Math.round(posterStat.size / 1024)} KB`);
  console.log("durationSeconds:", durationSeconds);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
