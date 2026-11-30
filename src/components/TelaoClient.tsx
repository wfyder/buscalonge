"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, MapPin, Radio, User } from "lucide-react";
import { SITE_CONTENT } from "@/config/site-content";
import { formatStoryCount, formatStoryDate, getRelationLabel } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import type { Story } from "@/lib/types";

interface TelaoClientProps {
  initialStories: Story[];
}

export function TelaoClient({ initialStories }: TelaoClientProps) {
  const [stories, setStories] = useState<Story[]>(initialStories);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [shortUrl, setShortUrl] = useState<string>("/r/apresentacao");
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const target = origin ? `${origin}/r/apresentacao` : "/r/apresentacao";
    setShortUrl(target);

    if (origin) {
      QRCode.toDataURL(target, {
        errorCorrectionLevel: "H",
        margin: 3,
        width: 420,
        color: { dark: "#020202", light: "#FFFFFF" },
      })
        .then(setQrDataUrl)
        .catch(() => undefined);
    }
  }, []);

  const syncStories = useCallback(async () => {
    try {
      const res = await fetch("/api/stories", { cache: "no-store" });
      if (!res.ok) return;
      const payload = (await res.json()) as { stories?: Story[] };
      if (Array.isArray(payload.stories)) {
        setStories(payload.stories);
      }
    } catch {
      // ignora falha transitória
    }
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      ? supabase
          .channel("public:stories-telao")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "stories" },
            () => {
              void syncStories();
            }
          )
          .subscribe()
      : null;

    const pollMs = supabase ? 5_000 : 4_000;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncStories();
      }
    }, pollMs);

    return () => {
      window.clearInterval(timer);
      if (channel && supabase) {
        void supabase.removeChannel(channel);
      }
    };
  }, [syncStories]);

  return (
    <div className="min-h-[100svh] bg-[#020202] text-[#FAFAFA]">
      <div className="mx-auto grid min-h-[100svh] w-full max-w-7xl gap-8 px-6 py-8 lg:grid-cols-12 lg:px-10">
        {/* Coluna do QR Code fixo para projeção */}
        <aside className="flex flex-col justify-between rounded-3xl border border-white/12 bg-[#0C0C0B] p-6 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-display text-sm text-[#D7DC04]">
                {SITE_CONTENT.brandLabel}
              </span>
              <Link
                href="/"
                className="pressable hover-ghost inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-[#B3B3AA]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Site
              </Link>
            </div>

            <h1 className="font-display mt-6 text-4xl leading-[0.95] font-bold text-[#D7DC04]">
              {SITE_CONTENT.title}
            </h1>
            <p className="mt-3 text-lg text-[#FAFAFA]">
              Aponte a câmera do celular e deixe a história de uma família.
            </p>
          </div>

          <div className="my-6 rounded-2xl bg-white p-4">
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt="QR Code para enviar história"
                className="mx-auto aspect-square w-full max-w-[280px] object-contain"
              />
            ) : (
              <div className="flex aspect-square w-full items-center justify-center text-sm text-black/60">
                Gerando QR Code...
              </div>
            )}
          </div>

          <div className="space-y-2 border-t border-white/12 pt-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#D7DC04]">
              <Radio className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">
                AO VIVO · {formatStoryCount(stories.length)}
              </span>
            </div>
            <p className="truncate text-xs text-[#84847c]">{shortUrl}</p>
          </div>
        </aside>

        {/* Mural ampliado */}
        <main className="lg:col-span-8">
          <div className="mb-6 flex items-baseline justify-between border-b border-white/12 pb-4">
            <h2 className="font-display text-3xl font-bold text-[#FAFAFA]">
              Histórias recebidas ao vivo
            </h2>
            <span className="text-sm text-[#B3B3AA]">
              {SITE_CONTENT.footer.agency} · {SITE_CONTENT.footer.course}
            </span>
          </div>

          {stories.length === 0 ? (
            <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#0C0C0B] p-10 text-center">
              <p className="font-display text-3xl text-[#D7DC04]">
                Aguardando a primeira história...
              </p>
              <p className="mt-3 max-w-[44ch] text-lg text-[#B3B3AA]">
                Assim que alguém escanear o QR Code e enviar, a história aparece
                aqui na tela.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <AnimatePresence mode="popLayout" initial={false}>
                {stories.slice(0, 8).map((story) => {
                  const isOwnFamily = story.relation_type === "minha_familia";
                  return (
                    <motion.article
                      key={story.id}
                      layout={!shouldReduceMotion}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.96, transform: "translateY(-12px)" }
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
                          : { type: "spring", duration: 0.45, bounce: 0.14 }
                      }
                      className="flex flex-col justify-between rounded-2xl border border-white/15 bg-[#131311] p-6"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              isOwnFamily
                                ? "bg-[#D7DC04]/15 text-[#D7DC04]"
                                : "bg-[#D47CE3]/15 text-[#D47CE3]"
                            }`}
                          >
                            {getRelationLabel(story.relation_type)}
                          </span>
                          <time
                            dateTime={story.created_at}
                            className="text-xs text-[#84847c] tabular-nums"
                          >
                            {formatStoryDate(story.created_at)}
                          </time>
                        </div>

                        <p className="prose-measure mt-4 whitespace-pre-line text-lg leading-relaxed text-[#FAFAFA]">
                          {story.content}
                        </p>
                      </div>

                      <footer className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 pt-3.5 text-sm text-[#B3B3AA]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#FAFAFA]">
                          <User className="h-4 w-4 text-[#84847c]" aria-hidden="true" />
                          {story.author_name || "Anônimo"}
                        </span>
                        {story.city && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-4 w-4 text-[#84847c]" aria-hidden="true" />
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
        </main>
      </div>
    </div>
  );
}
