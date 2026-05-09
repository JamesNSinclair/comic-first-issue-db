create extension if not exists pgcrypto;

create table if not exists public.weeks (
  id uuid primary key default gen_random_uuid(),
  week_start date not null unique,
  scraped_at timestamptz not null default now()
);

create table if not exists public.issues (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  series text not null,
  issue_number text,
  publisher text not null,
  release_date date not null,
  cover_url text,
  issue_url text not null unique,
  is_first_issue boolean not null default false,
  raw_title text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists issues_release_identity_idx
  on public.issues (release_date, publisher, title);

create index if not exists issues_release_date_idx
  on public.issues (release_date);

create index if not exists issues_is_first_issue_idx
  on public.issues (is_first_issue);

create index if not exists issues_publisher_idx
  on public.issues (publisher);

create index if not exists weeks_week_start_idx
  on public.weeks (week_start);

comment on table public.issues is 'Cached League of Comic Geeks weekly comic releases.';
comment on table public.weeks is 'Scrape audit records keyed by normalized weekly release date.';

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  media_type text not null check (media_type in ('comic', 'film', 'tv', 'anime')),
  external_source text not null,
  external_id text not null,
  title text not null,
  original_title text,
  description text,
  cover_image text,
  banner_image text,
  release_date date,
  release_year integer,
  status text,
  publisher_or_studio text,
  genres text[] not null default '{}',
  metadata_json jsonb not null default '{}'::jsonb,
  is_debut boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (external_source, external_id, media_type)
);

create table if not exists public.releases (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null references public.media(id) on delete cascade,
  release_date date not null,
  release_week date,
  release_type text not null,
  season_number integer,
  episode_number integer,
  issue_number text,
  volume_number text,
  runtime_minutes integer,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.entities (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (
    entity_type in ('actor', 'director', 'creator', 'studio', 'publisher', 'network', 'production_company', 'anime_studio')
  ),
  external_source text not null,
  external_id text not null,
  name text not null,
  description text,
  image_url text,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (entity_type, external_source, external_id)
);

create table if not exists public.media_entities (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null references public.media(id) on delete cascade,
  entity_id uuid not null references public.entities(id) on delete cascade,
  role text,
  character_name text,
  department text,
  job text,
  order_index integer,
  metadata_json jsonb not null default '{}'::jsonb,
  unique (media_id, entity_id, role, character_name, job)
);

create table if not exists public.comic_ratings (
  id uuid primary key default gen_random_uuid(),
  media_id uuid not null references public.media(id) on delete cascade unique,
  comicbookroundup_url text,
  critic_rating numeric(3,1),
  critic_review_count integer,
  user_rating numeric(3,1),
  user_review_count integer,
  rating_confidence_score numeric(4,3),
  rating_last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.source_sync_logs (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  sync_type text not null,
  status text not null,
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  items_processed integer not null default 0,
  items_created integer not null default 0,
  items_updated integer not null default 0,
  error_message text,
  metadata_json jsonb not null default '{}'::jsonb
);

create index if not exists media_media_type_idx on public.media (media_type);
create index if not exists media_release_date_idx on public.media (release_date);
create index if not exists media_is_debut_idx on public.media (is_debut);
create index if not exists media_title_search_idx on public.media using gin (to_tsvector('english', title));
create index if not exists releases_release_date_idx on public.releases (release_date);
create index if not exists releases_release_week_idx on public.releases (release_week);
create index if not exists entities_entity_type_idx on public.entities (entity_type);
create index if not exists entities_name_search_idx on public.entities using gin (to_tsvector('english', name));
create index if not exists comic_ratings_critic_rating_idx on public.comic_ratings (critic_rating);
create index if not exists comic_ratings_user_rating_idx on public.comic_ratings (user_rating);
create index if not exists comic_ratings_review_count_idx on public.comic_ratings (critic_review_count);
create index if not exists comic_ratings_last_checked_idx on public.comic_ratings (rating_last_checked_at);
