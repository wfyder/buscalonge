import { listVisibleStories } from "@/lib/storage";
import { sanitizeOrigin } from "@/lib/format";
import type { Story } from "@/lib/types";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ origem?: string }>;
}) {
  const params = await searchParams;
  const origin = sanitizeOrigin(params.origem);

  let initialStories: Story[] = [];
  try {
    const result = await listVisibleStories();
    initialStories = result.stories;
  } catch {
    initialStories = [];
  }

  return <HomeClient initialStories={initialStories} origin={origin} />;
}
