import type { Metadata } from "next";
import { listVisibleStories } from "@/lib/storage";
import type { Story } from "@/lib/types";
import { TelaoClient } from "@/components/TelaoClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Modo Telão — Buscar longe, lugares perto",
  robots: { index: false, follow: false },
};

export default async function TelaoPage() {
  let initialStories: Story[] = [];
  try {
    const result = await listVisibleStories();
    initialStories = result.stories;
  } catch {
    initialStories = [];
  }

  return <TelaoClient initialStories={initialStories} />;
}
