"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MapPin, Sparkles, User } from "lucide-react";
import { SITE_CONTENT } from "@/config/site-content";
import { formatStoryCount, formatStoryDate, getRelationLabel } from "@/lib/format";
import type { RelationType, Story } from "@/lib/types";

interface StoryWallProps {
  stories: Story[];
  newIds: Set<string>;
}

type FilterOption = "all" | RelationType;

export function StoryWall({ stories, newIds }: StoryWallProps) {
  const [filter, setFilter] = useState<FilterOption>("all");
  const shouldReduceMotion = useReducedMotion();

  const filteredStories =
    filter === "all"
      ? stories
      : stories.filter((story) => story.relation_type === filter);

  return (
    <section
      id="mural"
      aria-labelledby="mural-titulo"
      className="border-b border-white/12 bg-[#020202]"
    >
      <div className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="mb-3 flex items-center justify-between text-xs sm:text-sm">
          <span className="font-display text-[#D7DC04]">{SITE_CONTENT.brandLabel}</span>
          <span className="font-display tabular-nums text-[#B3B3AA]">
            {SITE_CONTENT.wallSectionNumber}
          </span>
        </div>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h2
                id="mural-titulo"
                className="font-display text-[clamp(2rem,8vw,3.2rem)] leading-none font-bold text-[#FAFAFA]"
              >
                {SITE_CONTENT.wallTitle}
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D7DC04]/40 bg-[#D7DC04]/10 px-3 py-1 text-xs font-medium text-[#D7DC04] tabular-nums">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D7DC04]" />
                {formatStoryCount(stories.length)}
              </span>
            </div>
            <p className="mt-2 text-sm text-[#B3B3AA] sm:text-base">
              Atualizado em tempo real, das mais recentes para as mais antigas.
            </p>
          </div>

          {/* Filtro rápido por tipo */}
          <div
            role="group"
            aria-label="Filtrar histórias"
            className="flex flex-wrap gap-2"
          >
            {(
              [
                { value: "all", label: "Todas" },
                { value: "minha_familia", label: "Minha família" },
                { value: "familia_conhecida", label: "Família que conheço" },
              ] as const
            ).map((item) => {
              const active = filter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setFilter(item.value)}
                  aria-pressed={active}
                  className={`pressable min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-semibold sm:text-sm ${
                    active
                      ? "border-[#D7DC04] bg-[#D7DC04] text-[#020202]"
                      : "hover-ghost border-white/15 bg-[#131311] text-[#B3B3AA]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredStories.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-white/15 bg-[#0C0C0B] p-8 text-center sm:p-12">
            <p className="font-display text-2xl text-[#D7DC04]">
              {SITE_CONTENT.wallEmptyTitle}
            </p>
            <p className="prose-measure mx-auto mt-2 text-base text-[#B3B3AA]">
              {SITE_CONTENT.wallEmptyBody}
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredStories.map((story) => {
                const isOwnFamily = story.relation_type === "minha_familia";
                const isFresh = newIds.has(story.id);

                return (
                  <motion.article
                    key={story.id}
                    layout={!shouldReduceMotion}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.96, transform: "translateY(-10px)" }
                    }
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, scale: 1, transform: "translateY(0px)" }
                    }
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.2 }
                        : { type: "spring", duration: 0.42, bounce: 0.14 }
                    }
                    className={`flex flex-col justify-between rounded-2xl border bg-[#131311] p-5 sm:p-6 ${
                      isFresh
                        ? "border-[#D7DC04]/70 shadow-[0_0_0_1px_rgba(215,220,4,0.25)]"
                        : "border-white/12"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isOwnFamily
                              ? "bg-[#D7DC04]/15 text-[#D7DC04]"
                              : "bg-[#D47CE3]/15 text-[#D47CE3]"
                          }`}
                        >
                          {getRelationLabel(story.relation_type)}
                        </span>

                        <div className="flex items-center gap-2">
                          {isFresh && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#D7DC04] px-2 py-0.5 text-[11px] font-bold text-[#020202]">
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              Nova
                            </span>
                          )}
                          <time
                            dateTime={story.created_at}
                            className="text-xs text-[#84847c] tabular-nums"
                          >
                            {formatStoryDate(story.created_at)}
                          </time>
                        </div>
                      </div>

                      <p className="prose-measure mt-4 whitespace-pre-line text-base leading-relaxed text-[#FAFAFA] sm:text-[17px]">
                        {story.content}
                      </p>
                    </div>

                    <footer className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/10 pt-3.5 text-sm text-[#B3B3AA]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#FAFAFA]">
                        <User className="h-3.5 w-3.5 text-[#84847c]" aria-hidden="true" />
                        {story.author_name || "Anônimo"}
                      </span>

                      {story.city && (
                        <span className="inline-flex items-center gap-1 text-[#B3B3AA]">
                          <MapPin className="h-3.5 w-3.5 text-[#84847c]" aria-hidden="true" />
                          {story.city}
                        </span>
                      )}
                    </footer>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
