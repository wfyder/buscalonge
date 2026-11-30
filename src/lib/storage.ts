import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { getSupabaseAdminClient, getSupabaseServerKey, hasSupabaseServerConfig } from "./supabase";
import type { RelationType, StorageMode, Story, VisitOriginSummary, VisitStats } from "./types";
import { sanitizeOrigin } from "./format";

interface LocalStore {
  stories: Story[];
  visits: Array<{ origin: string; created_at: string }>;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

let writeQueue: Promise<void> = Promise.resolve();

function getStorageModeInternal(): StorageMode {
  const hasUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim());
  const hasServiceKey = Boolean(getSupabaseServerKey());

  if (hasUrl && !hasServiceKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL está definida, mas SUPABASE_SERVICE_ROLE_KEY (ou SUPABASE_SECRET_KEY) está ausente. Configure a chave secreta nas variáveis de ambiente."
    );
  }

  if (hasUrl && hasServiceKey) {
    return "supabase";
  }

  if (process.env.VERCEL_ENV === "production") {
    throw new Error(
      "Variáveis do Supabase ausentes em produção. Configure NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (ou SUPABASE_SECRET_KEY)."
    );
  }

  return "local";
}

export function getStorageMode(): StorageMode {
  return getStorageModeInternal();
}

async function readLocalStore(): Promise<LocalStore> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    return {
      stories: Array.isArray(parsed.stories) ? parsed.stories : [],
      visits: Array.isArray(parsed.visits) ? parsed.visits : [],
    };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      return { stories: [], visits: [] };
    }
    throw error;
  }
}

async function writeLocalStore(store: LocalStore): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_PATH}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(store, null, 2), "utf8");
  await fs.rename(tempPath, STORE_PATH);
}

function enqueueLocalWrite<T>(task: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(task, task);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export interface CreateStoryInput {
  relation_type: RelationType;
  content: string;
  author_name: string | null;
  city: string | null;
  origin: string;
}

export async function listVisibleStories(): Promise<{
  stories: Story[];
  storageMode: StorageMode;
}> {
  const mode = getStorageModeInternal();

  if (mode === "supabase") {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("stories")
      .select("id, relation_type, content, author_name, city, origin, is_hidden, created_at")
      .eq("is_hidden", false)
      .order("created_at", { ascending: false })
      .limit(200);

    if (error) {
      throw new Error(`Erro ao ler histórias no Supabase: ${error.message}`);
    }

    return {
      stories: (data ?? []) as Story[],
      storageMode: mode,
    };
  }

  const store = await readLocalStore();
  const visible = store.stories
    .filter((story) => !story.is_hidden)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return { stories: visible, storageMode: mode };
}

export async function listAllStoriesForAdmin(): Promise<{
  stories: Story[];
  visits: VisitStats;
  storageMode: StorageMode;
}> {
  const mode = getStorageModeInternal();

  if (mode === "supabase") {
    const supabase = getSupabaseAdminClient();
    const [storiesRes, visitsRes] = await Promise.all([
      supabase
        .from("stories")
        .select("id, relation_type, content, author_name, city, origin, is_hidden, created_at")
        .order("created_at", { ascending: false })
        .limit(500),
      supabase.from("visits").select("origin").limit(10000),
    ]);

    if (storiesRes.error) {
      throw new Error(`Erro ao listar histórias: ${storiesRes.error.message}`);
    }
    if (visitsRes.error) {
      throw new Error(`Erro ao listar visitas: ${visitsRes.error.message}`);
    }

    const originCounts = new Map<string, number>();
    for (const row of visitsRes.data ?? []) {
      const origin = sanitizeOrigin((row as { origin?: string }).origin);
      originCounts.set(origin, (originCounts.get(origin) ?? 0) + 1);
    }

    const byOrigin: VisitOriginSummary[] = Array.from(originCounts.entries())
      .map(([origin, count]) => ({ origin, count }))
      .sort((a, b) => b.count - a.count);

    const total = byOrigin.reduce((sum, item) => sum + item.count, 0);

    return {
      stories: (storiesRes.data ?? []) as Story[],
      visits: { total, byOrigin },
      storageMode: mode,
    };
  }

  const store = await readLocalStore();
  const stories = [...store.stories].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const originCounts = new Map<string, number>();
  for (const visit of store.visits) {
    const origin = sanitizeOrigin(visit.origin);
    originCounts.set(origin, (originCounts.get(origin) ?? 0) + 1);
  }

  const byOrigin: VisitOriginSummary[] = Array.from(originCounts.entries())
    .map(([origin, count]) => ({ origin, count }))
    .sort((a, b) => b.count - a.count);

  return {
    stories,
    visits: {
      total: store.visits.length,
      byOrigin,
    },
    storageMode: mode,
  };
}

export async function createStory(input: CreateStoryInput): Promise<Story> {
  const mode = getStorageModeInternal();
  const cleanOrigin = sanitizeOrigin(input.origin);

  if (mode === "supabase") {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("stories")
      .insert({
        relation_type: input.relation_type,
        content: input.content,
        author_name: input.author_name,
        city: input.city,
        origin: cleanOrigin,
        is_hidden: false,
      })
      .select("id, relation_type, content, author_name, city, origin, is_hidden, created_at")
      .single();

    if (error || !data) {
      throw new Error(`Erro ao salvar história no Supabase: ${error?.message ?? "sem retorno"}`);
    }

    return data as Story;
  }

  const story: Story = {
    id: crypto.randomUUID(),
    relation_type: input.relation_type,
    content: input.content,
    author_name: input.author_name,
    city: input.city,
    origin: cleanOrigin,
    is_hidden: false,
    created_at: new Date().toISOString(),
  };

  await enqueueLocalWrite(async () => {
    const store = await readLocalStore();
    store.stories.unshift(story);
    await writeLocalStore(store);
  });

  return story;
}

export async function setStoryHidden(id: string, isHidden: boolean): Promise<Story | null> {
  const mode = getStorageModeInternal();

  if (mode === "supabase") {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("stories")
      .update({ is_hidden: isHidden })
      .eq("id", id)
      .select("id, relation_type, content, author_name, city, origin, is_hidden, created_at")
      .maybeSingle();

    if (error) {
      throw new Error(`Erro ao atualizar história: ${error.message}`);
    }

    return (data as Story | null) ?? null;
  }

  return enqueueLocalWrite(async () => {
    const store = await readLocalStore();
    const target = store.stories.find((story) => story.id === id);
    if (!target) return null;
    target.is_hidden = isHidden;
    await writeLocalStore(store);
    return target;
  });
}

export async function deleteStory(id: string): Promise<boolean> {
  const mode = getStorageModeInternal();

  if (mode === "supabase") {
    const supabase = getSupabaseAdminClient();
    const { data, error } = await supabase
      .from("stories")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      throw new Error(`Erro ao apagar história: ${error.message}`);
    }

    return Boolean(data);
  }

  return enqueueLocalWrite(async () => {
    const store = await readLocalStore();
    const before = store.stories.length;
    store.stories = store.stories.filter((story) => story.id !== id);
    if (store.stories.length === before) return false;
    await writeLocalStore(store);
    return true;
  });
}

export async function recordVisit(origin: string): Promise<void> {
  const mode = getStorageModeInternal();
  const cleanOrigin = sanitizeOrigin(origin);

  if (mode === "supabase") {
    if (!hasSupabaseServerConfig()) return;
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.from("visits").insert({ origin: cleanOrigin });
    if (error) {
      throw new Error(`Erro ao registrar visita: ${error.message}`);
    }
    return;
  }

  await enqueueLocalWrite(async () => {
    const store = await readLocalStore();
    store.visits.push({
      origin: cleanOrigin,
      created_at: new Date().toISOString(),
    });
    await writeLocalStore(store);
  });
}
