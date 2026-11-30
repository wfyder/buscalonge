"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { EDITORIAL_PHOTOS, SITE_CONTENT } from "@/config/site-content";

export function EditorialGallery() {
  const railRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const handleScroll = () => {
      const children = Array.from(rail.children) as HTMLElement[];
      if (children.length === 0) return;

      const railLeft = rail.getBoundingClientRect().left;
      let closest = 0;
      let minDist = Infinity;

      children.forEach((child, idx) => {
        const dist = Math.abs(child.getBoundingClientRect().left - railLeft);
        if (dist < minDist) {
          minDist = dist;
          closest = idx;
        }
      });

      setActiveIndex(closest);
    };

    rail.addEventListener("scroll", handleScroll, { passive: true });
    return () => rail.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % EDITORIAL_PHOTOS.length
        );
      } else if (event.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + EDITORIAL_PHOTOS.length) % EDITORIAL_PHOTOS.length
        );
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex]);

  const scrollToSlide = (idx: number) => {
    const rail = railRef.current;
    if (!rail) return;
    const clamped = Math.max(0, Math.min(EDITORIAL_PHOTOS.length - 1, idx));
    const target = rail.children[clamped] as HTMLElement | undefined;
    if (target) {
      target.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    }
  };

  const lightboxPhoto =
    lightboxIndex !== null ? EDITORIAL_PHOTOS[lightboxIndex] : null;
  const mobileProgress = (activeIndex + 1) / EDITORIAL_PHOTOS.length;

  return (
    <section
      id="editorial"
      aria-labelledby="editorial-titulo"
      className="border-b border-white/12 bg-[#020202]"
    >
      <div className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3 text-xs sm:text-sm">
          <span className="font-display text-[#D7DC04]">{SITE_CONTENT.brandLabel}</span>
          <span className="editorial-index font-semibold text-[#B3B3AA]">
            {SITE_CONTENT.editorialSectionNumber}
          </span>
        </div>

        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="editorial-titulo"
              className="font-display text-3xl leading-tight font-bold text-[#FAFAFA] sm:text-4xl"
            >
              {SITE_CONTENT.editorialTitle}
            </h2>
            <p className="prose-measure mt-2 text-base text-[#B3B3AA] sm:text-lg">
              {SITE_CONTENT.editorialSubtitle}
            </p>
          </div>

          {/* Controle do carrossel no celular */}
          <div className="flex items-center gap-2 md:hidden">
            <span className="editorial-index mr-1 text-xs font-semibold text-[#D7DC04]">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(EDITORIAL_PHOTOS.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Foto anterior"
              className="pressable flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#131311] text-white disabled:opacity-35"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex + 1)}
              disabled={activeIndex === EDITORIAL_PHOTOS.length - 1}
              aria-label="Próxima foto"
              className="pressable flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#131311] text-white disabled:opacity-35"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile: rail horizontal limpo com scroll-snap nativo */}
        <div
          ref={railRef}
          className="editorial-rail -mx-5 flex gap-3 overflow-x-auto px-5 pb-2 md:hidden"
        >
          {EDITORIAL_PHOTOS.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIndex(index)}
              aria-label={`Ampliar foto ${index + 1} de ${EDITORIAL_PHOTOS.length}: ${photo.alt}`}
              className="editorial-slide pressable relative aspect-[3/4] w-[78vw] max-w-[320px] shrink-0 overflow-hidden rounded-2xl border border-white/12 bg-[#0E0E0D] text-left"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="78vw"
                className="object-cover object-center"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
              />
              <span className="editorial-index absolute bottom-3 left-3 text-xs font-semibold text-white/90">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/75 text-[#D7DC04] backdrop-blur-sm">
                <Expand className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>

        {/* Barra contínua de progresso mobile */}
        <div
          className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/12 md:hidden"
          aria-hidden="true"
        >
          <div
            className="h-full w-full origin-left rounded-full bg-[#D7DC04] transition-transform duration-200 ease-out"
            style={{ transform: `scaleX(${mobileProgress})` }}
          />
        </div>

        {/* Desktop: grid 4x4 simétrico (16 fotos 3:4 sem buracos nem legendas competindo) */}
        <div className="hidden gap-3.5 md:grid md:grid-cols-2 lg:grid-cols-4">
          {EDITORIAL_PHOTOS.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIndex(index)}
              aria-label={`Ampliar foto ${index + 1} de ${EDITORIAL_PHOTOS.length}: ${photo.alt}`}
              className="hover-card-photo pressable group relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0E0E0D] text-left"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover object-center"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
              />
              <span className="editorial-index absolute bottom-3 left-3.5 text-xs font-semibold text-white/90">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/75 text-[#D7DC04] opacity-90 backdrop-blur-sm">
                <Expand className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox modal centralizado */}
      {lightboxPhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.alt}
          className="fixed inset-0 z-50 flex h-[100dvh] items-center justify-center bg-black/92 p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] backdrop-blur-sm"
          style={{ overscrollBehavior: "contain" }}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="modal-panel relative flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#131311]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <span className="editorial-index text-xs font-semibold text-[#D7DC04]">
                {String(lightboxIndex + 1).padStart(2, "0")} /{" "}
                {String(EDITORIAL_PHOTOS.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Fechar foto"
                className="pressable hover-ghost flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative h-[66dvh] w-full bg-black">
              <Image
                src={lightboxPhoto.src}
                alt={lightboxPhoto.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3">
              <p className="text-sm leading-snug text-[#B3B3AA]">
                {lightboxPhoto.caption}
              </p>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + EDITORIAL_PHOTOS.length) %
                        EDITORIAL_PHOTOS.length
                    )
                  }
                  aria-label="Foto anterior"
                  className="pressable hover-ghost flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % EDITORIAL_PHOTOS.length)
                  }
                  aria-label="Próxima foto"
                  className="pressable hover-ghost flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
