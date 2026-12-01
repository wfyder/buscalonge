import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const OUT_DIR = path.join(process.cwd(), "public", "audio");
const OUT_MP3 = path.join(OUT_DIR, "podcast-luisa.mp3");
const BAR_COUNT = 48;

function findWavFile() {
  const files = fs.readdirSync(process.cwd());
  const match = files.find((file) => file.toLowerCase().endsWith(".wav"));
  if (!match) {
    throw new Error("Nenhum arquivo .wav encontrado na raiz do projeto.");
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

function extractWaveform(filePath, bars) {
  // Exporta PCM s16le mono em 800Hz para stdout (leve e rápido em memória)
  const pcm = execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      filePath,
      "-vn",
      "-ac",
      "1",
      "-ar",
      "800",
      "-f",
      "s16le",
      "pipe:1",
    ],
    { maxBuffer: 50 * 1024 * 1024 }
  );

  const sampleCount = Math.floor(pcm.length / 2);
  const windowSize = Math.max(1, Math.floor(sampleCount / bars));
  const rawRms = [];

  for (let b = 0; b < bars; b += 1) {
    const start = b * windowSize;
    const end = b === bars - 1 ? sampleCount : Math.min(sampleCount, start + windowSize);
    let sumSq = 0;
    for (let i = start; i < end; i += 1) {
      const val = pcm.readInt16LE(i * 2) / 32768;
      sumSq += val * val;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    rawRms.push(rms);
  }

  const maxRms = Math.max(0.001, ...rawRms);
  return rawRms.map((val) => {
    const normalized = Math.pow(val / maxRms, 0.72);
    return Number(Math.min(1, Math.max(0.18, normalized)).toFixed(2));
  });
}

async function run() {
  const srcWav = findWavFile();
  await fsp.mkdir(OUT_DIR, { recursive: true });

  console.log("Convertendo:", path.basename(srcWav), "->", path.relative(process.cwd(), OUT_MP3));
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-v",
      "error",
      "-i",
      srcWav,
      "-vn",
      "-ar",
      "44100",
      "-ac",
      "2",
      "-c:a",
      "libmp3lame",
      "-b:a",
      "112k",
      OUT_MP3,
    ],
    { stdio: "inherit" }
  );

  const stat = await fsp.stat(OUT_MP3);
  const durationSeconds = getDurationSeconds(OUT_MP3);
  const waveform = extractWaveform(OUT_MP3, BAR_COUNT);

  console.log("MP3 gerado:", `${(stat.size / (1024 * 1024)).toFixed(2)} MB`);
  console.log("durationSeconds:", durationSeconds);
  console.log("waveform:", JSON.stringify(waveform));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
