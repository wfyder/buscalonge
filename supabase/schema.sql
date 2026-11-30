-- Schema do projeto "Buscar longe, lugares perto" (Agência Encruza)
-- Execute este script no SQL Editor do seu projeto Supabase antes do deploy na Vercel.

create extension if not exists pgcrypto;

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  relation_type text not null check (relation_type in ('minha_familia', 'familia_conhecida')),
  content text not null check (char_length(content) >= 1 and char_length(content) <= 1000),
  author_name text,
  city text,
  origin text not null default 'direto',
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.visits (
  id bigint generated always as identity primary key,
  origin text not null default 'direto',
  created_at timestamptz not null default now()
);

create index if not exists idx_stories_created_at
  on public.stories (created_at desc);

create index if not exists idx_stories_visible_created_at
  on public.stories (is_hidden, created_at desc);

create index if not exists idx_visits_origin
  on public.visits (origin);

alter table public.stories enable row level security;
alter table public.visits enable row level security;

drop policy if exists "Public can read visible stories" on public.stories;
create policy "Public can read visible stories"
  on public.stories
  for select
  to anon, authenticated
  using (is_hidden = false);

-- A escrita de histórias, visitas e moderação acontece pelas API Routes no servidor
-- usando SUPABASE_SERVICE_ROLE_KEY (com validação, sanitização e rate limit).

alter table public.stories replica identity full;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'stories'
  ) then
    alter publication supabase_realtime add table public.stories;
  end if;
end
$$;
