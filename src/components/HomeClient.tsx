"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import type { Story } from "@/lib/types";
import { HeroSection } from "./HeroSection";
import { AboutSection } from "./AboutSection";
import { EditorialGallery } from "./EditorialGallery";
import { MediaSection } from "./MediaSection";
import { StoryForm } from "./StoryForm";
import { StoryWall } from "./StoryWall";
import { SiteFooter } from "./SiteFooter";
import { VisitTracker } from "./VisitTracker";

interface HomeClientProps {
  initialStories: Story[];
  origin: string;
}

export function HomeClient({ initialStories, origin }: HomeClientProps) {
  const [stories, setStories] = useState<Story[]>(initialStories);
  const [newIds, setNewIds] = useState<Set<string>>(() => new Set());
  const knownIdsRef = useRef<Set<string>>(new Set(initialStories.map((s) => s.id)));

  const markAsFresh = useCallback((id: string) => {
    setNewIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    window.setTimeout(() => {
      setNewIds((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 12_000);
  }, []);

  const mergeFetchedStories = useCallback(
    (incoming: Story[]) => {
      for (const story of incoming) {
        if (!knownIdsRef.current.has(story.id)) {
          knownIdsRef.current.add(story.id);
          markAsFresh(story.id);
        }
      }
      setStories(incoming);
    },
    [markAsFresh]
  );

  const syncStories = useCallback(async () => {
    try {
      const response = await fetch("/api/stories", { cache: "no-store" });
      if (!response.ok) return;
      const payload = (await response.json()) as { stories?: Story[] };
      if (Array.isArray(payload.stories)) {
        mergeFetchedStories(payload.stories);
      }
    } catch {
      // ignora falha transitória de rede
    }
  }, [mergeFetchedStories]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      ? supabase
          .channel("public:stories-wall")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "stories" },
            (payload) => {
              if (payload.eventType === "INSERT") {
                const row = payload.new as Story;
                if (!row.is_hidden) {
                  if (!knownIdsRef.current.has(row.id)) {
                    knownIdsRef.current.add(row.id);
                    markAsFresh(row.id);
                  }
                  setStories((prev) => {
                    if (prev.some((item) => item.id === row.id)) return prev;
                    return [row, ...prev];
                  });
                }
              } else if (payload.eventType === "UPDATE") {
                const row = payload.new as Story;
                if (row.is_hidden) {
                  setStories((prev) => prev.filter((item) => item.id !== row.id));
                } else {
                  setStories((prev) => {
                    const exists = prev.some((item) => item.id === row.id);
                    if (exists) {
                      return prev.map((item) => (item.id === row.id ? row : item));
                    }
                    return [row, ...prev].sort(
                      (a, b) =>
                        new Date(b.created_at).getTime() -
                        new Date(a.created_at).getTime()
                    );
                  });
                }
              } else if (payload.eventType === "DELETE") {
                const oldRow = payload.old as { id?: string };
                if (oldRow?.id) {
                  setStories((prev) => prev.filter((item) => item.id !== oldRow.id));
                }
              }
            }
          )
          .subscribe()
      : null;

    // Sem Realtime no navegador faz polling rápido (4s); com Realtime mantém backup de 8s
    const pollMs = supabase ? 8_000 : 4_000;
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncStories();
      }
    }, pollMs);

    return () => {
      window.clearInterval(interval);
      if (channel && supabase) {
        void supabase.removeChannel(channel);
      }
    };
  }, [markAsFresh, syncStories]);

  const handleSubmitted = (story: Story) => {
    if (!knownIdsRef.current.has(story.id)) {
      knownIdsRef.current.add(story.id);
      markAsFresh(story.id);
    }
    setStories((prev) => {
      if (prev.some((item) => item.id === story.id)) return prev;
      return [story, ...prev];
    });
  };

  return (
    <div className="min-h-[100svh] bg-[#020202]">
      <VisitTracker origin={origin} />
      <HeroSection storyCount={stories.length} />
      <main>
        <AboutSection />
        <EditorialGallery />
        <MediaSection />
        <StoryForm origin={origin} onSubmitted={handleSubmitted} />
        <StoryWall stories={stories} newIds={newIds} />
      </main>
      <SiteFooter />
    </div>
  );
}
