import type { RelationType } from "./types";

const storyPluralRules = new Intl.PluralRules("pt-BR");

const absoluteDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export function formatStoryDate(iso: string, nowMs: number = Date.now()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const diffMs = Math.max(0, nowMs - date.getTime());
  const diffMin = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMin < 1) return "agora mesmo";
  if (diffMin < 60) return `há ${diffMin} min`;
  if (diffHours < 24) return `há ${diffHours} h`;
  if (diffDays <= 7) {
    return diffDays === 1 ? "há 1 dia" : `há ${diffDays} dias`;
  }

  return absoluteDateFormatter.format(date).replace(/ de /g, " ");
}

export function formatStoryCount(count: number): string {
  const form = count === 0 ? "other" : storyPluralRules.select(count);
  const word = form === "one" ? "história" : "histórias";
  return `${count} ${word}`;
}

export function formatVisitCount(count: number): string {
  const form = count === 0 ? "other" : storyPluralRules.select(count);
  const word = form === "one" ? "visita" : "visitas";
  return `${count} ${word}`;
}

export function getRelationLabel(type: RelationType): string {
  return type === "minha_familia" ? "Minha família" : "Uma família que eu conheço";
}

export function sanitizeOrigin(raw?: string | null): string {
  if (!raw) return "direto";
  const cleaned = raw
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 32);
  return cleaned || "direto";
}

export function extractYoutubeId(urlOrId: string): string | null {
  const trimmed = urlOrId.trim();
  if (!trimmed) return null;

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const v = parsed.searchParams.get("v");
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const segments = parsed.pathname.split("/").filter(Boolean);
      if (segments.length >= 2 && ["embed", "shorts", "live", "v"].includes(segments[0])) {
        const candidate = segments[1];
        return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}
