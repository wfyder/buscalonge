"use client";

import { useEffect, useState } from "react";
import { Clapperboard, ExternalLink, Headphones, Play, X } from "lucide-react";
import { toast } from "sonner";
import { SITE_CONTENT } from "@/config/site-content";
import { extractYoutubeId } from "@/lib/format";
import { PodcastPlayer } from "./PodcastPlayer";

function formatDurationBadge(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function MediaSection() {
  const [playerOpen, setPlayerOpen] = useState(false);
  const [docModalOpen, setDocModalOpen] = useState(false);

  const youtubeId = extractYoutubeId(SITE_CONTENT.mesacast.youtubeUrl);
  const documentaryUrl = SITE_CONTENT.documentary.url.trim();
  const documentaryVideoUrl = SITE_CONTENT.documentary.videoUrl.trim();
  const documentaryPosterUrl = SITE_CONTENT.documentary.posterUrl.trim();
  const documentaryDuration = SITE_CONTENT.documentary.durationSeconds;
  const durationMinutes = Math.round(SITE_CONTENT.mesacast.durationSeconds / 60);

  useEffect(() => {
    if (!docModalOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDocModalOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [docModalOpen]);

  const handleDocumentaryClick = () => {
    if (documentaryVideoUrl) {
      setDocModalOpen(true);
      return;
    }
    if (!documentaryUrl) {
      toast("O link do documentário será liberado na estreia de 02/12.");
    }
  };

  return (
    <section
      id="mesacast-documentario"
      aria-labelledby="midia-titulo"
      className="border-b border-black/15 bg-[#D7DC04] text-[#020202]"
    >
      <div className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="mb-8 flex items-center justify-between border-b border-black/15 pb-3 text-xs sm:text-sm">
          <span className="font-display text-[#020202]">{SITE_CONTENT.brandLabel}</span>
          <span className="editorial-index font-semibold text-black/80">
            {SITE_CONTENT.mediaSectionNumber}
          </span>
        </div>

        <h2
          id="midia-titulo"
          className="font-display max-w-2xl text-[clamp(2rem,7vw,3.2rem)] leading-[0.98] font-bold text-[#020202]"
        >
          Uma história, diferentes formas de narrar.
        </h2>

        <div className="mt-8 grid gap-5 lg:grid-cols-12">
          {/* Mesacast Podcast (+ YouTube opcional se configurado) */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-black/20 bg-[#020202] text-[#FAFAFA] lg:col-span-7">
            <div className="flex items-center justify-between border-b border-white/12 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <Headphones className="h-4 w-4 text-[#D7DC04]" aria-hidden="true" />
                <span className="font-display text-lg font-bold text-[#D7DC04]">
                  MesaCast
                </span>
              </div>
              <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-xs text-[#B3B3AA] tabular-nums">
                {youtubeId ? "Áudio & YouTube" : `Áudio · ${durationMinutes} min`}
              </span>
            </div>

            {youtubeId && (
              <div className="border-b border-white/10">
                {playerOpen ? (
                  <div className="aspect-video w-full bg-black">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
                      title="Mesacast — Buscar longe, lugares perto"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlayerOpen(true)}
                    className="pressable group relative block aspect-video w-full overflow-hidden bg-[#0C0C0B] text-left"
                    aria-label="Reproduzir vídeo do Mesacast no YouTube"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
                      alt="Capa do Mesacast no YouTube"
                      className="h-full w-full object-cover opacity-80"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/45 p-4">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#D7DC04] text-[#020202]">
                        <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-black/80 px-3.5 py-1 text-xs font-medium text-white">
                        Toque para assistir ao Mesacast
                      </span>
                    </div>
                  </button>
                )}
              </div>
            )}

            <PodcastPlayer
              audioUrl={SITE_CONTENT.mesacast.audioUrl}
              episodeTitle={SITE_CONTENT.mesacast.episodeTitle}
              durationSeconds={SITE_CONTENT.mesacast.durationSeconds}
              waveform={SITE_CONTENT.mesacast.waveform}
            />

            <p className="prose-measure border-t border-white/10 px-5 py-4 text-sm leading-relaxed text-[#B3B3AA]">
              {SITE_CONTENT.mesacast.description}
            </p>
          </div>

          {/* Cartão do Documentário */}
          <div className="flex flex-col justify-between rounded-2xl border border-black/20 bg-[#020202] p-6 text-[#FAFAFA] lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#FE2F03] px-3 py-1 text-xs font-semibold tracking-wide text-white uppercase">
                  <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Documentário</span>
                </span>
                <span className="text-xs font-medium text-[#B3B3AA] tabular-nums">
                  {formatDurationBadge(documentaryDuration)}
                </span>
              </div>

              <h3 className="font-display mt-5 text-3xl leading-none font-bold text-[#FAFAFA] sm:text-4xl">
                {SITE_CONTENT.documentary.title}
              </h3>

              <p className="prose-measure mt-3 text-base leading-relaxed text-[#C4C4BC]">
                {SITE_CONTENT.documentary.description}
              </p>

              {documentaryVideoUrl && documentaryPosterUrl ? (
                <button
                  type="button"
                  onClick={() => setDocModalOpen(true)}
                  aria-label="Abrir vídeo do documentário"
                  className="pressable hover-card-photo group relative mt-5 block aspect-video w-full overflow-hidden rounded-xl border border-white/15 bg-black text-left"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={documentaryPosterUrl}
                    alt="Capa do documentário Buscar longe, lugares perto"
                    className="h-full w-full object-cover opacity-85"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#D7DC04] text-[#020202]">
                      <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true" />
                    </span>
                  </div>
                  <span className="absolute right-2.5 bottom-2.5 rounded-md bg-black/80 px-2 py-0.5 text-xs font-semibold text-white tabular-nums">
                    {formatDurationBadge(documentaryDuration)}
                  </span>
                </button>
              ) : (
                <div className="mt-5 rounded-xl border border-white/10 bg-[#0C0C0B] p-4">
                  <p className="text-xs font-semibold tracking-wide text-[#D7DC04] uppercase">
                    Não ficção · Primeira pessoa
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#B3B3AA]">
                    &ldquo;Uma história real, contada a partir de quem a viveu — entre
                    memórias familiares e o interior da Bahia.&rdquo;
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-white/12 pt-5">
              {documentaryVideoUrl ? (
                <button
                  type="button"
                  onClick={handleDocumentaryClick}
                  className="pressable hover-yellow inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#D7DC04] px-5 py-3 text-base font-bold text-[#020202]"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>{SITE_CONTENT.documentary.buttonLabel}</span>
                </button>
              ) : documentaryUrl ? (
                <a
                  href={documentaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pressable hover-yellow inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#D7DC04] px-5 py-3 text-base font-bold text-[#020202]"
                >
                  <span>{SITE_CONTENT.documentary.buttonLabel}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleDocumentaryClick}
                  className="pressable hover-yellow inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#D7DC04] px-5 py-3 text-base font-bold text-[#020202]"
                >
                  <span>{SITE_CONTENT.documentary.buttonLabel}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <p className="mt-2.5 text-center text-xs text-[#B3B3AA]">
                {documentaryVideoUrl
                  ? `${Math.round(documentaryDuration / 60)} min · Assista direto aqui no site`
                  : documentaryUrl
                    ? "Abre o documentário em uma nova aba."
                    : "Disponível na estreia · 02/12"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de cinema do Documentário (monta <video> só quando aberto) */}
      {docModalOpen && documentaryVideoUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Documentário — Buscar longe, lugares perto"
          className="fixed inset-0 z-50 flex h-[100dvh] items-center justify-center bg-black/92 p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] backdrop-blur-sm"
          style={{ overscrollBehavior: "contain" }}
          onClick={() => setDocModalOpen(false)}
        >
          <div
            className="modal-panel relative flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0C0C0B]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Clapperboard className="h-4 w-4 text-[#FE2F03]" aria-hidden="true" />
                <span className="font-display text-base font-bold text-[#FAFAFA]">
                  {SITE_CONTENT.documentary.title} · {SITE_CONTENT.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDocModalOpen(false)}
                aria-label="Fechar documentário"
                className="pressable hover-ghost flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              <video
                src={documentaryVideoUrl}
                poster={documentaryPosterUrl || undefined}
                controls
                playsInline
                autoPlay
                preload="metadata"
                className="h-full w-full bg-black"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
