export type RelationType = "minha_familia" | "familia_conhecida";

export type StorageMode = "supabase" | "local";

export interface Story {
  id: string;
  relation_type: RelationType;
  content: string;
  author_name: string | null;
  city: string | null;
  origin: string;
  is_hidden: boolean;
  created_at: string;
}

export interface VisitOriginSummary {
  origin: string;
  count: number;
}

export interface VisitStats {
  total: number;
  byOrigin: VisitOriginSummary[];
}

export interface EditorialPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  aspect: "landscape" | "portrait" | "square";
}

export interface QrOriginItem {
  slug: string;
  label: string;
  description: string;
}
