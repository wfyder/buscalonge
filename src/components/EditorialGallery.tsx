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

  return (
    <section
      id="editorial"
      aria-labelledby="editorial-titulo"
      className="border-b border-white/12 bg-[#020202]"
    >
      <div className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="mb-3 flex items-center justify-between text-xs sm:text-sm">
          <span className="font-display text-[#D7DC04]">{SITE_CONTENT.brandLabel}</span>
          <span className="font-display tabular-nums text-[#B3B3AA]">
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
            <span className="font-display mr-1 text-sm text-[#D7DC04] tabular-nums">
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

        {/* Mobile: rail horizontal com scroll-snap nativo */}
        <div
          ref={railRef}
          className="editorial-rail -mx-5 flex gap-3.5 overflow-x-auto px-5 pb-2 md:hidden"
        >
          {EDITORIAL_PHOTOS.map((photo, index) => (
            <figure
              key={photo.id}
              className="editorial-slide w-[82vw] max-w-[340px] shrink-0 overflow-hidden rounded-2xl border border-white/12 bg-[#131311]"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="pressable group relative block aspect-[4/5] w-full overflow-hidden text-left"
                aria-label={`Ampliar foto: ${photo.caption}`}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="82vw"
                  className="object-cover"
                />
                <span className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-[#D7DC04] backdrop-blur-sm">
                  <Expand className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
              <figcaption className="p-3.5 text-sm leading-snug text-[#B3B3AA]">
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Desktop: grid editorial assimétrico */}
        <div className="hidden gap-4 md:grid md:grid-cols-12">
          {EDITORIAL_PHOTOS.map((photo, index) => {
            const spanClass =
              index === 0
                ? "md:col-span-7 aspect-[16/10]"
                : index === 1
                  ? "md:col-span-5 aspect-[16/10]"
                  : index === 6
                    ? "md:col-span-6 aspect-[4/3]"
                    : "md:col-span-3 aspect-[4/5]";

            return (
              <figure
                key={photo.id}
                className={`group overflow-hidden rounded-2xl border border-white/12 bg-[#131311] ${
                  index === 0
                    ? "md:col-span-7"
                    : index === 1
                      ? "md:col-span-5"
                      : index >= 5
                        ? "md:col-span-6"
                        : "md:col-span-3"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className={`hover-card-photo pressable relative block w-full overflow-hidden text-left ${spanClass
                    .replace(/md:col-span-\d+\s*/, "")}`}
                  aria-label={`Ampliar foto: ${photo.caption}`}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                  <span className="absolute right-3 bottom-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-[#D7DC04] opacity-90 backdrop-blur-sm">
                    <Expand className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
                <figcaption className="p-3.5 text-sm leading-snug text-[#B3B3AA]">
                  {photo.caption}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      {/* Lightbox modal centralizado */}
      {lightboxPhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.caption}
          className="fixed inset-0 z-50 flex h-[100dvh] items-center justify-center bg-black/90 p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] backdrop-blur-sm"
          style={{ overscrollBehavior: "contain" }}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="modal-panel relative flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#131311]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <span className="font-display text-sm text-[#D7DC04] tabular-nums">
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

            <div className="relative h-[58dvh] w-full bg-black">
              <Image
                src={lightboxPhoto.src}
                alt={lightboxPhoto.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3.5">
              <p className="text-sm leading-snug text-[#FAFAFA]">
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
