"use client";

import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { SITE_CONTENT } from "@/config/site-content";

export function HeroSection() {
  return (
    <header className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden border-b border-white/12 bg-[#020202]">
      {/* Foto de fundo da equipe com transição suave */}
      <div className="pointer-events-none absolute inset-0">
        <Image
          src={SITE_CONTENT.heroBackgroundImage}
          alt="Retrato de gerações de uma família diante do altar de casa"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_32%] opacity-80"
        />
        <div className="hero-eased-gradient absolute inset-0" />
      </div>

      {/* Barra superior editorial enxuta em uma linha */}
      <div className="hero-decoration relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 sm:px-8">
        <span className="font-display whitespace-nowrap text-sm text-[#D7DC04] sm:text-base">
          {SITE_CONTENT.brandLabel}
        </span>

        <span className="whitespace-nowrap text-xs font-medium tracking-wide text-white/70">
          UC Duale Band · 2026
        </span>
      </div>

      {/* Bloco central */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-end px-5 pt-16 pb-10 sm:px-8 sm:pb-14">
        <div className="max-w-3xl">
          <h1 className="hero-lead font-display text-[clamp(2.65rem,11vw,5.4rem)] leading-[0.94] font-bold text-[#D7DC04]">
            {SITE_CONTENT.title}
          </h1>

          <p className="hero-support-1 mt-4 max-w-[34ch] text-xl leading-snug font-medium text-[#FAFAFA] sm:mt-5 sm:text-2xl">
            {SITE_CONTENT.heroSubtitle}
          </p>

          <div className="hero-support-2 mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center">
            <a
              href="#deixe-sua-historia"
              className="pressable hover-yellow inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-xl bg-[#D7DC04] px-6 py-3.5 text-base font-bold text-[#020202]"
            >
              <span>{SITE_CONTENT.heroCtaPrimary}</span>
              <ArrowDown className="h-5 w-5" aria-hidden="true" />
            </a>

            <a
              href="#mural"
              className="pressable hover-ghost inline-flex min-h-[52px] items-center justify-center rounded-xl border border-white/25 bg-black/55 px-5 py-3 text-base font-medium text-[#FAFAFA] backdrop-blur-sm"
            >
              {SITE_CONTENT.heroCtaSecondary}
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
