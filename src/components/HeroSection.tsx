"use client";

import Image from "next/image";
import { ArrowDown, Radio } from "lucide-react";
import { SITE_CONTENT } from "@/config/site-content";
import { formatStoryCount } from "@/lib/format";
import { PixelCrossPattern } from "./PixelCrossPattern";

interface HeroSectionProps {
  storyCount: number;
}

export function HeroSection({ storyCount }: HeroSectionProps) {
  return (
    <header className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden border-b border-white/12 bg-[#020202]">
      {/* Foto de fundo da equipe com transição suave */}
      <div className="pointer-events-none absolute inset-0">
        <Image
          src={SITE_CONTENT.heroBackgroundImage}
          alt="Equipe Agência Encruza"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-50"
        />
        <div className="hero-eased-gradient absolute inset-0" />
      </div>

      {/* Barra superior editorial */}
      <div className="hero-decoration relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 sm:px-8">
        <span className="font-display text-sm tracking-normal text-[#D7DC04] sm:text-base">
          {SITE_CONTENT.brandLabel}
        </span>

        <a
          href="#mural"
          className="pressable hover-ghost inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/70 px-3 py-1.5 text-xs font-medium text-[#FAFAFA] backdrop-blur-sm"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D7DC04] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#D7DC04]" />
          </span>
          <Radio className="h-3.5 w-3.5 text-[#D7DC04]" aria-hidden="true" />
          <span className="tabular-nums">{formatStoryCount(storyCount)} no mural</span>
        </a>
      </div>

      {/* Bloco central */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-end px-5 pt-10 pb-8 sm:px-8 sm:pb-12">
        <div className="max-w-3xl">
          <p className="hero-decoration mb-3 inline-flex items-center gap-2 rounded-sm bg-[#FE2F03] px-2.5 py-1 text-xs font-semibold tracking-wide text-white uppercase">
            Narrativa transmídia · ao vivo
          </p>

          <h1 className="hero-lead font-display text-[clamp(2.55rem,11vw,5.4rem)] leading-[0.94] font-bold text-[#D7DC04]">
            {SITE_CONTENT.title}
          </h1>

          <p className="hero-support-1 mt-4 max-w-[34ch] text-xl leading-snug font-medium text-[#FAFAFA] sm:mt-5 sm:text-2xl">
            {SITE_CONTENT.heroSubtitle}
          </p>

          <div className="hero-support-2 mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center">
            <a
              href="#deixe-sua-historia"
              className="pressable hover-yellow inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-xl bg-[#D7DC04] px-6 py-3.5 text-base font-bold text-[#020202] shadow-[0_10px_30px_rgba(215,220,4,0.18)]"
            >
              <span>{SITE_CONTENT.heroCtaPrimary}</span>
              <ArrowDown className="h-5 w-5" aria-hidden="true" />
            </a>

            <a
              href="#mural"
              className="pressable hover-ghost inline-flex min-h-[52px] items-center justify-center rounded-xl border border-white/20 bg-black/60 px-5 py-3 text-base font-medium text-[#FAFAFA] backdrop-blur-sm"
            >
              {SITE_CONTENT.heroCtaSecondary}
            </a>
          </div>
        </div>

        {/* Padrão de X amarelos inspirado no Slide 1 */}
        <div className="hero-decoration mt-8 flex items-end justify-between gap-4 border-t border-white/12 pt-5">
          <PixelCrossPattern className="h-9 w-auto max-w-[260px] opacity-90 sm:h-11 sm:max-w-[320px]" />
          <span className="font-display hidden text-xs text-[#B3B3AA] tabular-nums sm:inline">
            SCROLL ↓
          </span>
        </div>
      </div>
    </header>
  );
}
